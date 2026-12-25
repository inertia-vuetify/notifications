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
import { computed, shallowRef, useId, watch } from 'vue'
import { VAlert, VBtn, VChip, VList, VListItem, VProgressCircular, VSelect, VSheet, VSwitch, VTable, VTextField } from 'vuetify/components'
import { useNow } from '../inbox/behavior'
import {
  editHours,
  hoursDays,
  otherDevices as otherDevicesOf,
  preferenceText,
  pushDeviceView,
  type HoursEdit,
  type HoursEditing,
  type PreferenceLabelName,
  type TranslatePreference,
} from '../preferences/helpers'
import { srOnly } from '../support/text'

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

const t: TranslatePreference = (name, params) => preferenceText(props.labels, name, params)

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
const shown = computed(() => status.value !== 'error' && categories.value.length > 0)

function toggle(category: PreferenceCategory, channel: PreferenceChannel): void {
  if (!isDisabled(category, channel)) void set(category.key, channel.key, !category.channels[channel.key])
}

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

const hint = { display: 'block', fontSize: '0.8125rem', fontWeight: 400, opacity: 'var(--v-medium-emphasis-opacity)' }
const center = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '40px 16px', textAlign: 'center' } as const
</script>

<template>
  <div data-inbox-preferences>
    <div v-if="status === 'error'" data-inbox-preferences-error :style="center">
      <p role="alert" style="margin: 0">{{ t('error') }}</p>
      <VBtn variant="tonal" @click="load">{{ t('retry') }}</VBtn>
    </div>

    <div v-else-if="status !== 'ready' && categories.length === 0" role="status" :style="center">
      <VProgressCircular indeterminate size="28" width="3" aria-hidden="true" />
      <span :style="srOnly">{{ t('loading') }}</span>
    </div>

    <div v-else-if="categories.length === 0" data-inbox-preferences-empty :style="center">
      <slot name="empty">
        <p style="margin: 0; opacity: var(--v-medium-emphasis-opacity)">{{ t('empty') }}</p>
      </slot>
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
            <VSwitch
              v-if="channel.globalSwitch"
              :model-value="channel.enabled"
              :aria-label="t('toggle', { category: t('global'), channel: channel.label })"
              :color="props.color"
              density="compact"
              hide-details
              inset
              :data-inbox-preference-channel="channel.key"
              style="display: flex; justify-content: center"
              @update:model-value="setChannel(channel.key, !channel.enabled)"
            />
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
            <VSwitch
              v-if="category.channels[channel.key] !== undefined"
              :model-value="receives(category, channel)"
              :disabled="isDisabled(category, channel)"
              :aria-label="t('toggle', { category: category.label, channel: channel.label })"
              :color="props.color"
              density="compact"
              hide-details
              inset
              :data-inbox-preference="`${category.key}.${channel.key}`"
              style="display: flex; justify-content: center"
              @update:model-value="toggle(category, channel)"
            />
          </td>
          <td v-if="hasFrequencies">
            <VSelect
              v-if="category.frequency !== null"
              :model-value="category.frequency"
              :items="frequencyOptions"
              :disabled="!frequencyApplies(category, channels)"
              :aria-label="t('frequencyLabel', { category: category.label })"
              density="compact"
              variant="outlined"
              hide-details
              :data-inbox-preference-frequency="category.key"
              style="min-width: 170px"
              @update:model-value="setFrequency(category.key, $event)"
            />
          </td>
        </tr>
      </tbody>
    </VTable>

    <VSheet
      v-if="pushDevice !== null && shown"
      border
      rounded
      data-inbox-push-device
      :data-state="pushDevice.state"
      :aria-busy="pushDevice.state === 'busy' ? 'true' : undefined"
      style="margin: 16px; padding: 16px"
    >
      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
        <div style="flex: 1; min-width: 240px">
          <span style="font-weight: 500">{{ t('pushDevice') }}</span>
          <div aria-live="polite" data-inbox-push-device-status>
            <VAlert v-if="pushDevice.hint" :text="t(pushDevice.text)" type="warning" variant="tonal" density="compact" style="margin-top: 8px" />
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

      <div v-if="otherDevices.length > 0" data-inbox-push-other-devices style="margin-top: 16px">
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
              <VBtn variant="text" size="small" :aria-label="device.removeLabel" data-inbox-push-other-device-remove @click="push.removeDevice(device.id)">
                {{ t('pushDeviceRemove') }}
              </VBtn>
            </template>
          </VListItem>
        </VList>
      </div>
    </VSheet>

    <VSheet v-if="notificationHours !== null && shown" border rounded data-inbox-preferences-notification-hours style="margin: 16px; padding: 16px">
      <div style="display: flex; align-items: flex-start; gap: 16px">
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
        <div>
          <span style="font-weight: 500">{{ t('notificationHours') }}</span>
          <span :style="hint">{{ t('notificationHoursDescription') }}</span>
        </div>
      </div>

      <div style="margin-top: 12px">
        <div
          v-for="day in weekdays"
          :key="day.day"
          role="group"
          :aria-label="day.name"
          :data-inbox-notification-hours-day="day.day"
          style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 8px 16px; padding-block: 6px"
          @focusout="leaveDay"
        >
          <div style="display: flex; align-items: center; gap: 12px; width: 180px; min-height: 40px">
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
            <span>{{ day.name }}</span>
          </div>

          <div v-if="day.ranges.length > 0" style="display: flex; flex-direction: column; gap: 8px">
            <div v-for="([start, end], index) in day.ranges" :key="index" style="display: flex; align-items: center; gap: 8px">
              <VTextField
                type="time"
                required
                :model-value="start"
                :disabled="!notificationHours.enabled"
                :aria-label="t('notificationHoursStart')"
                density="compact"
                variant="outlined"
                hide-details
                data-inbox-notification-hours-start
                style="width: 130px"
                @update:model-value="keepModel"
                @change="changeTime(day.day, index, 'start', $event, start)"
              />
              <span aria-hidden="true">–</span>
              <VTextField
                type="time"
                required
                :model-value="end"
                :disabled="!notificationHours.enabled"
                :aria-label="t('notificationHoursEnd')"
                density="compact"
                variant="outlined"
                hide-details
                data-inbox-notification-hours-end
                style="width: 130px"
                @update:model-value="keepModel"
                @change="changeTime(day.day, index, 'end', $event, end)"
              />
              <VBtn
                v-if="day.ranges.length > 1"
                variant="text"
                size="small"
                :disabled="!notificationHours.enabled"
                :aria-label="t('notificationHoursRemoveLabel', { start, end, day: day.name })"
                data-inbox-notification-hours-remove
                @click="edit({ kind: 'remove', day: day.day, index })"
              >
                {{ t('notificationHoursRemove') }}
              </VBtn>
              <VBtn
                v-if="index === day.ranges.length - 1"
                variant="text"
                size="small"
                :disabled="!day.canAdd"
                :aria-label="t('notificationHoursAddLabel', { day: day.name })"
                data-inbox-notification-hours-add
                @click="edit({ kind: 'add', day: day.day })"
              >
                {{ t('notificationHoursAdd') }}
              </VBtn>
            </div>
          </div>
          <p v-else :style="{ ...hint, margin: 0, alignSelf: 'center' }">{{ t('notificationHoursOff') }}</p>
        </div>
      </div>
    </VSheet>
  </div>
</template>
