<script lang="ts">
import type { IconResolverFn, InboxAction, InboxItem, InboxLabels, SnoozeOption } from '@inertiaui/notifications-vue'
import type { NotificationIcons } from '../icons'

export interface NotificationItemProps {
  item: InboxItem
  /** The current time in milliseconds, for the relative time and whether the snooze has ended. Keep it current. */
  now: number
  /** Text of the item, in place of the `inbox_` translations */
  labels?: Partial<InboxLabels>
  /** Vuetify icons by name, for the `icon` of notifications and for the built-in icons, such as `archive` */
  icons?: NotificationIcons
  /** Resolves the icons that `icons` does not have, in place of the global resolver of `setIconResolver()` */
  iconResolver?: IconResolverFn | null
  /** The locale of times; defaults to the browser's */
  locale?: string
  /** The index of the action that is running, from `pendingActions` of the inbox state */
  pendingAction?: number
  /** The snooze times to offer, from the current time, in place of the built-in ones */
  snooze?: (now: Date) => SnoozeOption[]
  /** The actions the item shows buttons for, from `allowedActions` of the inbox state */
  allowedActions?: readonly InboxAction[]
  /** Whether the notification is selected, for the actions of the selection bar */
  selected?: boolean
  /** Called when the user selects or deselects the notification. Without it, the item has no checkbox. */
  onSelectedChange?: (selected: boolean) => void
}
</script>

<script setup lang="ts">
import { inboxStore, isSnoozed, relativeTime, snoozeOptions } from '@inertiaui/notifications-vue'
import { computed, ref, shallowRef, watch } from 'vue'
import { VAvatar, VBadge, VBtn, VCheckboxBtn, VIcon, VImg, VList, VListItem, VMenu, VTooltip } from 'vuetify/components'
import { iconFor, type IconValue } from '../icons'
import { actorsText, initials, labelText, snoozeTime, type LabelName, type Translate } from '../inbox/helpers'
import { actionHref, safeHref, srOnly } from '../support/text'

const props = withDefaults(defineProps<NotificationItemProps>(), {
  labels: () => ({}),
  icons: () => ({}),
  iconResolver: undefined,
  locale: undefined,
  pendingAction: undefined,
  snooze: undefined,
  allowedActions: () => ['snooze', 'archive', 'mute'],
  selected: false,
  onSelectedChange: undefined,
})

const t: Translate = (name, params) => labelText(props.labels, name, params)

// Where an icon of the item renders, for icon resolvers
const context = (part: string) => ({ component: 'NotificationItem', part, item: props.item })
const icon = (name: string, part: string): IconValue | undefined => iconFor(name, context(part), props.icons, props.iconResolver)

const unread = computed(() => props.item.readAt === null)
const archived = computed(() => props.item.archivedAt !== null)
const snoozed = computed(() => isSnoozed(props.item, props.now))
const allows = (action: InboxAction): boolean => props.allowedActions.includes(action)

// A name that nothing resolves is left to the application's Vuetify icon set, such as `mdi-rocket`
const ownIcon = computed<IconValue | undefined>(() => (props.item.icon ? (icon(props.item.icon, 'media') ?? props.item.icon) : undefined))
const absoluteTime = computed(() => new Date(props.item.createdAt).toLocaleString(props.locale, { dateStyle: 'medium', timeStyle: 'short' }))
const actors = computed(() => actorsText(t, props.item))
const stacked = computed(() => props.item.actors.slice(0, 3))

// An item built by the application was not parsed by the lists, so its links are checked here as well
const url = computed(() => safeHref(props.item.url))

const toggleRead = (): Promise<void> => (unread.value ? inboxStore.markAsRead(props.item) : inboxStore.markAsUnread(props.item))
const toggleArchived = (): Promise<void> => (archived.value ? inboxStore.unarchive(props.item) : inboxStore.archive(props.item))
const toggleMuted = (): Promise<void> => (props.item.muted ? inboxStore.unmute(props.item) : inboxStore.mute(props.item))

// A control's tooltip shows its action, and its accessible name adds the notification's title
const controlName = (name: LabelName): string => t('itemControl', { action: t(name), title: props.item.title })

// The snooze times count from when their menu opened
const choosing = shallowRef(false)
const options = shallowRef<SnoozeOption[]>([])
const optionList = ref<InstanceType<typeof VList>>()

function onChoosing(open: boolean): void {
  if (open) {
    const now = new Date()
    options.value = props.snooze ? props.snooze(now) : snoozeOptions(props.labels, now)
  }
  choosing.value = open
}

// Into the menu once it shows, so the arrow keys choose a time, also when the H key opened it from the notification
function focusFirstOption(): void {
  (optionList.value?.$el as HTMLElement | undefined)?.querySelector<HTMLElement>('[data-inbox-snooze-option]')?.focus()
}

// The menu leaves with its button, such as when the notification is archived, and must not come back open
watch(() => allows('snooze') && !archived.value && !snoozed.value, (shows) => {
  if (!shows) choosing.value = false
})

// Closed here and not by the menu, which would close the menu around the notification as well, such as the panel
function snoozeUntil(until: Date): void {
  choosing.value = false
  void inboxStore.snooze(props.item, until)
}

const muted = { opacity: 'var(--v-medium-emphasis-opacity)' }
const line = { display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8125rem', marginTop: '4px', ...muted }
</script>

<template>
  <div
    :data-read="String(!unread)"
    :data-archived="String(archived)"
    :data-selected="onSelectedChange ? String(selected) : undefined"
    style="display: flex; align-items: flex-start; gap: 12px; width: 100%"
  >
    <VCheckboxBtn
      v-if="onSelectedChange"
      :model-value="selected"
      :aria-label="t('select', { title: item.title })"
      density="compact"
      aria-keyshortcuts="X"
      data-inbox-select
      style="flex: none; margin-inline-start: -4px"
      @update:model-value="onSelectedChange(Boolean($event))"
    />

    <VBadge :model-value="unread" dot color="primary" location="top start" aria-hidden="true" style="flex: none">
      <VAvatar size="36" color="surface-variant" variant="tonal" aria-hidden="true">
        <VImg v-if="safeHref(item.actor?.avatar)" :src="safeHref(item.actor?.avatar)" alt="" />
        <VIcon v-else-if="ownIcon" :icon="ownIcon" size="20" />
        <span v-else-if="item.actor?.name" style="font-size: 0.8125rem; font-weight: 500">{{ initials(item.actor.name) }}</span>
        <VIcon v-else :icon="icon(item.announcement ? 'announcement' : 'notification', 'media')" size="20" />
      </VAvatar>
    </VBadge>

    <div style="flex: 1; min-width: 0">
      <div :style="{ fontSize: '0.875rem', lineHeight: 1.4, fontWeight: unread ? 600 : 400, overflowWrap: 'anywhere' }">
        <span v-if="unread" :style="srOnly">{{ t('unreadState') }}: </span>
        <span v-if="item.announcement" :style="srOnly">{{ t('announcement') }}: </span>
        <a
          v-if="url"
          :href="url"
          data-inbox-link
          style="color: inherit; text-decoration: none"
          @click="inboxStore.open(item, $event)"
        >{{ item.title }}</a>
        <template v-else>{{ item.title }}</template>
      </div>

      <div v-if="item.body" data-inbox-body :style="{ fontSize: '0.8125rem', lineHeight: 1.4, marginTop: '2px', overflowWrap: 'anywhere', ...muted }">
        {{ item.body }}
      </div>

      <VImg v-if="safeHref(item.image)" :src="safeHref(item.image)" alt="" max-height="160" rounded style="margin-top: 8px" />

      <div v-if="actors" data-inbox-actors :style="line">
        <span aria-hidden="true" style="display: inline-flex">
          <VAvatar
            v-for="(actor, index) in stacked"
            :key="index"
            size="20"
            color="surface-variant"
            :style="{ zIndex: stacked.length - index, marginInlineStart: index > 0 ? '-6px' : 0, fontSize: '0.625rem' }"
          >
            <VImg v-if="safeHref(actor.avatar)" :src="safeHref(actor.avatar)" alt="" />
            <template v-else-if="actor.name">{{ initials(actor.name) }}</template>
          </VAvatar>
        </span>
        {{ actors }}
      </div>

      <div v-if="item.muted" data-inbox-muted :style="line">
        <VIcon :icon="icon('mute', 'muted')" size="14" />
        {{ t('muted') }}
      </div>

      <div v-if="item.result !== null" data-inbox-result :style="{ ...line, opacity: 1 }">
        <VIcon :icon="icon('result', 'result')" size="16" color="success" />
        {{ item.result }}
      </div>
      <div v-else-if="item.actions.length > 0" style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px">
        <VBtn
          v-for="(action, index) in item.actions"
          :key="index"
          :href="actionHref(action)"
          :target="action.newTab ? '_blank' : undefined"
          :rel="action.newTab ? 'noopener noreferrer' : undefined"
          :loading="pendingAction === index"
          :readonly="pendingAction !== undefined"
          :aria-disabled="pendingAction !== undefined || undefined"
          :variant="index === 0 ? 'tonal' : 'text'"
          size="small"
          :data-inbox-action="index"
          @click="inboxStore.runAction(item, index, $event)"
        >
          {{ action.label }}
        </VBtn>
      </div>

      <div style="display: flex; align-items: center; gap: 2px; margin-top: 2px; min-height: 28px">
        <span v-if="snoozed && item.snoozedUntil" data-inbox-snoozed-until data-allow-mismatch :style="{ ...line, marginTop: 0, flex: 1 }">
          <VIcon :icon="icon('snooze', 'snoozed-until')" size="14" />
          {{ t('snoozedUntil', { time: snoozeTime(item.snoozedUntil, now, locale) }) }}
        </span>
        <time v-else :datetime="item.createdAt" :title="absoluteTime" data-allow-mismatch :style="{ ...line, marginTop: 0, flex: 1 }">
          {{ relativeTime(item.createdAt, now, locale) }}
        </time>

        <VBtn
          icon
          :aria-label="controlName(unread ? 'markAsRead' : 'markAsUnread')"
          aria-keyshortcuts="U"
          variant="text"
          size="x-small"
          data-inbox-toggle-read
          @click="toggleRead"
        >
          <VIcon :icon="icon(unread ? 'read' : 'unread', 'toggle-read')" size="18" />
          <VTooltip activator="parent" location="top" :text="`${t(unread ? 'markAsRead' : 'markAsUnread')} (U)`" />
        </VBtn>

        <template v-if="allows('snooze') && !archived">
          <VBtn
            v-if="snoozed"
            :aria-label="controlName('unsnooze')"
            aria-keyshortcuts="H"
            icon
            variant="text"
            size="x-small"
            data-inbox-snooze
            @click="inboxStore.unsnooze(item)"
          >
            <VIcon :icon="icon('unsnooze', 'snooze')" size="18" />
            <VTooltip activator="parent" location="top" :text="`${t('unsnooze')} (H)`" />
          </VBtn>
          <VMenu
            v-else
            :model-value="choosing"
            :close-on-content-click="false"
            location="bottom end"
            @update:model-value="onChoosing"
            @after-enter="focusFirstOption"
          >
            <template #activator="{ props: activator }">
              <VBtn
                v-bind="activator"
                :aria-label="controlName('snooze')"
                aria-keyshortcuts="H"
                icon
                variant="text"
                size="x-small"
                data-inbox-snooze
              >
                <VIcon :icon="icon('snooze', 'snooze')" size="18" />
                <VTooltip activator="parent" location="top" :text="`${t('snooze')} (H)`" />
              </VBtn>
            </template>
            <VList ref="optionList" density="compact" :aria-label="t('snoozeUntil')" data-inbox-snooze-options>
              <VListItem
                v-for="option in options"
                :key="option.label"
                :title="option.label"
                data-inbox-snooze-option
                @click="snoozeUntil(option.until)"
              >
                <template #append>
                  <span :style="{ fontSize: '0.8125rem', marginInlineStart: '16px', ...muted }">{{ snoozeTime(option.until, now, locale) }}</span>
                </template>
              </VListItem>
            </VList>
          </VMenu>
        </template>

        <VBtn
          v-if="item.group !== null && allows('mute')"
          :aria-label="controlName(item.muted ? 'unmute' : 'mute')"
          icon
          variant="text"
          size="x-small"
          data-inbox-mute
          @click="toggleMuted"
        >
          <VIcon :icon="icon(item.muted ? 'unmute' : 'mute', 'mute')" size="18" />
          <VTooltip activator="parent" location="top" :text="t(item.muted ? 'unmute' : 'mute')" />
        </VBtn>

        <VBtn
          v-if="allows('archive')"
          :aria-label="controlName(archived ? 'unarchive' : 'archive')"
          aria-keyshortcuts="E"
          icon
          variant="text"
          size="x-small"
          data-inbox-toggle-archive
          @click="toggleArchived"
        >
          <VIcon :icon="icon(archived ? 'unarchive' : 'archive', 'archive')" size="18" />
          <VTooltip activator="parent" location="top" :text="`${t(archived ? 'unarchive' : 'archive')} (E)`" />
        </VBtn>

        <VBtn
          v-if="allows('delete')"
          :aria-label="controlName('delete')"
          icon
          variant="text"
          size="x-small"
          data-inbox-delete
          @click="inboxStore.delete(item)"
        >
          <VIcon :icon="icon('delete', 'delete')" size="18" />
          <VTooltip activator="parent" location="top" :text="t('delete')" />
        </VBtn>
      </div>
    </div>
  </div>
</template>
