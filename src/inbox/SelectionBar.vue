<script setup lang="ts">
/*
 * The bar below a list while notifications are selected: the select-all checkbox, the number of selected
 * notifications, and the actions for them.
 */
import {
  inboxStore,
  type IconResolverFn,
  type InboxAction,
  type InboxBatchAction,
  type InboxFilter,
  type InboxItem,
  type InboxLabels,
  type SnoozeOption,
} from '@inertiaui/notifications-vue'
import { computed } from 'vue'
import { VCheckboxBtn, VDivider } from 'vuetify/components'
import { iconFor, type NotificationIcons } from '../icons'
import { selectionActions, type LabelName } from './helpers'
import SnoozeMenu from './SnoozeMenu.vue'
import IconButton from '../support/IconButton.vue'
import { translator } from '../support/text'

const props = defineProps<{
  /** The component that shows the bar, which the icon resolver receives */
  component: 'NotificationCenter' | 'NotificationList'
  /** The notifications that the list shows, which the select-all checkbox selects */
  items: readonly InboxItem[]
  filter: InboxFilter
  allowedActions: readonly InboxAction[]
  labels: Partial<InboxLabels>
  icons: NotificationIcons
  iconResolver?: IconResolverFn | null
  locale?: string
  snooze?: (now: Date) => SnoozeOption[]
}>()

/** The IDs of the selected notifications */
const selected = defineModel<readonly string[]>('selected', { required: true })

const t = translator<LabelName>('inbox', () => props.labels)
const selectedItems = computed(() => props.items.filter(item => selected.value.includes(item.id)))
const allSelected = computed(() => selectedItems.value.length === props.items.length)
const actions = computed(() => selectionActions(props.filter, props.allowedActions))
const icon = (name: string, action?: string) =>
  iconFor(name, { component: props.component, part: action ? 'selection' : 'clear-selection', action }, props.icons, props.iconResolver)

function run(action: InboxBatchAction, until?: Date): void {
  const items = selectedItems.value
  selected.value = []
  void inboxStore.batch(action, items, until)
}
</script>

<template>
  <template v-if="selectedItems.length > 0">
    <VDivider />
    <div role="group" :aria-label="t('selection')" data-inbox-selection style="display: flex; align-items: center; gap: 4px; padding: 4px 12px">
      <VCheckboxBtn
        :model-value="allSelected"
        :indeterminate="!allSelected"
        :aria-label="t('selectAll')"
        density="compact"
        data-inbox-select-all
        style="flex: none"
        @update:model-value="selected = allSelected ? [] : items.map(item => item.id)"
      />
      <span aria-live="polite" style="flex: 1; font-size: 0.875rem">{{ t('selected', { count: selectedItems.length }) }}</span>

      <template v-for="entry in actions" :key="entry.action">
        <SnoozeMenu
          v-if="entry.action === 'snooze'"
          :labels="labels"
          :locale="locale"
          :snooze="snooze"
          location="top end"
          :data-attributes="{ list: 'data-inbox-batch-snooze-options', option: 'data-inbox-batch-snooze-option' }"
          @choose="run('snooze', $event)"
        >
          <template #activator="{ props: activator }">
            <IconButton v-bind="activator" :icon="icon(entry.icon, entry.action)" :label="t(entry.label)" size="small" :icon-size="20" :data-inbox-batch="entry.action" />
          </template>
        </SnoozeMenu>
        <IconButton v-else :icon="icon(entry.icon, entry.action)" :label="t(entry.label)" size="small" :icon-size="20" :data-inbox-batch="entry.action" @click="run(entry.action)" />
      </template>

      <IconButton :icon="icon('dismiss')" :label="t('clearSelection')" size="small" :icon-size="20" data-inbox-clear-selection @click="selected = []" />
    </div>
  </template>
</template>
