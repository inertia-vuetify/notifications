<script setup lang="ts">
/*
 * The bar below a list while notifications are selected: the select-all checkbox, the number of selected
 * notifications, and the actions for them.
 */
import {
  inboxStore,
  snoozeOptions,
  type IconResolverFn,
  type InboxAction,
  type InboxBatchAction,
  type InboxFilter,
  type InboxItem,
  type InboxLabels,
  type SnoozeOption,
} from '@inertiaui/notifications-vue'
import { computed, shallowRef, watch } from 'vue'
import { VBtn, VCheckboxBtn, VDivider, VIcon, VList, VListItem, VMenu, VTooltip } from 'vuetify/components'
import { iconFor, type NotificationIcons } from '../icons'
import { selectionActions, snoozeTime, type LabelName } from './helpers'
import { translator } from '../support/text'

const props = defineProps<{
  /** The component that shows the bar, which the icon resolver receives */
  component: 'NotificationCenter' | 'NotificationList'
  /** The notifications that the list shows, which the select-all checkbox selects */
  items: readonly InboxItem[]
  filter: InboxFilter
  allowedActions: readonly InboxAction[]
  now: number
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

// The snooze times count from when their menu opened
const choosing = shallowRef(false)
const choices = shallowRef<SnoozeOption[]>([])

function onChoosing(open: boolean): void {
  if (open) {
    const now = new Date()
    choices.value = props.snooze ? props.snooze(now) : snoozeOptions(props.labels, now)
  }
  choosing.value = open
}

// The bar leaves when the selection empties, and its menu must not come back open with the next selection
watch(() => selectedItems.value.length === 0, (none) => {
  if (none) choosing.value = false
})

// Closed here and not by the menu, which would close the menu around the list as well, such as the panel
function snoozeUntil(until: Date): void {
  choosing.value = false
  run('snooze', until)
}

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
        <VMenu
          v-if="entry.action === 'snooze'"
          :model-value="choosing"
          :close-on-content-click="false"
          location="top end"
          @update:model-value="onChoosing"
        >
          <template #activator="{ props: activator }">
            <VBtn v-bind="activator" :aria-label="t(entry.label)" icon variant="text" size="small" :data-inbox-batch="entry.action">
              <VIcon :icon="icon(entry.icon, entry.action)" size="20" />
              <VTooltip activator="parent" location="top" :text="t(entry.label)" />
            </VBtn>
          </template>
          <VList density="compact" :aria-label="t('snoozeUntil')" data-inbox-batch-snooze-options>
            <VListItem
              v-for="option in choices"
              :key="option.label"
              :title="option.label"
              data-inbox-batch-snooze-option
              @click="snoozeUntil(option.until)"
            >
              <template #append>
                <span style="font-size: 0.8125rem; margin-inline-start: 16px; opacity: var(--v-medium-emphasis-opacity)">
                  {{ snoozeTime(option.until, now, locale) }}
                </span>
              </template>
            </VListItem>
          </VList>
        </VMenu>
        <VBtn v-else :aria-label="t(entry.label)" icon variant="text" size="small" :data-inbox-batch="entry.action" @click="run(entry.action)">
          <VIcon :icon="icon(entry.icon, entry.action)" size="20" />
          <VTooltip activator="parent" location="top" :text="t(entry.label)" />
        </VBtn>
      </template>

      <VBtn :aria-label="t('clearSelection')" icon variant="text" size="small" data-inbox-clear-selection @click="selected = []">
        <VIcon :icon="icon('dismiss')" size="20" />
        <VTooltip activator="parent" location="top" :text="t('clearSelection')" />
      </VBtn>
    </div>
  </template>
</template>
