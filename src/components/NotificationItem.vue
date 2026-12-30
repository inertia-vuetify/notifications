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
import { inboxStore, isSnoozed, relativeTime } from '@inertiaui/notifications-vue'
import { computed } from 'vue'
import { useDisplay } from 'vuetify'
import { VAvatar, VBadge, VBtn, VCheckboxBtn, VIcon, VImg } from 'vuetify/components'
import { iconFor, type IconValue } from '../icons'
import { actorsText, initials, snoozeTime, type LabelName } from '../inbox/helpers'
import SnoozeMenu from '../inbox/SnoozeMenu.vue'
import IconButton from '../support/IconButton.vue'
import { actionHref, safeHref, srOnly, translator } from '../support/text'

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

const t = translator<LabelName>('inbox', () => props.labels)
const { xs } = useDisplay()

// Larger on a phone, for fingers
const controlSize = computed(() => (xs.value ? 36 : 'x-small'))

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
    <!-- On a phone the checkbox is below the avatar, so the text gets the width -->
    <div :style="{ display: 'flex', flexDirection: xs ? 'column-reverse' : 'row', alignItems: xs ? 'center' : 'flex-start', gap: xs ? '4px' : '12px', flex: 'none' }">
      <VCheckboxBtn
        v-if="onSelectedChange"
        :model-value="selected"
        :aria-label="t('select', { title: item.title })"
        density="compact"
        aria-keyshortcuts="X"
        data-inbox-select
        color="primary"
        :style="{ flex: 'none', marginInlineStart: xs ? undefined : '-4px' }"
        @update:model-value="onSelectedChange(Boolean($event))"
      />

      <VBadge :model-value="unread" dot bordered color="primary" location="top start" offset-x="2" offset-y="2" aria-hidden="true" style="flex: none">
        <VAvatar size="36" color="surface-variant" variant="tonal" aria-hidden="true">
          <VImg v-if="safeHref(item.actor?.avatar)" :src="safeHref(item.actor?.avatar)" alt="" />
          <VIcon v-else-if="ownIcon" :icon="ownIcon" size="20" />
          <span v-else-if="item.actor?.name" style="font-size: 0.8125rem; font-weight: 500">{{ initials(item.actor.name) }}</span>
          <VIcon v-else :icon="icon(item.announcement ? 'announcement' : 'notification', 'media')" size="20" />
        </VAvatar>
      </VBadge>
    </div>

    <!-- Where there is room, the time and the controls are beside the text. In less, such as in the panel, they wrap below it. -->
    <div style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 6px 24px; flex: 1; min-width: 0">
      <div style="flex: 1000 1 400px; min-width: 0">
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
              size="24"
              color="surface-variant"
              :style="{ marginInlineStart: index > 0 ? '-4px' : 0, fontSize: '0.5625rem', letterSpacing: 0, border: '1px solid rgb(var(--v-theme-surface))' }"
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
      </div>

      <div style="display: flex; flex: 1 0 auto; flex-wrap: wrap; align-items: center; min-width: min(100%, 248px); max-width: 100%; min-height: 28px; margin-top: -4px">
        <span v-if="snoozed && item.snoozedUntil" data-inbox-snoozed-until data-allow-mismatch :style="{ ...line, marginTop: 0, flex: 1, whiteSpace: 'nowrap' }">
          <VIcon :icon="icon('snooze', 'snoozed-until')" size="14" />
          {{ t('snoozedUntil', { time: snoozeTime(item.snoozedUntil, now, locale) }) }}
        </span>
        <time v-else :datetime="item.createdAt" :title="absoluteTime" data-allow-mismatch :style="{ ...line, marginTop: 0, flex: 1, whiteSpace: 'nowrap' }">
          {{ relativeTime(item.createdAt, now, locale) }}
        </time>

        <!-- The icons, not the space around them, end where the text ends -->
        <div :style="{ display: 'flex', marginInline: `auto ${xs ? -9 : -7}px` }">
          <IconButton
            :icon="icon(unread ? 'read' : 'unread', 'toggle-read')"
            :label="controlName(unread ? 'markAsRead' : 'markAsUnread')"
            :tooltip="t(unread ? 'markAsRead' : 'markAsUnread')"
            shortcut="U"
            :size="controlSize"
            :icon-size="18"
            quiet
            data-inbox-toggle-read
            @click="toggleRead"
          />

          <template v-if="allows('snooze') && !archived">
            <IconButton
              v-if="snoozed"
              :icon="icon('unsnooze', 'snooze')"
              :label="controlName('unsnooze')"
              :tooltip="t('unsnooze')"
              shortcut="H"
              :size="controlSize"
              :icon-size="18"
              quiet
              data-inbox-snooze
              @click="inboxStore.unsnooze(item)"
            />
            <SnoozeMenu
              v-else
              :labels="labels"
              :locale="locale"
              :snooze="snooze"
              location="bottom end"
              :data-attributes="{ list: 'data-inbox-snooze-options', option: 'data-inbox-snooze-option' }"
              @choose="inboxStore.snooze(item, $event)"
            >
              <template #activator="{ props: activator }">
                <IconButton
                  v-bind="activator"
                  :icon="icon('snooze', 'snooze')"
                  :label="controlName('snooze')"
                  :tooltip="t('snooze')"
                  shortcut="H"
                  :size="controlSize"
                  :icon-size="18"
                  quiet
                  data-inbox-snooze
                />
              </template>
            </SnoozeMenu>
          </template>

          <IconButton
            v-if="item.group !== null && allows('mute')"
            :icon="icon(item.muted ? 'unmute' : 'mute', 'mute')"
            :label="controlName(item.muted ? 'unmute' : 'mute')"
            :tooltip="t(item.muted ? 'unmute' : 'mute')"
            :size="controlSize"
            :icon-size="18"
            quiet
            data-inbox-mute
            @click="toggleMuted"
          />

          <IconButton
            v-if="allows('archive')"
            :icon="icon(archived ? 'unarchive' : 'archive', 'archive')"
            :label="controlName(archived ? 'unarchive' : 'archive')"
            :tooltip="t(archived ? 'unarchive' : 'archive')"
            shortcut="E"
            :size="controlSize"
            :icon-size="18"
            quiet
            data-inbox-toggle-archive
            @click="toggleArchived"
          />

          <IconButton
            v-if="allows('delete')"
            :icon="icon('delete', 'delete')"
            :label="controlName('delete')"
            :tooltip="t('delete')"
            :size="controlSize"
            :icon-size="18"
            quiet
            data-inbox-delete
            @click="inboxStore.delete(item)"
          />
        </div>
      </div>
    </div>
  </div>
</template>
