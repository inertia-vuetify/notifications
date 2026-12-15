<script setup lang="ts">
import { InfiniteScroll, usePage } from '@inertiajs/vue3'
import {
  groupItems,
  inboxStore,
  type IconResolverFn,
  type InboxFilter,
  type InboxItem,
  type InboxLabels,
  type SnoozeOption,
  type ToastAction,
} from '@inertiaui/notifications-vue'
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import { VBtn, VIcon, VProgressCircular } from 'vuetify/components'
import { iconFor, type NotificationIcons } from '../icons'
import { clickTarget, handleListKeydown, holdArrivals, keepFocus, trackSeen, useNow, whileRendered, type ArrivalHold } from '../inbox/behavior'
import { emptyText, labelText, listHref, listItems, listScope, parseItem, type Translate } from '../inbox/helpers'
import InboxHeader, { type NotificationCenterTabProps, type NotificationListHeaderProps } from '../inbox/InboxHeader.vue'
import ItemGroup from '../inbox/ItemGroup.vue'
import SelectionBar from '../inbox/SelectionBar.vue'
import { useInboxState } from '../inbox/useInboxState'
import { srOnly } from '../support/text'
import type { NotificationItemProps } from './NotificationItem.vue'

const props = withDefaults(defineProps<{
  /** The name of the page prop that holds `Inbox::page()` or `Inbox::scroll()` */
  data: string
  /** The filter the page prop was loaded with, in place of the URL's `filter` query parameter */
  filter?: InboxFilter
  /** Text of the list, in place of the `inbox_` translations; `:count` and `:title` are replaced */
  labels?: Partial<InboxLabels>
  /** Vuetify icons by name, for the `icon` of notifications and for the built-in icons, such as `empty` */
  icons?: NotificationIcons
  /** Resolves the icons that `icons` does not have, in place of the global resolver of `setIconResolver()` */
  iconResolver?: IconResolverFn | null
  /** The locale of relative times and numbers; defaults to the browser's */
  locale?: string
  /** How far from the end of the list, in pixels, the next page starts loading */
  buffer?: number
  /** Load the next page with a button instead of when the end of the list scrolls into view */
  manual?: boolean
  /** Keep the URL when a page loads, instead of adding its cursor */
  preserveUrl?: boolean
  /** The category the page prop was loaded with, in place of the URL's `category` query parameter */
  category?: string | null
  /** Show notifications with the same `InboxMessage::group()` key as one, with a button that shows the others */
  group?: boolean
  /** The snooze times to offer, from the current time, in place of the built-in ones */
  snooze?: (now: Date) => SnoozeOption[]
  /** The highest number the tabs and categories show; larger counts show as this number with a plus, such as 99+ */
  maxCount?: number
}>(), {
  filter: undefined,
  labels: () => ({}),
  icons: () => ({}),
  iconResolver: undefined,
  locale: undefined,
  buffer: 250,
  manual: false,
  preserveUrl: false,
  category: undefined,
  group: true,
  snooze: undefined,
  maxCount: 99,
})

defineSlots<{
  /** Replaces the content of each notification. It receives the props of the built-in `NotificationItem`. */
  item?(props: NotificationItemProps): unknown
  /** Replaces the text shown when there are no notifications */
  empty?(props: { filter: InboxFilter }): unknown
  /** Replaces the top of the list, with the bulk actions and the pause button */
  header?(props: NotificationListHeaderProps): unknown
  /** Replaces the content of each tab */
  tab?(props: NotificationCenterTabProps): unknown
}>()

const emit = defineEmits<{
  /** The link of a notification was clicked. Call `event.preventDefault()` to keep the list from opening it. */
  itemClick: [item: InboxItem, event: MouseEvent]
  /** An action of a notification was clicked. Call `event.preventDefault()` to keep the list from running it. */
  action: [item: InboxItem, action: ToastAction<InboxItem>, event: MouseEvent]
}>()

const page = usePage()
const state = useInboxState()
const now = useNow()
const t: Translate = (name, params) => labelText(props.labels, name, params)

// Without the filter and category props, the list shows those of the URL, which its tabs and categories link to
const scope = computed(() => listScope(page.url, state.value, props.filter, props.category))
const scroll = computed(() => (page.scrollProps as Record<string, { nextPage?: unknown, pageName?: string }> | undefined)?.[props.data])

const loaded = computed(() => {
  const value = (page.props as Record<string, unknown>)[props.data] as { data?: unknown } | undefined

  return Array.isArray(value?.data) ? value.data.map(parseItem).filter(item => item !== undefined) : []
})

// Notifications that arrive in real time show first, and the user's changes, such as marking as read in the
// notification center, apply to the page's notifications too
const listed = (): InboxItem[] => listItems(loaded.value, scope.value.filter, scope.value.category)

// Those that arrived while the reader scrolled down the page wait behind the button at the top of the list
const held = shallowRef<readonly string[]>([])
const items = computed(() => {
  void state.value
  const all = listed()

  return held.value.length > 0 ? all.filter(item => !held.value.includes(item.id)) : all
})
const groups = computed(() => groupItems(items.value, props.group))
const hasMore = computed(() => Boolean(scroll.value?.nextPage))
const href = (filter: InboxFilter, category: string | null): string => listHref(page.url, filter, category, scroll.value?.pageName)

// The selection lasts while the page shows the same list
const selectedIds = shallowRef<readonly string[]>([])
const selecting = computed(() => items.value.some(item => selectedIds.value.includes(item.id)))

function select(id: string, selected: boolean): void {
  const others = selectedIds.value.filter(other => other !== id)
  selectedIds.value = selected ? [...others, id] : others
}

const root = ref<HTMLElement>()
let arrivals: ArrivalHold | undefined

watch(() => `${scope.value.filter}|${scope.value.category}|${state.value.selectable}`, () => {
  selectedIds.value = []
  arrivals?.release()
})

// Runs before the click reaches the notification, so a listener may prevent it
function onClick(event: MouseEvent): void {
  const target = clickTarget(event, items.value)

  if (target?.action) emit('action', target.item, target.action, event)
  else if (target) emit('itemClick', target.item, event)
}

// Only the browser remembers the page's notifications, so bulk actions cover them: on the server every request
// shares the store
onMounted(() => {
  inboxStore.remember(loaded.value)
  watch(loaded, list => inboxStore.remember(list))
})

whileRendered(root, (element) => {
  const stopFocus = keepFocus(element)
  // Like the panel, the list marks the notifications that the user saw on the page as seen
  const stopSeen = trackSeen(element, () => items.value, null)

  arrivals = holdArrivals(element, ids => (held.value = ids), { listed: id => listed().some(item => item.id === id) })

  return () => {
    stopFocus()
    stopSeen()
    arrivals?.destroy()
    arrivals = undefined
  }
})

const center = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '40px 16px', textAlign: 'center' } as const
</script>

<template>
  <div ref="root" data-inbox-list tabindex="-1" style="outline: none" @keydown="handleListKeydown($event, root!)" @click.capture="onClick">
    <InboxHeader
      component="NotificationList"
      :state="state"
      :filter="scope.filter"
      :category="scope.category"
      :items="items"
      :labels="props.labels"
      :icons="props.icons"
      :icon-resolver="props.iconResolver"
      :locale="props.locale"
      :max-count="props.maxCount"
      :now="now"
      :href="href"
    >
      <template v-if="$slots.header" #header="headerProps">
        <slot name="header" v-bind="headerProps as NotificationListHeaderProps" />
      </template>
      <template v-if="$slots.tab" #tab="tabProps">
        <slot name="tab" v-bind="tabProps" />
      </template>
    </InboxHeader>

    <div aria-live="polite" style="position: sticky; top: 72px; z-index: 1; height: 0; display: flex; justify-content: center">
      <VBtn
        v-if="held.length > 0"
        color="primary"
        size="small"
        rounded="pill"
        elevation="4"
        data-inbox-show-new
        @click="arrivals?.reveal()"
      >
        {{ t('showNew', { count: held.length }) }}
      </VBtn>
    </div>

    <InfiniteScroll
      :data="props.data"
      :buffer="props.buffer"
      :manual="props.manual"
      :preserve-url="props.preserveUrl"
      as="div"
      role="list"
      :hidden="items.length === 0 || undefined"
      :data-inbox-selecting="selecting || undefined"
    >
      <ItemGroup
        v-for="entry in groups"
        :key="entry.key"
        :group="entry"
        :now="now"
        :labels="props.labels"
        :icons="props.icons"
        :icon-resolver="props.iconResolver"
        :locale="props.locale"
        :pending-actions="state.pendingActions"
        :snooze="props.snooze"
        :allowed-actions="state.allowedActions"
        :selected="state.selectable ? selectedIds : undefined"
        :select="state.selectable ? select : undefined"
      >
        <template v-if="$slots.item" #item="itemProps">
          <slot name="item" v-bind="itemProps" />
        </template>
      </ItemGroup>

      <template #loading>
        <div role="status" :style="{ ...center, padding: '16px' }">
          <VProgressCircular indeterminate size="24" width="3" aria-hidden="true" />
          <span :style="srOnly">{{ t('loading') }}</span>
        </div>
      </template>

      <template v-if="props.manual" #next="{ fetch, hasMore: more, loading }">
        <div v-if="more" :style="{ ...center, padding: '16px' }">
          <VBtn variant="tonal" :loading="loading" data-inbox-load-more @click="fetch">{{ t('loadMore') }}</VBtn>
        </div>
      </template>
    </InfiniteScroll>

    <div v-if="items.length === 0 && !hasMore" data-inbox-empty :style="center">
      <slot name="empty" :filter="scope.filter">
        <VIcon
          :icon="iconFor('empty', { component: 'NotificationList', part: 'empty', filter: scope.filter }, props.icons, props.iconResolver)"
          size="40"
          style="opacity: var(--v-disabled-opacity)"
        />
        <p style="margin: 0; opacity: var(--v-medium-emphasis-opacity)">{{ emptyText(scope.filter, t) }}</p>
      </slot>
    </div>

    <div v-if="selecting" style="position: sticky; bottom: 0; background: rgb(var(--v-theme-surface)); z-index: 1">
      <SelectionBar
        v-model:selected="selectedIds"
        component="NotificationList"
        :items="items"
        :filter="scope.filter"
        :allowed-actions="state.allowedActions"
        :now="now"
        :labels="props.labels"
        :icons="props.icons"
        :icon-resolver="props.iconResolver"
        :locale="props.locale"
        :snooze="props.snooze"
      />
    </div>
  </div>
</template>
