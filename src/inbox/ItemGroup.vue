<script setup lang="ts">
// A notification, and the other notifications of its group behind a toggle
import type { InboxGroup, InboxItem } from '@inertiaui/notifications-vue'
import { shallowRef, useId, watch } from 'vue'
import { useDisplay } from 'vuetify'
import { VBtn } from 'vuetify/components'
import NotificationItem, { type NotificationItemProps } from '../components/NotificationItem.vue'
import type { InboxList } from './useInboxList'

const props = defineProps<{ list: InboxList, group: InboxGroup }>()

defineSlots<{
  item?(props: NotificationItemProps): unknown
}>()

const isSelected = (item: InboxItem): boolean => props.list.state.selectable && props.list.selectedIds.includes(item.id)

// One function per notification: a new one with each render would render every notification of the list again
const selectionHandlers = new Map<string, (selected: boolean) => void>()

function selectionHandler(id: string): (selected: boolean) => void {
  let handler = selectionHandlers.get(id)
  if (!handler) {
    handler = (selected) => {
      const others = props.list.selectedIds.filter(other => other !== id)
      props.list.select(selected ? [...others, id] : others)
    }
    selectionHandlers.set(id, handler)
  }

  return handler
}

// The props of the built-in item, which a custom item receives too, so it may fall back to the built-in one
const itemProps = (item: InboxItem): NotificationItemProps => {
  const { props: options, state, now } = props.list

  return {
    item,
    now,
    labels: options.labels,
    icons: options.icons,
    iconResolver: options.iconResolver,
    locale: options.locale,
    pendingAction: Object.hasOwn(state.pendingActions, item.id) ? state.pendingActions[item.id] : undefined,
    snooze: options.snooze,
    allowedActions: state.allowedActions,
    selected: isSelected(item),
    onSelectedChange: state.selectable ? selectionHandler(item.id) : undefined,
  }
}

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
    background: isSelected(item) ? 'rgba(var(--v-theme-primary), var(--v-selected-opacity))' : undefined,
  },
})

const { xs } = useDisplay()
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
      <!-- In line with the text of the notification: past its checkbox and avatar, less the button's own padding -->
      <div :style="{ paddingInlineStart: list.state.selectable && !xs ? '72px' : '36px' }">
        <VBtn
          variant="text"
          size="small"
          :aria-expanded="expanded ? 'true' : 'false'"
          :aria-controls="expanded ? id : undefined"
          :append-icon="expanded ? '$collapse' : '$expand'"
          data-inbox-group-toggle
          @click="expanded = !expanded"
        >
          {{ expanded ? list.t('showLess') : list.t('showMore', { count: group.others.length }) }}
        </VBtn>
      </div>
      <div v-if="expanded" :id="id" role="list" :style="{ paddingInlineStart: list.state.selectable && !xs ? '36px' : '48px' }">
        <div v-for="item in group.others" :key="item.id" v-bind="attrs(item, true)">
          <slot name="item" v-bind="itemProps(item)">
            <NotificationItem v-bind="itemProps(item)" />
          </slot>
        </div>
      </div>
    </template>
  </div>
</template>
