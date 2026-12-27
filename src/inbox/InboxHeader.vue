<script lang="ts">
import type { InboxAction, InboxFilter } from '@inertiaui/notifications-vue'
import type { PauseOption } from './helpers'

/** What the `header` slot of the `NotificationList` receives: the bulk actions and the pause button above the list */
export interface NotificationListHeaderProps {
  filter: InboxFilter
  category: string | null
  /** The unread notifications of the selected category, or of every category, which `markAllAsRead()` changes */
  unread: number
  markAllAsRead: () => void
  /** Whether the built-in header offers to archive all: the All list shows, and the application offers archiving */
  canArchiveAll: boolean
  archiveAll: () => void
  /** What the user may do with notifications besides reading them, from the server's `inbox.actions` config */
  allowedActions: readonly InboxAction[]
  /** Whether the application offers pausing */
  canPause: boolean
  /** The end of the pause, or `null` while notifications are not paused */
  pausedUntil: string | null
  pauseOptions: readonly PauseOption[]
  /** Pauses notifications for one of `pauseOptions`, counted from the call */
  pause: (option: PauseOption) => void
  resume: () => void
}

/** What the `header` slot of the `NotificationCenter` receives: the top of the panel */
export interface NotificationCenterHeaderProps extends NotificationListHeaderProps {
  /** The ID that names the panel. Give it to your heading, so the panel keeps its accessible name. */
  titleId: string
  title: string
  close: () => void
}

/** What the `tab` slot receives: the content of each tab */
export interface NotificationCenterTabProps {
  filter: InboxFilter
  label: string
  selected: boolean
  /** The unread count on the Unread tab, or `null` on the other tabs */
  count: number | null
}
</script>

<script setup lang="ts">
/*
 * The top of a list of notifications, which the panel and the `NotificationList` share: Mark all as read, the menu
 * with Archive all and the pause times, the paused line, the tabs, and the categories. In the panel, the tabs and
 * categories show another list in place. On a page, they link to it, as the page loads its list on the server.
 */
import { router } from '@inertiajs/vue3'
import { inboxStore, pauseEnd, pauseTime } from '@inertiaui/notifications-vue'
import { computed, nextTick, ref, shallowRef } from 'vue'
import { VAlert, VBadge, VBtn, VChip, VDivider, VIcon, VList, VListItem, VListSubheader, VMenu, VTab, VTabs } from 'vuetify/components'
import IconButton from '../support/IconButton.vue'
import { badgeText, isModifiedClick, pauseOptions, shownTabs, tabLabel, unreadIn } from './helpers'
import type { InboxList } from './useInboxList'

const props = defineProps<{
  list: InboxList
  /** The panel's title, which names its dialog, and how to close it */
  panel?: { titleId: string, title: string, close: () => void, listId: string }
  /** The URL of another filter and category, which the tabs and categories of a page link to */
  href?: (filter: InboxFilter, category: string | null) => string
}>()

defineSlots<{
  header?(props: NotificationCenterHeaderProps | NotificationListHeaderProps): unknown
  tab?(props: NotificationCenterTabProps): unknown
}>()

const { t, icon } = props.list
const state = computed(() => props.list.state)
const badge = (count: number): string => badgeText(count, props.list.props.maxCount, props.list.props.locale)

const tabs = computed(() => shownTabs(state.value))
const tabList = computed<NotificationCenterTabProps[]>(() => tabs.value.map(filter => ({
  filter,
  label: tabLabel(filter, t, state.value.tabs),
  selected: props.list.filter === filter,
  count: filter === 'unread' ? state.value.counts.unread : null,
})))
const categories = computed(() => Object.entries(state.value.categoryFilter))
const unread = computed(() => unreadIn(state.value, props.list.category))
const archivable = computed(() => props.list.filter === 'all' && state.value.allowedActions.includes('archive'))
const readable = computed(() => props.list.filter === 'all' || props.list.filter === 'unread')
const hasMenu = computed(() => archivable.value || state.value.canPause)
const pauseMenu = computed(() => pauseOptions(state.value.pausePresets, t, props.list.now, props.list.props.locale))

function markAllAsRead(): void {
  if (unread.value > 0) void inboxStore.markAllAsRead({ category: props.list.category })
}

function archiveAll(): void {
  if (props.list.items.length > 0) void inboxStore.archiveAll({ category: props.list.category })
}

const pause = (option: Pick<PauseOption, 'preset'>): void => void inboxStore.pause(pauseEnd(option.preset))

// Closed here and not by the menu, which would close the menu around the header as well: the panel
const menuOpen = shallowRef(false)
const menu = ref<InstanceType<typeof VMenu>>()

async function choose(run: () => void): Promise<void> {
  menuOpen.value = false
  // An open menu pulls focus back. Vuetify returns none to a button that is inside another overlay, such as the panel.
  await nextTick()
  focusMenuButton()
  run()
}

// A custom header has no menu
function focusMenuButton(): void {
  const button = menu.value?.activatorEl
  if (button) button.focus()
  else props.list.focusRoot()
}

const resume = (): void => void inboxStore.resume()

// The button leaves with the line that says notifications are paused, so focus moves on first
function resumeFromLine(): void {
  focusMenuButton()
  resume()
}

// In the panel another list loads in place. On a page the link is visited, unless the browser opens it itself.
function show(filter: InboxFilter, category: string | null, event?: MouseEvent | KeyboardEvent): void {
  if (!props.href) {
    void inboxStore.load(filter, category)
    return
  }

  if (event instanceof MouseEvent && isModifiedClick(event)) return

  event?.preventDefault()
  router.visit(props.href(filter, category))
}

const headerProps = computed<NotificationCenterHeaderProps | NotificationListHeaderProps>(() => ({
  ...(props.panel && { titleId: props.panel.titleId, title: props.panel.title, close: props.panel.close }),
  filter: props.list.filter,
  category: props.list.category,
  unread: unread.value,
  markAllAsRead,
  canArchiveAll: archivable.value,
  archiveAll,
  allowedActions: state.value.allowedActions,
  canPause: state.value.canPause,
  pausedUntil: state.value.pausedUntil,
  pauseOptions: pauseMenu.value,
  pause,
  resume,
}))
</script>

<template>
  <slot name="header" v-bind="headerProps">
    <div v-if="panel || readable || hasMenu" style="display: flex; align-items: center; gap: 4px; padding: 8px 8px 4px 16px; min-height: 48px">
      <h2 v-if="panel" :id="panel.titleId" style="flex: 1; margin: 0; font-size: 1.125rem; font-weight: 500; line-height: 1.5">{{ panel.title }}</h2>
      <span v-else style="flex: 1" />

      <!-- Not `disabled`, which would drop the keyboard focus of the user who just pressed it -->
      <VBtn
        v-if="readable"
        variant="text"
        size="small"
        :readonly="unread === 0"
        :aria-disabled="unread === 0 || undefined"
        :style="{ opacity: unread === 0 ? 'var(--v-disabled-opacity)' : undefined }"
        data-inbox-read-all
        @click="markAllAsRead"
      >
        {{ t('markAllAsRead') }}
      </VBtn>

      <VMenu v-if="hasMenu" ref="menu" v-model="menuOpen" :close-on-content-click="false" location="bottom end">
        <template #activator="{ props: activator }">
          <IconButton v-bind="activator" :icon="icon('more', 'more-actions')" :label="t('moreActions')" size="small" data-inbox-menu-button />
        </template>
        <VList density="compact" :aria-label="t('moreActions')" data-inbox-menu>
          <VListItem
            v-if="archivable"
            :title="t('archiveAll')"
            :prepend-icon="icon('archive', 'archive-all')"
            :disabled="list.items.length === 0"
            data-inbox-archive-all
            @click="choose(archiveAll)"
          />
          <VDivider v-if="archivable && state.canPause" />
          <template v-if="state.canPause">
            <VListSubheader>
              <VIcon :icon="icon('pause', 'pause')" size="18" start />
              {{ t('pause') }}
            </VListSubheader>
            <VListItem
              v-for="option in pauseMenu"
              :key="option.label"
              :title="option.label"
              data-inbox-pause-option
              @click="choose(() => pause(option))"
            >
              <template #append>
                <span style="font-size: 0.8125rem; margin-inline-start: 16px; opacity: var(--v-medium-emphasis-opacity)">{{ option.time }}</span>
              </template>
            </VListItem>
          </template>
        </VList>
      </VMenu>
    </div>
  </slot>

  <div aria-live="polite">
    <VAlert
      v-if="state.pausedUntil !== null"
      :icon="icon('paused', 'paused')"
      :text="t('pausedUntil', { time: pauseTime(state.pausedUntil, list.now, list.props.locale) })"
      variant="tonal"
      density="compact"
      rounded="0"
      data-inbox-paused
    >
      <template #append>
        <VBtn variant="text" size="small" data-inbox-resume @click="resumeFromLine">{{ t('resume') }}</VBtn>
      </template>
    </VAlert>
  </div>

  <VTabs
    v-if="tabs.length > 1"
    :model-value="list.filter"
    :aria-labelledby="panel?.titleId"
    density="compact"
    color="primary"
    show-arrows
    style="flex: none"
  >
    <VTab
      v-for="tab in tabList"
      :key="tab.filter"
      :value="tab.filter"
      :href="href?.(tab.filter, list.category)"
      :aria-controls="panel?.listId"
      :aria-current="href && tab.selected ? 'page' : undefined"
      :data-inbox-tab="tab.filter"
      size="small"
      min-width="0"
      @click="show(tab.filter, list.category, $event)"
    >
      <slot name="tab" v-bind="tab">
        {{ tab.label }}
        <VBadge
          v-if="tab.count !== null && tab.count > 0"
          :content="badge(tab.count)"
          color="primary"
          inline
        />
      </slot>
    </VTab>
  </VTabs>
  <VDivider v-if="tabs.length > 1" />

  <div
    v-if="categories.length > 0"
    role="group"
    :aria-label="t('categories')"
    style="display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 16px; flex: none"
  >
    <VChip
      v-for="[key, name] in [[null, t('allCategories')] as const, ...categories]"
      :key="key ?? ''"
      :href="href?.(list.filter, key)"
      :variant="list.category === key ? 'flat' : 'tonal'"
      :color="list.category === key ? 'primary' : undefined"
      :role="href ? undefined : 'button'"
      :aria-pressed="href ? undefined : (list.category === key ? 'true' : 'false')"
      :aria-current="href && list.category === key ? 'page' : undefined"
      :data-inbox-category="key ?? ''"
      size="small"
      link
      @click="show(list.filter, key, $event)"
    >
      {{ name }}
      <span v-if="key !== null && state.categoryCounts[key]" style="margin-inline-start: 6px; opacity: 0.8">
        {{ badge(state.categoryCounts[key]) }}
      </span>
    </VChip>
  </div>
</template>
