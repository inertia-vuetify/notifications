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
import { computed, nextTick, onMounted, ref, shallowRef } from 'vue'
import { useDisplay } from 'vuetify'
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

const slots = defineSlots<{
  header?(props: NotificationCenterHeaderProps | NotificationListHeaderProps): unknown
  tab?(props: NotificationCenterTabProps): unknown
}>()

const { t, icon } = props.list

// A page has no title, so its bulk actions share the line of the tabs. Without room for both, `wrap-reverse` puts them
// above the tabs, and the paused line, which comes last, always on top. A header of the application stays on top.
const inline = computed(() => !props.panel && !slots.header && tabs.value.length > 1)
const parts = computed(() => (inline.value ? ['tabs', 'actions', 'paused'] : ['actions', 'paused', 'tabs']) as readonly ('actions' | 'paused' | 'tabs')[])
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
const categoryChoices = computed(() => [[null, t('allCategories')] as const, ...categories.value])
// A header of the application replaces the line that has the menu
const categoriesInMenu = computed(() => Boolean(props.panel) && !slots.header && categories.value.length > 0)
const categoryLabel = computed(() => `${t('categories')}: ${categoryChoices.value.find(([key]) => key === props.list.category)?.[1] ?? ''}`)
const unread = computed(() => unreadIn(state.value, props.list.category))
const archivable = computed(() => props.list.filter === 'all' && state.value.allowedActions.includes('archive'))
const readable = computed(() => props.list.filter === 'all' || props.list.filter === 'unread')
const hasMenu = computed(() => archivable.value || state.value.canPause)
const pauseMenu = computed(() => pauseOptions(state.value.pausePresets, t, props.list.now, props.list.props.locale))

const { xs } = useDisplay()
const categoryBar = ref<HTMLElement>()

// The selected category may be past the end of the line
onMounted(() => {
  const bar = categoryBar.value
  const selected = bar?.querySelector(`[data-inbox-category="${CSS.escape(props.list.category ?? '')}"]`)
  if (!bar || !selected || bar.scrollWidth <= bar.clientWidth) return

  const [outer, inner] = [bar.getBoundingClientRect(), selected.getBoundingClientRect()]
  bar.scrollLeft += inner.left + inner.width / 2 - outer.left - outer.width / 2
})

function markAllAsRead(): void {
  if (unread.value > 0) void inboxStore.markAllAsRead({ category: props.list.category })
}

function archiveAll(): void {
  if (props.list.items.length > 0) void inboxStore.archiveAll({ category: props.list.category })
}

const pause = (option: Pick<PauseOption, 'preset'>): void => void inboxStore.pause(pauseEnd(option.preset))

// Closed here and not by the menu, which would close the menu around the header as well: the panel
const menuOpen = shallowRef(false)
const menu = shallowRef<InstanceType<typeof VMenu> | null>(null)
// In a loop, a ref by name is an array
const setMenu = (instance: unknown): void => void (menu.value = instance as InstanceType<typeof VMenu> | null)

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

const categoryMenuOpen = shallowRef(false)
const categoryMenu = shallowRef<InstanceType<typeof VMenu> | null>(null)
const setCategoryMenu = (instance: unknown): void => void (categoryMenu.value = instance as InstanceType<typeof VMenu> | null)

async function chooseCategory(category: string | null): Promise<void> {
  categoryMenuOpen.value = false
  await nextTick()
  // Also when the chip was used, which leaves
  categoryMenu.value?.activatorEl?.focus()
  show(props.list.filter, category)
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
  <div :style="{ display: 'flex', flexWrap: inline ? 'wrap-reverse' : 'wrap', alignItems: inline ? 'flex-start' : 'center', flex: 'none' }">
    <template v-for="part in parts" :key="part">
      <slot v-if="part === 'actions'" name="header" v-bind="headerProps">
        <div v-if="panel || readable || hasMenu" :style="{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px', flex: inline ? '0 1 auto' : '0 0 100%', marginInlineStart: 'auto', paddingBlock: inline ? 0 : '8px 4px', paddingInline: '16px 8px', minHeight: inline ? '40px' : undefined }">
          <h2 v-if="panel" :id="panel.titleId" style="margin: 0; font-size: 1.125rem; font-weight: 500; line-height: 1.5">{{ panel.title }}</h2>

          <!-- Together below a title that leaves them no room, such as in a long language -->
          <div style="display: flex; align-items: center; gap: 4px; margin-inline-start: auto">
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

            <!-- In the panel, a menu: the notifications need the room that the categories would take -->
            <VMenu v-if="categoriesInMenu" :ref="setCategoryMenu" v-model="categoryMenuOpen" :close-on-content-click="false" location="bottom end">
              <template #activator="{ props: activator }">
                <IconButton v-bind="activator" :icon="icon('filter', 'categories')" :label="categoryLabel" size="small" data-inbox-categories-button />
              </template>
              <VList density="compact" :aria-label="t('categories')" color="primary">
                <VListItem
                  v-for="[key, name] in categoryChoices"
                  :key="key ?? ''"
                  :title="name"
                  :active="list.category === key"
                  :aria-current="list.category === key ? 'true' : undefined"
                  :data-inbox-category="key ?? ''"
                  @click="chooseCategory(key)"
                >
                  <template v-if="key !== null && state.categoryCounts[key]" #append>
                    <VBadge :content="badge(state.categoryCounts[key])" color="primary" inline />
                  </template>
                </VListItem>
              </VList>
            </VMenu>

            <VMenu v-if="hasMenu" :ref="setMenu" v-model="menuOpen" :close-on-content-click="false" location="bottom end">
              <template #activator="{ props: activator }">
                <IconButton v-bind="activator" :icon="icon('more', 'more-actions')" :label="t('moreActions')" size="small" data-inbox-menu-button />
              </template>
              <VList density="compact" :aria-label="t('moreActions')" data-inbox-menu>
                <VListItem
                  v-if="archivable"
                  :disabled="list.items.length === 0"
                  data-inbox-archive-all
                  @click="choose(archiveAll)"
                >
                  <template #title>
                    <VIcon :icon="icon('archive', 'archive-all')" size="18" start />
                    {{ t('archiveAll') }}
                  </template>
                </VListItem>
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
                    style="padding-inline-start: 45px"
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
        </div>
      </slot>

      <div v-else-if="part === 'paused'" aria-live="polite" style="flex: 0 0 100%">
        <VAlert
          v-if="state.pausedUntil !== null"
          :text="t('pausedUntil', { time: pauseTime(state.pausedUntil, list.now, list.props.locale) })"
          variant="tonal"
          density="compact"
          rounded="0"
          data-inbox-paused
          style="padding-block: 4px; font-size: 0.875rem"
        >
          <template #prepend>
            <VIcon :icon="icon('paused', 'paused')" size="20" />
          </template>
          <template #append>
            <VBtn variant="text" size="small" data-inbox-resume @click="resumeFromLine">{{ t('resume') }}</VBtn>
          </template>
        </VAlert>
      </div>

      <VTabs
        v-else-if="tabs.length > 1"
        :model-value="list.filter"
        :aria-labelledby="panel?.titleId"
        density="compact"
        color="primary"
        :show-arrows="!xs"
        :style="{ flex: inline ? '1 1 320px' : '0 0 100%', minWidth: 0 }"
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
    </template>
  </div>
  <VDivider v-if="tabs.length > 1" />

  <div v-if="categoriesInMenu && list.category !== null" style="flex: none; padding: 8px 16px">
    <VChip size="small" color="primary" variant="flat" closable data-inbox-chosen-category @click:close="chooseCategory(null)">
      {{ categoryChoices.find(([key]) => key === list.category)?.[1] ?? list.category }}
    </VChip>
  </div>

  <!-- On a phone in one line that a finger scrolls, so they leave room for the notifications -->
  <div
    v-if="categories.length > 0 && !categoriesInMenu"
    ref="categoryBar"
    role="group"
    :aria-label="t('categories')"
    :style="{ display: 'flex', flexWrap: xs ? 'nowrap' : 'wrap', gap: '6px', padding: '8px 16px', flex: 'none', overflowX: xs ? 'auto' : undefined, scrollbarWidth: 'none' }"
  >
    <VChip
      v-for="[key, name] in categoryChoices"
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
      style="flex: none"
      @click="show(list.filter, key, $event)"
    >
      {{ name }}
      <span v-if="key !== null && state.categoryCounts[key]" style="margin-inline-start: 6px; opacity: 0.8">
        {{ badge(state.categoryCounts[key]) }}
      </span>
    </VChip>
  </div>
</template>
