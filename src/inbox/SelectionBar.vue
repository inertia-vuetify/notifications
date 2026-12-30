<script setup lang="ts">
/*
 * The bar below a list while notifications are selected: the select-all checkbox, the number of selected
 * notifications, and the actions for them.
 */
import { inboxStore, type InboxBatchAction } from '@inertiaui/notifications-vue'
import { computed } from 'vue'
import { VCheckboxBtn, VDivider } from 'vuetify/components'
import IconButton from '../support/IconButton.vue'
import { selectionActions } from './helpers'
import SnoozeMenu from './SnoozeMenu.vue'
import type { InboxList } from './useInboxList'

const props = defineProps<{ list: InboxList }>()

const { t, icon } = props.list
const allSelected = computed(() => props.list.selectedItems.length === props.list.items.length)
const actions = computed(() => selectionActions(props.list.filter, props.list.state.allowedActions))

function run(action: InboxBatchAction, until?: Date): void {
  const items = props.list.selectedItems
  props.list.select([])
  void inboxStore.batch(action, items, until)
}
</script>

<template>
  <template v-if="list.selectedItems.length > 0">
    <VDivider />
    <div role="group" :aria-label="t('selection')" data-inbox-selection style="display: flex; align-items: center; padding: 4px 12px; background: rgba(var(--v-theme-primary), var(--v-selected-opacity))">
      <VCheckboxBtn
        :model-value="allSelected"
        :indeterminate="!allSelected"
        :aria-label="t('selectAll')"
        density="compact"
        color="primary"
        data-inbox-select-all
        style="flex: none"
        @update:model-value="list.select(allSelected ? [] : list.items.map(item => item.id))"
      />
      <span aria-live="polite" style="flex: 1; margin-inline-start: 4px; font-size: 0.875rem; font-weight: 500; white-space: nowrap">{{ t('selected', { count: list.selectedItems.length }) }}</span>

      <template v-for="entry in actions" :key="entry.action">
        <SnoozeMenu
          v-if="entry.action === 'snooze'"
          :labels="list.props.labels"
          :locale="list.props.locale"
          :snooze="list.props.snooze"
          location="top end"
          :data-attributes="{ list: 'data-inbox-batch-snooze-options', option: 'data-inbox-batch-snooze-option' }"
          @choose="run('snooze', $event)"
        >
          <template #activator="{ props: activator }">
            <IconButton v-bind="activator" :icon="icon(entry.icon, 'selection', { action: entry.action })" :label="t(entry.label)" size="small" :icon-size="20" :data-inbox-batch="entry.action" />
          </template>
        </SnoozeMenu>
        <IconButton v-else :icon="icon(entry.icon, 'selection', { action: entry.action })" :label="t(entry.label)" size="small" :icon-size="20" :data-inbox-batch="entry.action" @click="run(entry.action)" />
      </template>

      <IconButton :icon="icon('dismiss', 'clear-selection')" :label="t('clearSelection')" size="small" :icon-size="20" data-inbox-clear-selection @click="list.select([])" />
    </div>
  </template>
</template>
