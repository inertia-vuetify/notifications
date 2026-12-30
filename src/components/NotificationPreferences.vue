<script setup lang="ts">
import {
  usePreferences,
  usePush,
  type PreferenceCategory,
  type PreferenceChannel,
  type PreferenceFrequency,
  type PreferenceGroup,
  type PreferencesLabels,
  type PreferenceWeekday,
} from '@inertiaui/notifications-vue'
import { computed, h, ref, shallowRef, useId, watch, type FunctionalComponent } from 'vue'
import { VBtn, VChip, VDivider, VExpandTransition, VIcon, VList, VListItem, VSelect, VSheet, VSkeletonLoader, VSwitch, VTable, VTextField } from 'vuetify/components'
import { iconFor } from '../icons'
import { useNow, whileRendered } from '../inbox/behavior'
import {
  editHours,
  hoursDays,
  otherDevices as otherDevicesOf,
  pushDeviceView,
  type HoursEdit,
  type HoursEditing,
  type PreferenceLabelName,
} from '../preferences/helpers'
import IconButton from '../support/IconButton.vue'
import StateMessage from '../support/StateMessage.vue'
import { centered, message, srOnly, translator } from '../support/text'

const props = withDefaults(defineProps<{
  /** Text of the component, in place of the `preferences_` translations */
  labels?: Partial<PreferencesLabels>
  /** The locale of the weekday names and of when other devices were active; defaults to the browser's */
  locale?: string
  /** The Vuetify color of the switches and the main button */
  color?: string
}>(), { labels: () => ({}), locale: undefined, color: 'primary' })

defineSlots<{
  /** Replaces the label, badge, and description of each category */
  category?(props: { category: PreferenceCategory }): unknown
  /** Replaces the label and description of each group */
  group?(props: { group: PreferenceGroup }): unknown
  /** Replaces the label of each channel's column */
  channel?(props: { channel: PreferenceChannel }): unknown
  /** Replaces the text shown when there are no categories */
  empty?(): unknown
}>()

const {
  status,
  channels,
  categories,
  sections,
  notificationHours,
  frequencies,
  load,
  set,
  setChannel,
  setFrequency,
  setNotificationHours,
  receives,
  frequencyApplies,
  isDisabled,
} = usePreferences()
const push = usePush()

const t = translator<PreferenceLabelName>('preferences', () => props.labels)

const FREQUENCY_LABELS: Record<PreferenceFrequency, PreferenceLabelName> = {
  instant: 'frequencyInstant',
  hourly: 'frequencyHourly',
  daily: 'frequencyDaily',
  weekly: 'frequencyWeekly',
}

const hasGlobalSwitches = computed(() => channels.value.some(channel => channel.globalSwitch))
const hasFrequencies = computed(() => categories.value.some(category => category.frequency !== null))
const columns = computed(() => channels.value.length + (hasFrequencies.value ? 2 : 1))
const frequencyOptions = computed(() => frequencies.value.map(value => ({ value, title: t(FREQUENCY_LABELS[value]) })))

// The table needs this much room for its labels, a column per channel and the frequencies. In less, such as on a phone
// or beside a sidebar, each category shows its settings below each other, in place of a table that is cut off.
const root = ref<HTMLElement>()
const width = shallowRef(Infinity)
const narrow = computed(() => width.value < 220 + channels.value.length * 88 + (hasFrequencies.value ? 202 : 0))

whileRendered(root, (element) => {
  // An element that is hidden has no width
  const measure = (): void => void (width.value = element.offsetWidth || Infinity)
  measure()
  if (typeof ResizeObserver === 'undefined') return () => {}

  const observer = new ResizeObserver(measure)
  observer.observe(element)
  return () => observer.disconnect()
})

const shown = computed(() => status.value !== 'error' && categories.value.length > 0)

function toggle(category: PreferenceCategory, channel: PreferenceChannel): void {
  if (!isDisabled(category, channel)) void set(category.key, channel.key, !category.channels[channel.key])
}

// The controls of the table and of the stacked settings
const GlobalSwitch: FunctionalComponent<{ channel: PreferenceChannel }> = ({ channel }) => h(VSwitch, {
  'modelValue': channel.enabled,
  'aria-label': t('toggle', { category: t('global'), channel: channel.label }),
  'color': props.color,
  'density': 'compact',
  'hideDetails': true,
  'inset': true,
  'data-inbox-preference-channel': channel.key,
  'onUpdate:modelValue': () => setChannel(channel.key, !channel.enabled),
})

const CategorySwitch: FunctionalComponent<{ category: PreferenceCategory, channel: PreferenceChannel }> = ({ category, channel }) => h(VSwitch, {
  'modelValue': receives(category, channel),
  'disabled': isDisabled(category, channel),
  'aria-label': t('toggle', { category: category.label, channel: channel.label }),
  'color': props.color,
  'density': 'compact',
  'hideDetails': true,
  'inset': true,
  'data-inbox-preference': `${category.key}.${channel.key}`,
  'onUpdate:modelValue': () => toggle(category, channel),
})

const FrequencySelect: FunctionalComponent<{ category: PreferenceCategory }> = ({ category }) => h(VSelect, {
  'modelValue': category.frequency,
  'items': frequencyOptions.value,
  'disabled': !frequencyApplies(category, channels.value),
  'aria-label': t('frequencyLabel', { category: category.label }),
  'density': 'compact',
  'variant': 'outlined',
  'hideDetails': true,
  'data-inbox-preference-frequency': category.key,
  'onUpdate:modelValue': (frequency: PreferenceFrequency) => setFrequency(category.key, frequency),
})

// The device control shows while a channel sends web push, the application sends pushes, and the browser could receive them
const pushDevice = computed(() => (channels.value.some(channel => channel.push) ? pushDeviceView(push.deviceState.value, push.request.value) : null))

function togglePush(): void {
  const button = pushDevice.value?.button
  if (button && pushDevice.value?.state !== 'busy') void (button.action === 'subscribe' ? push.subscribe() : push.unsubscribe())
}

const now = useNow()
const otherDevices = computed(() => otherDevicesOf(push.devices.value, t, now.value, props.locale))
const devicesId = useId()

// The user's other devices show below the device control, which loads them each time it shows
watch(() => pushDevice.value !== null, (visible) => {
  if (visible) void push.loadDevices()
}, { immediate: true })

const editing = shallowRef<HoursEditing | null>(null)
const weekdays = computed(() => hoursDays(notificationHours.value, editing.value, props.locale))

// The day shows its ranges sorted again once the focus leaves it
function leaveDay(event: FocusEvent): void {
  if (!(event.currentTarget as Node).contains(event.relatedTarget as Node | null)) editing.value = null
}

function edit(change: HoursEdit): void {
  const next = editHours(notificationHours.value, editing.value, change)
  if (!next) return

  editing.value = next.editing

  const sent = next.ranges
  const settled = (): void => {
    // A save the server rejected is undone in the store, and the day must not keep showing what was rejected
    const saved = notificationHours.value?.days[change.day] ?? []
    const draft = editing.value
    if (draft?.day === change.day && draft.ranges.join() === sent.join() && [...saved].sort().join() !== [...sent].sort().join()) {
      editing.value = null
    }
  }
  void setNotificationHours({ days: { [change.day]: sent } }).then(settled, settled)
}

// A listener makes the field show `model-value` and nothing else. Without one it keeps a cleared value to itself.
const keepModel = (): void => {}

function changeTime(day: PreferenceWeekday, index: number, field: 'start' | 'end', event: Event, current: string): void {
  const input = event.target as HTMLInputElement
  if (input.value && input.value !== current) edit({ kind: 'time', day, index, field, time: input.value })
  // A range needs both times, so a cleared field shows its time again
  else input.value = current
}

// Settings below each other: a label, and a line per setting with its control at the end
const stackedLabel = { padding: '12px 16px 4px' }
const stackedRow = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', minHeight: '44px', padding: '0 16px', fontSize: '0.875rem' }

const AddHours: FunctionalComponent<{ day: (typeof weekdays.value)[number] }> = ({ day }) => h(IconButton, {
  'icon': '$plus',
  'size': 'small',
  'iconSize': 20,
  'disabled': !day.canAdd,
  'label': t('notificationHoursAddLabel', { day: day.name }),
  'tooltip': t('notificationHoursAdd'),
  'data-inbox-notification-hours-add': '',
  'onClick': () => edit({ kind: 'add', day: day.day }),
})

const icon = (name: string, part = name) => iconFor(name, { component: 'NotificationPreferences', part }, {})

// A heading over each group, and over the push and notification hours settings
const band = { padding: '12px 16px', background: 'rgba(var(--v-theme-on-surface), 0.04)' }
const bandRow = computed(() => ({ ...band, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 16px', fontSize: narrow.value ? undefined : '0.875rem' }) as const)

const hint = { display: 'block', fontSize: '0.8125rem', fontWeight: 400, opacity: 'var(--v-medium-emphasis-opacity)' }
</script>

<template>
  <div ref="root" data-inbox-preferences>
    <div v-if="status === 'error'" data-inbox-preferences-error :style="message">
      <StateMessage :icon="icon('error')" :text="t('error')" :retry="t('retry')" @retry="load" />
    </div>

    <div v-else-if="status !== 'ready' && categories.length === 0" role="status">
      <div v-for="row in 6" :key="row" aria-hidden="true" style="display: flex; align-items: center">
        <VSkeletonLoader type="list-item-two-line" style="flex: 1" />
        <VSkeletonLoader type="chip" width="112" style="flex: none" />
      </div>
      <span :style="srOnly">{{ t('loading') }}</span>
    </div>

    <div v-else-if="categories.length === 0" data-inbox-preferences-empty :style="$slots.empty ? centered : message">
      <slot name="empty">
        <StateMessage :icon="icon('empty')" :text="t('empty')" />
      </slot>
    </div>

    <div v-else-if="narrow" role="group" :aria-label="t('title')">
      <div v-if="hasGlobalSwitches" role="group" :aria-label="t('global')" data-inbox-preferences-global style="padding-bottom: 8px">
        <div :style="stackedLabel">
          <span style="font-weight: 500">{{ t('global') }}</span>
          <span :style="hint">{{ t('globalDescription') }}</span>
        </div>
        <template v-for="channel in channels" :key="channel.key">
          <div v-if="channel.globalSwitch" :style="stackedRow">
            <span><slot name="channel" :channel="channel">{{ channel.label }}</slot></span>
            <GlobalSwitch :channel="channel" style="flex: none" />
          </div>
        </template>
      </div>

      <div
        v-for="section in sections"
        :key="section.group?.key ?? ''"
        :role="section.group ? 'group' : undefined"
        :aria-label="section.group?.label"
        :data-inbox-preference-group="section.group?.key"
      >
        <div v-if="section.group" :style="band">
          <slot name="group" :group="section.group">
            <span style="font-weight: 600">{{ section.group.label }}</span>
            <span v-if="section.group.description" :style="hint">{{ section.group.description }}</span>
          </slot>
        </div>
        <template v-for="(category, index) in section.categories" :key="category.key">
          <VDivider v-if="index > 0 || !section.group" />
          <div role="group" :aria-label="category.label" :data-inbox-preference-category="category.key" style="padding-bottom: 8px">
            <div :style="stackedLabel">
              <slot name="category" :category="category">
                <span style="font-weight: 500">{{ category.label }}</span>
                <VChip v-if="category.locked" size="x-small" variant="tonal" style="margin-inline-start: 8px">{{ t('locked') }}</VChip>
                <span v-if="category.description" :style="hint">{{ category.description }}</span>
              </slot>
            </div>
            <template v-for="channel in channels" :key="channel.key">
              <div v-if="category.channels[channel.key] !== undefined" :style="stackedRow">
                <span><slot name="channel" :channel="channel">{{ channel.label }}</slot></span>
                <CategorySwitch :category="category" :channel="channel" style="flex: none" />
              </div>
            </template>
            <div v-if="category.frequency !== null" :style="stackedRow">
              <span>{{ t('frequency') }}</span>
              <FrequencySelect :category="category" style="flex: 0 1 180px" />
            </div>
          </div>
        </template>
      </div>
    </div>

    <VTable v-else>
      <caption :style="srOnly">{{ t('title') }}</caption>
      <thead>
        <tr>
          <th scope="col">{{ t('category') }}</th>
          <th v-for="channel in channels" :key="channel.key" scope="col" style="text-align: center">
            <slot name="channel" :channel="channel">{{ channel.label }}</slot>
          </th>
          <th v-if="hasFrequencies" scope="col">{{ t('frequency') }}</th>
        </tr>
      </thead>

      <tbody v-if="hasGlobalSwitches" data-inbox-preferences-global>
        <tr>
          <th scope="row" style="padding-block: 12px">
            <span style="font-weight: 500">{{ t('global') }}</span>
            <span :style="hint">{{ t('globalDescription') }}</span>
          </th>
          <td v-for="channel in channels" :key="channel.key">
            <GlobalSwitch v-if="channel.globalSwitch" :channel="channel" style="display: flex; justify-content: center" />
          </td>
          <td v-if="hasFrequencies" />
        </tr>
      </tbody>

      <tbody v-for="section in sections" :key="section.group?.key ?? ''" :data-inbox-preference-group="section.group?.key">
        <tr v-if="section.group">
          <th scope="rowgroup" :colspan="columns" style="padding-block: 12px; background: rgba(var(--v-theme-on-surface), 0.04)">
            <slot name="group" :group="section.group">
              <span style="font-weight: 600">{{ section.group.label }}</span>
              <span v-if="section.group.description" :style="hint">{{ section.group.description }}</span>
            </slot>
          </th>
        </tr>
        <tr v-for="category in section.categories" :key="category.key" :data-inbox-preference-category="category.key">
          <th scope="row" style="padding-block: 12px">
            <slot name="category" :category="category">
              <span style="font-weight: 500">{{ category.label }}</span>
              <VChip v-if="category.locked" size="x-small" variant="tonal" style="margin-inline-start: 8px">{{ t('locked') }}</VChip>
              <span v-if="category.description" :style="hint">{{ category.description }}</span>
            </slot>
          </th>
          <td v-for="channel in channels" :key="channel.key">
            <CategorySwitch v-if="category.channels[channel.key] !== undefined" :category="category" :channel="channel" style="display: flex; justify-content: center" />
          </td>
          <td v-if="hasFrequencies">
            <FrequencySelect v-if="category.frequency !== null" :category="category" style="min-width: 170px" />
          </td>
        </tr>
      </tbody>
    </VTable>

    <VSheet
      v-if="pushDevice !== null && shown"
      rounded="0"
      data-inbox-push-device
      :data-state="pushDevice.state"
      :aria-busy="pushDevice.state === 'busy' ? 'true' : undefined"
    >
      <div :style="bandRow">
        <div style="flex: 1; min-width: 200px">
          <span style="font-weight: 600">{{ t('pushDevice') }}</span>
          <div aria-live="polite" data-inbox-push-device-status>
            <span v-if="pushDevice.hint" style="display: flex; gap: 8px; margin-top: 4px; font-size: 0.875rem">
              <VIcon :icon="icon('warning')" color="warning" size="20" />
              {{ t(pushDevice.text) }}
            </span>
            <span v-else :style="hint">{{ t(pushDevice.text) }}</span>
          </div>
        </div>
        <VBtn
          v-if="pushDevice.button"
          :color="pushDevice.button.primary ? props.color : undefined"
          :variant="pushDevice.button.primary ? 'flat' : 'tonal'"
          :loading="pushDevice.state === 'busy'"
          data-inbox-push-device-button
          @click="togglePush"
        >
          {{ t(pushDevice.button.label) }}
        </VBtn>
      </div>

      <div v-if="otherDevices.length > 0" data-inbox-push-other-devices style="padding: 12px 16px">
        <p :id="devicesId" style="margin: 0; font-size: 0.875rem; font-weight: 500">{{ t('pushDevices') }}</p>
        <VList :aria-labelledby="devicesId" density="compact" style="padding: 0; background: transparent">
          <VListItem
            v-for="device in otherDevices"
            :key="device.id"
            :title="device.name"
            :subtitle="device.active"
            data-inbox-push-other-device
            style="padding-inline: 0"
          >
            <template #append>
              <VBtn variant="text" size="small" :aria-label="device.removeLabel" data-inbox-push-other-device-remove style="margin-inline-end: -12px" @click="push.removeDevice(device.id)">
                {{ t('pushDeviceRemove') }}
              </VBtn>
            </template>
          </VListItem>
        </VList>
      </div>
    </VSheet>

    <VSheet
      v-if="notificationHours !== null && shown"
      rounded="0"
      data-inbox-preferences-notification-hours
    >
      <div :style="bandRow">
        <div style="flex: 1 1 0; min-width: 0">
          <span style="font-weight: 600">{{ t('notificationHours') }}</span>
          <span :style="hint">{{ t('notificationHoursDescription') }}</span>
        </div>
        <VSwitch
          :model-value="notificationHours.enabled"
          :aria-label="t('notificationHours')"
          :color="props.color"
          density="compact"
          hide-details
          inset
          data-inbox-notification-hours
          style="flex: none"
          @update:model-value="setNotificationHours({ enabled: !notificationHours.enabled })"
        />
      </div>

      <!-- The days matter only while the hours apply -->
      <VExpandTransition>
        <div v-if="notificationHours.enabled" style="padding: 8px 16px; font-size: 0.875rem">
          <div
            v-for="day in weekdays"
            :key="day.day"
            role="group"
            :aria-label="day.name"
            :data-inbox-notification-hours-day="day.day"
            style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 8px 16px; padding-block: 6px"
            @focusout="leaveDay"
          >
            <div :style="{ display: 'flex', alignItems: 'center', gap: '16px', width: narrow ? '100%' : '180px', minHeight: '40px' }">
              <VSwitch
                :model-value="day.ranges.length > 0"
                :disabled="day.locked"
                :aria-label="t('notificationHoursDay', { day: day.name })"
                :color="props.color"
                density="compact"
                hide-details
                inset
                data-inbox-notification-hours-day-switch
                style="flex: none"
                @update:model-value="edit({ kind: 'toggle', day: day.day })"
              />
              <span style="flex: 1">{{ day.name }}</span>
              <AddHours v-if="narrow && day.ranges.length > 0" :day="day" style="margin-inline-end: -8px" />
            </div>

            <div v-if="day.ranges.length > 0" :style="{ display: 'flex', flexDirection: 'column', gap: '8px', width: narrow ? '100%' : undefined }">
              <div v-for="([start, end], index) in day.ranges" :key="index" :style="{ display: 'flex', alignItems: 'center', gap: narrow ? '4px' : '8px' }">
                <VTextField
                  type="time"
                  required
                  :model-value="start"
                  :aria-label="t('notificationHoursStart')"
                  density="compact"
                  variant="outlined"
                  hide-details
                  data-inbox-notification-hours-start
                  :style="{ flex: narrow ? '1 1 0' : '0 0 136px', minWidth: 0 }"
                  @update:model-value="keepModel"
                  @change="changeTime(day.day, index, 'start', $event, start)"
                />
                <span aria-hidden="true">–</span>
                <VTextField
                  type="time"
                  required
                  :model-value="end"
                  :aria-label="t('notificationHoursEnd')"
                  density="compact"
                  variant="outlined"
                  hide-details
                  data-inbox-notification-hours-end
                  :style="{ flex: narrow ? '1 1 0' : '0 0 136px', minWidth: 0 }"
                  @update:model-value="keepModel"
                  @change="changeTime(day.day, index, 'end', $event, end)"
                />
                <!-- In the first line, so the buttons of all days are in one column -->
                <AddHours v-if="!narrow && index === 0" :day="day" />
                <IconButton
                  v-if="day.ranges.length > 1"
                  :icon="icon('delete', 'notification-hours-remove')"
                  size="small"
                  :icon-size="20"
                  :label="t('notificationHoursRemoveLabel', { start, end, day: day.name })"
                  :tooltip="t('notificationHoursRemove')"
                  data-inbox-notification-hours-remove
                  :style="{ flex: 'none', marginInline: narrow ? '0 -8px' : index > 0 ? '48px 0' : undefined }"
                  @click="edit({ kind: 'remove', day: day.day, index })"
                />
              </div>
            </div>
            <p v-else :style="{ ...hint, margin: 0, alignSelf: 'center' }">{{ t('notificationHoursOff') }}</p>
          </div>
        </div>
      </VExpandTransition>
    </VSheet>
  </div>
</template>
