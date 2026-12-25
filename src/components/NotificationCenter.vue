<script lang="ts">
import type { InboxCounts } from '@inertiaui/notifications-vue'

/** What the `trigger` slot receives: the content of the bell button */
export interface NotificationCenterTriggerProps {
  open: boolean
  /** The count the badge shows, as chosen with the `count` prop */
  count: number
  counts: InboxCounts
}

/** What the `badge` slot receives. It renders only while the count is above zero. */
export interface NotificationCenterBadgeProps {
  count: number
  /** The count as the built-in badge shows it, such as "99+" */
  text: string
}

/** What the `error` slot receives: loading the list failed, or with `more`, its next page */
export interface NotificationCenterErrorProps {
  more: boolean
  retry: () => void
}

/** What the `footer` slot receives: the bottom of the panel */
export interface NotificationCenterFooterProps {
  href: string | undefined
  close: () => void
}
</script>

<script setup lang="ts">
import { router } from '@inertiajs/vue3'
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
import { computed, mergeProps, onBeforeUnmount, onMounted, ref, shallowRef, useId, watch } from 'vue'
import { VBadge, VBtn, VCard, VDivider, VIcon, VMenu, VProgressCircular } from 'vuetify/components'
import { iconFor, type NotificationIcons } from '../icons'
import { clickTarget, handleListKeydown, holdArrivals, keepFocus, trackSeen, useNow, watchEnd, whileRendered, type ArrivalHold } from '../inbox/behavior'
import { badgeText, bellLabel, emptyText, isModifiedClick, labelText, listState, shownTabs, type Translate } from '../inbox/helpers'
import InboxHeader, { type NotificationCenterHeaderProps, type NotificationCenterTabProps } from '../inbox/InboxHeader.vue'
import ItemGroup from '../inbox/ItemGroup.vue'
import SelectionBar from '../inbox/SelectionBar.vue'
import { useInboxState } from '../inbox/useInboxState'
import { srOnly } from '../support/text'
import type { NotificationItemProps } from './NotificationItem.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  /** Text of the notification center, in place of the `inbox_` translations; `:count` and `:title` are replaced */
  labels?: Partial<InboxLabels>
  /** What the bell shows when there are notifications: the number, a dot, or nothing */
  badge?: 'count' | 'dot' | 'none'
  /** Which notifications the badge counts: those that arrived since the panel was last opened, or every unread one */
  count?: 'unseen' | 'unread'
  /** The highest number the badge shows; larger counts show as this number with a plus, such as 99+ */
  maxCount?: number
  /** The URL of a page with every notification; the panel then links to it */
  href?: string
  /** Vuetify icons by name, for the `icon` of notifications and for the built-in icons, such as `bell` */
  icons?: NotificationIcons
  /** Resolves the icons that `icons` does not have, in place of the global resolver of `setIconResolver()` */
  iconResolver?: IconResolverFn | null
  /** The locale of relative times and numbers; defaults to the browser's */
  locale?: string
  /** Show notifications with the same `InboxMessage::group()` key as one, with a button that shows the others */
  group?: boolean
  /** The snooze times to offer, from the current time, in place of the built-in ones */
  snooze?: (now: Date) => SnoozeOption[]
  /** Where the panel opens next to the bell, as a Vuetify location. It moves to the other side when there is no room. */
  location?: InstanceType<typeof VMenu>['$props']['location']
  /** The width of the panel in pixels. It never grows wider than the screen. */
  width?: number | string
  /** The Vuetify color of the badge */
  badgeColor?: string
}>(), {
  labels: () => ({}),
  badge: 'count',
  count: 'unseen',
  maxCount: 99,
  href: undefined,
  icons: () => ({}),
  iconResolver: undefined,
  locale: undefined,
  group: true,
  snooze: undefined,
  location: 'bottom end',
  width: 420,
  badgeColor: 'error',
})

defineSlots<{
  /** Replaces the content of each notification. It receives the props of the built-in `NotificationItem`. */
  item?(props: NotificationItemProps): unknown
  /** Replaces the text shown when the selected tab has no notifications */
  empty?(props: { filter: InboxFilter }): unknown
  /** Replaces the content of the bell button: the bell icon and the badge */
  trigger?(props: NotificationCenterTriggerProps): unknown
  /** Replaces the badge on the bell. It renders only while the count is above zero. */
  badge?(props: NotificationCenterBadgeProps): unknown
  /** Replaces the top of the panel, with the title, the bulk actions, and the pause button */
  header?(props: NotificationCenterHeaderProps): unknown
  /** Replaces the content of each tab */
  tab?(props: NotificationCenterTabProps): unknown
  /** Replaces the spinner while the list loads */
  loading?(props: Record<string, never>): unknown
  /** Replaces the message and the button shown when loading the list, or its next page, failed */
  error?(props: NotificationCenterErrorProps): unknown
  /** Replaces the bottom of the panel, which links to `href` by default */
  footer?(props: NotificationCenterFooterProps): unknown
}>()

/** Whether the panel is open. Bind it with `v-model:open` to open and close the panel from elsewhere. */
const open = defineModel<boolean>('open', { default: false })

const emit = defineEmits<{
  /** The link of a notification was clicked. Call `event.preventDefault()` to keep the panel from opening it. */
  itemClick: [item: InboxItem, event: MouseEvent]
  /** An action of a notification was clicked. Call `event.preventDefault()` to keep the panel from running it. */
  action: [item: InboxItem, action: ToastAction<InboxItem>, event: MouseEvent]
}>()

const id = useId()
const ids = { panel: `${id}-panel`, title: `${id}-title`, list: `${id}-list` }

const state = useInboxState()
const now = useNow(() => open.value)
const t: Translate = (name, params) => labelText(props.labels, name, params)
const icon = (name: string, part: string, extra: Record<string, unknown> = {}) =>
  iconFor(name, { component: 'NotificationCenter', part, ...extra }, props.icons, props.iconResolver)

const paused = computed(() => state.value.pausedUntil !== null)
const badgeCount = computed(() => state.value.counts[props.count])
const badge = computed(() => badgeText(badgeCount.value, props.maxCount, props.locale))
const tabs = computed(() => shownTabs(state.value))

// The notifications that arrived while the reader scrolled down wait behind the button at the top of the list
const held = shallowRef<readonly string[]>([])
const items = computed(() => (held.value.length > 0 ? state.value.items.filter(item => !held.value.includes(item.id)) : state.value.items))
const list = computed(() => {
  const shown = listState(state.value.status, items.value.length)

  // Every loaded notification left, such as after archiving them all, while the server has more: the list loads on
  return shown === 'empty' && state.value.hasMore ? 'items' : shown
})
const groups = computed(() => groupItems(items.value, props.group))

const card = ref<InstanceType<typeof VCard>>()
const panel = computed(() => card.value?.$el as HTMLElement | undefined)
const scroller = ref<HTMLElement>()
const sentinel = ref<HTMLElement>()

let arrivals: ArrivalHold | undefined
let openedAt: string | undefined

// The panel marks the notifications that the user saw as seen, rather than all of them when it opens
const options = { markAllAsSeen: false }

function onOpenChange(isOpen: boolean): void {
  if (isOpen) {
    openedAt = window.location.href
    void inboxStore.opened(tabs.value, { ...options, categories: Object.keys(state.value.categoryFilter) })
  } else {
    inboxStore.closed(options)
  }
}

watch(open, onOpenChange)

let stopNavigate: (() => void) | undefined

onMounted(() => {
  if (open.value) onOpenChange(true)

  // A visit to another page, such as by opening a notification, closes the panel
  stopNavigate = router.on('navigate', () => {
    if (window.location.href !== openedAt) open.value = false
  })
})

onBeforeUnmount(() => {
  stopNavigate?.()
  if (open.value) inboxStore.closed(options)
})

// The panel renders only while it is open
whileRendered(scroller, (element) => {
  const root = panel.value ?? element
  const stopFocus = keepFocus(root)
  const stopSeen = trackSeen(element, () => inboxStore.getSnapshot().items)

  arrivals = holdArrivals(element, ids => (held.value = ids), {
    scroller: element,
    listed: itemId => inboxStore.getSnapshot().items.some(item => item.id === itemId),
  })

  return () => {
    stopFocus()
    stopSeen()
    arrivals?.destroy()
    arrivals = undefined
    held.value = []
  }
})

// Rendered anew after each page, because a sentinel that stays in view does not report again
whileRendered(sentinel, element => watchEnd(element, scroller.value ?? null, () => void inboxStore.loadMore()))

// An open panel whose tabs no longer include the list it shows switches to the first tab
watch(() => tabs.value.join(), () => {
  const first = tabs.value[0]
  if (open.value && first !== undefined && !tabs.value.includes(state.value.filter)) void inboxStore.load(first, state.value.category)
})

// The panel's accessible name is announced; the first control is not focused, so a stray Enter does nothing
function onAfterEnter(): void {
  if (panel.value && !panel.value.contains(document.activeElement)) panel.value.focus({ preventScroll: true })
}

// Vuetify's menu takes a click on a toast for a click outside it, and asks to close twice: at once and 40 ms later
let toastClickedAt = 0

function onClickOutside(event: Event): void {
  if (event.target instanceof Element && event.target.closest('[data-toast-id]')) toastClickedAt = Date.now()
}

function onMenuModel(isOpen: boolean): void {
  if (isOpen || Date.now() - toastClickedAt > 300) open.value = isOpen
}

const close = (): void => void (open.value = false)

// The selection lasts while the panel shows the same list
const selectedIds = shallowRef<readonly string[]>([])
const selecting = computed(() => items.value.some(item => selectedIds.value.includes(item.id)))

watch(() => `${state.value.filter}|${state.value.category}|${open.value}|${state.value.selectable}`, () => {
  selectedIds.value = []
  arrivals?.release()
})

function select(itemId: string, selected: boolean): void {
  const others = selectedIds.value.filter(other => other !== itemId)
  selectedIds.value = selected ? [...others, itemId] : others
}

// Runs before the click reaches the notification, so a listener may prevent it
function onPanelClick(event: MouseEvent): void {
  const target = clickTarget(event, state.value.items)

  if (target?.action) emit('action', target.item, target.action, event)
  else if (target) emit('itemClick', target.item, event)
}

function onKeydown(event: KeyboardEvent): void {
  if (panel.value) handleListKeydown(event, panel.value)
}

function viewAll(event: MouseEvent): void {
  if (!props.href || isModifiedClick(event)) return

  event.preventDefault()
  router.visit(props.href)
}

const center = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '40px 16px', textAlign: 'center' } as const
</script>

<template>
  <VMenu
    :model-value="open"
    :close-on-content-click="false"
    :location="props.location"
    :offset="8"
    :content-props="{ 'id': ids.panel, 'role': 'dialog', 'aria-labelledby': ids.title, 'data-inbox-panel': '' }"
    @update:model-value="onMenuModel"
    @click:outside="onClickOutside"
    @after-enter="onAfterEnter"
  >
    <template #activator="{ props: activator }">
      <VBtn
        icon
        v-bind="mergeProps(activator, $attrs)"
        aria-haspopup="dialog"
        :aria-label="bellLabel(t, badgeCount, props.maxCount, props.locale, paused)"
        :data-paused="paused ? 'true' : undefined"
        data-inbox-bell
      >
        <slot name="trigger" :open="open" :count="badgeCount" :counts="state.counts">
          <template v-if="$slots.badge">
            <VIcon :icon="icon(paused ? 'paused' : 'bell', 'bell')" />
            <slot v-if="props.badge !== 'none' && badgeCount > 0" name="badge" :count="badgeCount" :text="badge" />
          </template>
          <VBadge
            v-else
            :model-value="props.badge !== 'none' && badgeCount > 0"
            :content="props.badge === 'count' ? badge : undefined"
            :dot="props.badge === 'dot'"
            :color="props.badgeColor"
            aria-hidden="true"
            data-inbox-badge
          >
            <VIcon :icon="icon(paused ? 'paused' : 'bell', 'bell')" />
          </VBadge>
        </slot>
      </VBtn>
    </template>

    <VCard
      ref="card"
      :width="props.width"
      max-width="calc(100vw - 24px)"
      tabindex="-1"
      :link="false"
      style="display: flex; flex-direction: column; max-height: min(640px, calc(100vh - 88px)); outline: none"
      @keydown="onKeydown"
      @click.capture="onPanelClick"
    >
      <InboxHeader
        component="NotificationCenter"
        :state="state"
        :filter="state.filter"
        :category="state.category"
        :items="state.items"
        :labels="props.labels"
        :icons="props.icons"
        :icon-resolver="props.iconResolver"
        :locale="props.locale"
        :max-count="props.maxCount"
        :now="now"
        :panel="{ titleId: ids.title, title: t('title'), close, listId: ids.list }"
      >
        <template v-if="$slots.header" #header="headerProps">
          <slot name="header" v-bind="headerProps as NotificationCenterHeaderProps" />
        </template>
        <template v-if="$slots.tab" #tab="tabProps">
          <slot name="tab" v-bind="tabProps" />
        </template>
      </InboxHeader>

      <div
        :id="ids.list"
        ref="scroller"
        :role="tabs.length > 1 ? 'tabpanel' : undefined"
        :aria-labelledby="tabs.length > 1 ? ids.title : undefined"
        :aria-busy="state.status === 'loading' || state.loadingMore || undefined"
        data-inbox-scroller
        style="flex: 1 1 auto; min-height: 160px; overflow-y: auto; overscroll-behavior: contain; position: relative"
      >
        <div aria-live="polite" style="position: sticky; top: 8px; z-index: 1; height: 0; display: flex; justify-content: center">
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

        <div v-if="list === 'loading'" role="status" :style="center">
          <slot name="loading">
            <VProgressCircular indeterminate size="28" width="3" aria-hidden="true" />
            <span :style="srOnly">{{ t('loading') }}</span>
          </slot>
        </div>

        <div v-else-if="list === 'error'" data-inbox-error :style="center">
          <slot name="error" :more="false" :retry="() => void inboxStore.load()">
            <p role="alert" style="margin: 0">{{ t('error') }}</p>
            <VBtn variant="tonal" size="small" data-inbox-retry @click="inboxStore.load()">{{ t('retry') }}</VBtn>
          </slot>
        </div>

        <div v-else-if="list === 'empty'" data-inbox-empty :style="center">
          <slot name="empty" :filter="state.filter">
            <VIcon :icon="icon('empty', 'empty', { filter: state.filter })" size="40" style="opacity: var(--v-disabled-opacity)" />
            <p style="margin: 0; opacity: var(--v-medium-emphasis-opacity)">{{ emptyText(state.filter, t) }}</p>
          </slot>
        </div>

        <template v-else>
          <div role="list" :data-inbox-selecting="selecting || undefined">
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
          </div>

          <div v-if="state.hasMore && state.moreFailed" data-inbox-more-failed :style="{ ...center, padding: '16px' }">
            <slot name="error" :more="true" :retry="() => void inboxStore.loadMore({ retry: true })">
              <p role="alert" style="margin: 0">{{ t('error') }}</p>
              <VBtn variant="tonal" size="small" data-inbox-retry @click="inboxStore.loadMore({ retry: true })">{{ t('retry') }}</VBtn>
            </slot>
          </div>
          <div
            v-else-if="state.hasMore"
            ref="sentinel"
            :key="state.items.length"
            aria-hidden="true"
            style="display: flex; justify-content: center; min-height: 1px; padding: 8px"
          >
            <VProgressCircular v-if="state.loadingMore" indeterminate size="20" width="2" />
          </div>
        </template>
      </div>

      <SelectionBar
        v-model:selected="selectedIds"
        component="NotificationCenter"
        :items="items"
        :filter="state.filter"
        :allowed-actions="state.allowedActions"
        :now="now"
        :labels="props.labels"
        :icons="props.icons"
        :icon-resolver="props.iconResolver"
        :locale="props.locale"
        :snooze="props.snooze"
      />

      <template v-if="$slots.footer || props.href">
        <VDivider />
        <slot name="footer" :href="props.href" :close="close">
          <VBtn :href="props.href" variant="text" block rounded="0" data-inbox-view-all @click="viewAll">{{ t('viewAll') }}</VBtn>
        </slot>
      </template>
    </VCard>
  </VMenu>
</template>
