<script setup lang="ts">
// The snooze times of a notification or of the selection, in a menu that the button in the `activator` slot opens
import { snoozeOptions, type InboxLabels, type SnoozeOption } from '@inertiaui/notifications-vue'
import { nextTick, ref, shallowRef } from 'vue'
import { VList, VListItem, VMenu } from 'vuetify/components'
import { translator } from '../support/text'
import { snoozeTime, type LabelName } from './helpers'

const props = defineProps<{
  labels: Partial<InboxLabels>
  locale?: string
  /** The snooze times to offer, from the current time, in place of the built-in ones */
  snooze?: (now: Date) => SnoozeOption[]
  location: 'bottom end' | 'top end'
  /** The data attributes of the list and of each time, which upstream names differently for the selection */
  dataAttributes: { list: 'data-inbox-snooze-options', option: 'data-inbox-snooze-option' } | { list: 'data-inbox-batch-snooze-options', option: 'data-inbox-batch-snooze-option' }
}>()

const emit = defineEmits<{ choose: [until: Date] }>()

defineSlots<{
  activator(props: { props: Record<string, unknown> }): unknown
}>()

const t = translator<LabelName>('inbox', () => props.labels)
const menu = ref<InstanceType<typeof VMenu>>()
const list = ref<InstanceType<typeof VList>>()
const open = shallowRef(false)

// The times count from when the menu opened
const openedAt = shallowRef(new Date())
const options = shallowRef<SnoozeOption[]>([])

function onOpenChange(isOpen: boolean): void {
  if (isOpen) {
    openedAt.value = new Date()
    options.value = props.snooze ? props.snooze(openedAt.value) : snoozeOptions(props.labels, openedAt.value)
  }
  open.value = isOpen
}

// Into the menu once it shows, so the arrow keys choose a time, also when the H key opened it from the notification
function focusFirstOption(): void {
  (list.value?.$el as HTMLElement | undefined)?.querySelector<HTMLElement>(`[${props.dataAttributes.option}]`)?.focus()
}

// Closed here and not by the menu, which would close the menu around it as well: the panel
async function choose(until: Date): Promise<void> {
  open.value = false
  // An open menu pulls focus back. With focus on its button, `keepFocus` moves it on when the notification leaves.
  await nextTick()
  menu.value?.activatorEl?.focus()
  emit('choose', until)
}
</script>

<template>
  <VMenu
    ref="menu"
    :model-value="open"
    :close-on-content-click="false"
    :location="location"
    @update:model-value="onOpenChange"
    @after-enter="focusFirstOption"
  >
    <template #activator="{ props: activator }">
      <slot name="activator" :props="activator" />
    </template>
    <VList ref="list" density="compact" :aria-label="t('snoozeUntil')" v-bind="{ [dataAttributes.list]: '' }">
      <VListItem v-for="option in options" :key="option.label" :title="option.label" v-bind="{ [dataAttributes.option]: '' }" @click="choose(option.until)">
        <template #append>
          <span style="font-size: 0.8125rem; margin-inline-start: 16px; opacity: var(--v-medium-emphasis-opacity)">
            {{ snoozeTime(option.until, openedAt.getTime(), locale) }}
          </span>
        </template>
      </VListItem>
    </VList>
  </VMenu>
</template>
