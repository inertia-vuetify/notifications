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
import { inboxStore, type InboxFilter } from '@inertiaui/notifications-vue'
import { computed, mergeProps, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { VBadge, VBtn, VCard, VDivider, VIcon, VMenu, VProgressCircular, VSkeletonLoader } from 'vuetify/components'
import { watchEnd, whileRendered } from '../inbox/behavior'
import { badgeText, bellLabel, emptyText, isModifiedClick, listState, shownTabs } from '../inbox/helpers'
import InboxHeader, { type NotificationCenterHeaderProps, type NotificationCenterTabProps } from '../inbox/InboxHeader.vue'
import ItemGroup from '../inbox/ItemGroup.vue'
import SelectionBar from '../inbox/SelectionBar.vue'
import { useInboxList, type InboxListEmits, type InboxListProps } from '../inbox/useInboxList'
import { useInboxState } from '../inbox/useInboxState'
import StateMessage from '../support/StateMessage.vue'
import { centered, message, srOnly } from '../support/text'
import type { NotificationItemProps } from './NotificationItem.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<InboxListProps & {
  /** What the bell shows when there are notifications: the number, a dot, or nothing */
  badge?: 'count' | 'dot' | 'none'
  /** Which notifications the badge counts: those that arrived since the panel was last opened, or every unread one */
  count?: 'unseen' | 'unread'
  /** The URL of a page with every notification; the panel then links to it */
  href?: string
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
  /** Replaces the placeholder while the list loads */
  loading?(props: Record<string, never>): unknown
  /** Replaces the message and the button shown when loading the list, or its next page, failed */
  error?(props: NotificationCenterErrorProps): unknown
  /** Replaces the bottom of the panel, which links to `href` by default */
  footer?(props: NotificationCenterFooterProps): unknown
}>()

/** Whether the panel is open. Bind it with `v-model:open` to open and close the panel from elsewhere. */
const open = defineModel<boolean>('open', { default: false })

const emit = defineEmits<InboxListEmits>()

const id = useId()
const ids = { panel: `${id}-panel`, title: `${id}-title`, list: `${id}-list` }

const state = useInboxState()
const paused = computed(() => state.value.pausedUntil !== null)
const badgeCount = computed(() => state.value.counts[props.count])
const badge = computed(() => badgeText(badgeCount.value, props.maxCount, props.locale))
const tabs = computed(() => shownTabs(state.value))

const card = ref<InstanceType<typeof VCard>>()
const panel = computed(() => card.value?.$el as HTMLElement | undefined)
const scroller = ref<HTMLElement>()
const sentinel = ref<HTMLElement>()

const list = useInboxList({
  component: 'NotificationCenter',
  props,
  emit,
  state,
  filter: () => state.value.filter,
  category: () => state.value.category,
  listed: () => inboxStore.getSnapshot().items,
  active: () => open.value,
  root: panel,
  scroller,
})
const { t, icon } = list

const shows = computed(() => {
  const shown = listState(state.value.status, list.items.length)

  // Every loaded notification left, such as after archiving them all, while the server has more: the list loads on
  return shown === 'empty' && state.value.hasMore ? 'items' : shown
})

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
  INPUTS.forEach(type => window.addEventListener(type, onInput, true))

  // A visit to another page, such as by opening a notification, closes the panel
  stopNavigate = router.on('navigate', () => {
    if (window.location.href !== openedAt) open.value = false
  })
})

onBeforeUnmount(() => {
  stopNavigate?.()
  INPUTS.forEach(type => window.removeEventListener(type, onInput, true))
  if (open.value) inboxStore.closed(options)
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

// Vuetify's menu takes a click on a toast for a click outside it. It asks to close up to 80 ms later, without the event,
// and by then the click may have replaced the toast. So the target is looked at before anything handles the event.
const INPUTS = ['pointerdown', 'click', 'keydown'] as const
let lastInputOnToast = false

function onInput(event: Event): void {
  lastInputOnToast = event.target instanceof Element && event.target.closest('[data-toast-id]') !== null
}

function onMenuModel(isOpen: boolean): void {
  if (isOpen || !lastInputOnToast) open.value = isOpen
}

const close = (): void => void (open.value = false)

function viewAll(event: MouseEvent): void {
  if (!props.href || isModifiedClick(event)) return

  event.preventDefault()
  router.visit(props.href)
}
</script>

<template>
  <VMenu
    :model-value="open"
    :close-on-content-click="false"
    :location="props.location"
    :offset="8"
    :content-props="{ 'id': ids.panel, 'role': 'dialog', 'aria-labelledby': ids.title, 'data-inbox-panel': '' }"
    @update:model-value="onMenuModel"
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
      @keydown="list.onKeydown"
      @click.capture="list.onClick"
    >
      <InboxHeader :list="list" :panel="{ titleId: ids.title, title: t('title'), close, listId: ids.list }">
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

        <div v-if="shows === 'loading'" role="status" :style="$slots.loading ? centered : undefined">
          <slot name="loading">
            <VSkeletonLoader type="list-item-avatar-three-line@4" aria-hidden="true" />
            <span :style="srOnly">{{ t('loading') }}</span>
          </slot>
        </div>

        <div v-else-if="shows === 'error'" data-inbox-error :style="$slots.error ? centered : message">
          <slot name="error" :more="false" :retry="() => void inboxStore.load()">
            <StateMessage :icon="icon('error', 'error')" :text="t('error')" :retry="t('retry')" @retry="inboxStore.load()" />
          </slot>
        </div>

        <div v-else-if="shows === 'empty'" data-inbox-empty :style="$slots.empty ? centered : message">
          <slot name="empty" :filter="state.filter">
            <StateMessage :icon="icon('empty', 'empty', { filter: state.filter })" :text="emptyText(state.filter, t)" />
          </slot>
        </div>

        <template v-else>
          <div role="list" :data-inbox-selecting="list.selectedItems.length > 0 || undefined">
            <ItemGroup v-for="entry in list.groups" :key="entry.key" :list="list" :group="entry">
              <template v-if="$slots.item" #item="itemProps">
                <slot name="item" v-bind="itemProps" />
              </template>
            </ItemGroup>
          </div>

          <div v-if="state.hasMore && state.moreFailed" data-inbox-more-failed :style="{ ...centered, padding: '16px' }">
            <slot name="error" :more="true" :retry="() => void inboxStore.loadMore({ retry: true })">
              <p role="alert" style="margin: 0; font-size: 0.875rem">{{ t('error') }}</p>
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

      <SelectionBar :list="list" />

      <template v-if="$slots.footer || (props.href && list.selectedItems.length === 0)">
        <VDivider />
        <slot name="footer" :href="props.href" :close="close">
          <VBtn :href="props.href" variant="text" block rounded="0" data-inbox-view-all @click="viewAll">{{ t('viewAll') }}</VBtn>
        </slot>
      </template>
    </VCard>
  </VMenu>
</template>
