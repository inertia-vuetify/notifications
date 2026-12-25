<script setup lang="ts">
// A notification, and the other notifications of its group behind a toggle
import type { IconResolverFn, InboxAction, InboxGroup, InboxItem, InboxLabels, SnoozeOption } from '@inertiaui/notifications-vue'
import { shallowRef, useId, watch } from 'vue'
import { VBtn } from 'vuetify/components'
import NotificationItem, { type NotificationItemProps } from '../components/NotificationItem.vue'
import type { NotificationIcons } from '../icons'
import { translator } from '../support/text'
import type { LabelName } from './helpers'

const props = defineProps<{
  group: InboxGroup
  now: number
  labels: Partial<InboxLabels>
  icons: NotificationIcons
  iconResolver?: IconResolverFn | null
  locale?: string
  pendingActions: Readonly<Record<string, number>>
  snooze?: (now: Date) => SnoozeOption[]
  allowedActions: readonly InboxAction[]
  /** The IDs of the selected notifications, with `select`; without them, the items have no checkbox */
  selected?: readonly string[]
  select?: (id: string, selected: boolean) => void
}>()

defineSlots<{
  item?(props: NotificationItemProps): unknown
}>()

// The props of the built-in item, which a custom item receives too, so it may fall back to the built-in one
const itemProps = (item: InboxItem): NotificationItemProps => ({
  item,
  now: props.now,
  labels: props.labels,
  icons: props.icons,
  iconResolver: props.iconResolver,
  locale: props.locale,
  pendingAction: Object.hasOwn(props.pendingActions, item.id) ? props.pendingActions[item.id] : undefined,
  snooze: props.snooze,
  allowedActions: props.allowedActions,
  selected: props.selected?.includes(item.id) ?? false,
  onSelectedChange: props.select ? (selected: boolean) => props.select!(item.id, selected) : undefined,
})

const attrs = (item: InboxItem, nested = false) => ({
  'role': 'listitem',
  'tabindex': -1,
  'data-inbox-item': '',
  'data-inbox-id': item.id,
  'data-read': String(item.readAt !== null),
  'data-seen': String(item.seenAt !== null),
  'data-archived': String(item.archivedAt !== null),
  'data-announcement': item.announcement ? 'true' : undefined,
  'style': {
    padding: nested ? '12px 0 0' : '12px 16px',
    marginTop: nested ? '8px' : undefined,
    [nested ? 'borderTop' : 'borderBottom']: 'thin solid rgba(var(--v-border-color), var(--v-border-opacity))',
    outlineOffset: '-2px',
    background: props.selected?.includes(item.id) ? 'rgba(var(--v-theme-primary), var(--v-selected-opacity))' : undefined,
  },
})

const t = translator<LabelName>('inbox', () => props.labels)

const expanded = shallowRef(false)
const id = useId()

// A thread whose other notifications all left starts collapsed when the next one arrives
watch(() => props.group.others.length === 0, (alone) => {
  if (alone) expanded.value = false
})
</script>

<template>
  <!-- Keyed, so a newer notification of the thread renders anew and does not take over the open menu of the last one -->
  <div :key="group.item.id" v-bind="attrs(group.item)">
    <slot name="item" v-bind="itemProps(group.item)">
      <NotificationItem v-bind="itemProps(group.item)" />
    </slot>
    <template v-if="group.others.length > 0">
      <div style="padding-inline-start: 48px">
        <VBtn
          variant="text"
          size="small"
          :aria-expanded="expanded ? 'true' : 'false'"
          :aria-controls="expanded ? id : undefined"
          data-inbox-group-toggle
          @click="expanded = !expanded"
        >
          {{ expanded ? t('showLess') : t('showMore', { count: group.others.length }) }}
        </VBtn>
      </div>
      <div v-if="expanded" :id="id" role="list" style="padding-inline-start: 24px">
        <div v-for="item in group.others" :key="item.id" v-bind="attrs(item, true)">
          <slot name="item" v-bind="itemProps(item)">
            <NotificationItem v-bind="itemProps(item)" />
          </slot>
        </div>
      </div>
    </template>
  </div>
</template>
