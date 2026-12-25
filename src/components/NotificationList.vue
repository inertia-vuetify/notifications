<script setup lang="ts">
import { InfiniteScroll, usePage } from '@inertiajs/vue3'
import { inboxStore, type InboxFilter } from '@inertiaui/notifications-vue'
import { computed, onMounted, ref, watch } from 'vue'
import { VBtn, VIcon, VProgressCircular } from 'vuetify/components'
import { emptyText, listHref, listItems, listScope, parseItem } from '../inbox/helpers'
import InboxHeader, { type NotificationCenterTabProps, type NotificationListHeaderProps } from '../inbox/InboxHeader.vue'
import ItemGroup from '../inbox/ItemGroup.vue'
import SelectionBar from '../inbox/SelectionBar.vue'
import { useInboxList, type InboxListEmits, type InboxListProps } from '../inbox/useInboxList'
import { useInboxState } from '../inbox/useInboxState'
import { centered, srOnly } from '../support/text'
import type { NotificationItemProps } from './NotificationItem.vue'

const props = withDefaults(defineProps<InboxListProps & {
  /** The name of the page prop that holds `Inbox::page()` or `Inbox::scroll()` */
  data: string
  /** The filter the page prop was loaded with, in place of the URL's `filter` query parameter */
  filter?: InboxFilter
  /** How far from the end of the list, in pixels, the next page starts loading */
  buffer?: number
  /** Load the next page with a button instead of when the end of the list scrolls into view */
  manual?: boolean
  /** Keep the URL when a page loads, instead of adding its cursor */
  preserveUrl?: boolean
  /** The category the page prop was loaded with, in place of the URL's `category` query parameter */
  category?: string | null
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

const emit = defineEmits<InboxListEmits>()

const page = usePage()
const state = useInboxState()

// Without the filter and category props, the list shows those of the URL, which its tabs and categories link to
const scope = computed(() => listScope(page.url, state.value, props.filter, props.category))
const scroll = computed(() => (page.scrollProps as Record<string, { nextPage?: unknown, pageName?: string }> | undefined)?.[props.data])

const loaded = computed(() => {
  const value = (page.props as Record<string, unknown>)[props.data] as { data?: unknown } | undefined

  return Array.isArray(value?.data) ? value.data.map(parseItem).filter(item => item !== undefined) : []
})

const root = ref<HTMLElement>()

const list = useInboxList({
  component: 'NotificationList',
  props,
  emit,
  state,
  filter: () => scope.value.filter,
  category: () => scope.value.category,
  // Those that arrive in real time show first, and the user's changes, such as marking as read in the notification
  // center, apply to the page's notifications too
  listed: () => listItems(loaded.value, scope.value.filter, scope.value.category),
  root,
})
const { t, icon } = list

const hasMore = computed(() => Boolean(scroll.value?.nextPage))
const href = (filter: InboxFilter, category: string | null): string => listHref(page.url, filter, category, scroll.value?.pageName)

// Only the browser remembers the page's notifications, so bulk actions cover them: on the server every request
// shares the store
onMounted(() => {
  inboxStore.remember(loaded.value)
  watch(loaded, items => inboxStore.remember(items))
})
</script>

<template>
  <div ref="root" data-inbox-list tabindex="-1" style="outline: none" @keydown="list.onKeydown" @click.capture="list.onClick">
    <InboxHeader :list="list" :href="href">
      <template v-if="$slots.header" #header="headerProps">
        <slot name="header" v-bind="headerProps as NotificationListHeaderProps" />
      </template>
      <template v-if="$slots.tab" #tab="tabProps">
        <slot name="tab" v-bind="tabProps" />
      </template>
    </InboxHeader>

    <div aria-live="polite" style="position: sticky; top: 72px; z-index: 1; height: 0; display: flex; justify-content: center">
      <VBtn
        v-if="list.held.length > 0"
        color="primary"
        size="small"
        rounded="pill"
        elevation="4"
        data-inbox-show-new
        @click="list.showHeld"
      >
        {{ t('showNew', { count: list.held.length }) }}
      </VBtn>
    </div>

    <InfiniteScroll
      :data="props.data"
      :buffer="props.buffer"
      :manual="props.manual"
      :preserve-url="props.preserveUrl"
      as="div"
      role="list"
      :hidden="list.items.length === 0 || undefined"
      :data-inbox-selecting="list.selectedItems.length > 0 || undefined"
    >
      <ItemGroup v-for="entry in list.groups" :key="entry.key" :list="list" :group="entry">
        <template v-if="$slots.item" #item="itemProps">
          <slot name="item" v-bind="itemProps" />
        </template>
      </ItemGroup>

      <template #loading>
        <div role="status" :style="{ ...centered, padding: '16px' }">
          <VProgressCircular indeterminate size="24" width="3" aria-hidden="true" />
          <span :style="srOnly">{{ t('loading') }}</span>
        </div>
      </template>

      <template v-if="props.manual" #next="{ fetch, hasMore: more, loading }">
        <div v-if="more" :style="{ ...centered, padding: '16px' }">
          <VBtn variant="tonal" :loading="loading" data-inbox-load-more @click="fetch">{{ t('loadMore') }}</VBtn>
        </div>
      </template>
    </InfiniteScroll>

    <div v-if="list.items.length === 0 && !hasMore" data-inbox-empty :style="centered">
      <slot name="empty" :filter="scope.filter">
        <VIcon
          :icon="icon('empty', 'empty', { filter: scope.filter })"
          size="40"
          style="opacity: var(--v-disabled-opacity)"
        />
        <p style="margin: 0; opacity: var(--v-medium-emphasis-opacity)">{{ emptyText(scope.filter, t) }}</p>
      </slot>
    </div>

    <div v-if="list.selectedItems.length > 0" style="position: sticky; bottom: 0; background: rgb(var(--v-theme-surface)); z-index: 1">
      <SelectionBar :list="list" />
    </div>
  </div>
</template>
