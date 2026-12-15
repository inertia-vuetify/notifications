import {
  relativeTime,
  trans,
  type PreferenceNotificationHours,
  type PreferencesLabels,
  type PreferenceWeekday,
  type PushDeviceState,
  type TranslationValue,
  type UsePush,
} from '@inertiaui/notifications-vue'
import { format, own } from '../support/text'

/*
 * The parts of the preferences form that @inertiaui/notifications-vue keeps internal, written again here after its
 * source (MIT, © Pascal Baljet), so our component behaves like the one in its documentation.
 */

export type PreferenceLabelName = keyof PreferencesLabels
export type PreferenceLabels = Readonly<Partial<Record<PreferenceLabelName, TranslationValue>>>
export type TranslatePreference = (name: PreferenceLabelName, params?: Record<string, string | number>) => string

const labelKey = (name: string): string => `preferences_${name.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)}`

/** The text of a label: the override it was given, or else the `preferences_` translation */
export function preferenceText(labels: PreferenceLabels, name: PreferenceLabelName, params: Record<string, string | number> = {}): string {
  const given = own(labels, name)

  return given === undefined ? trans(labelKey(name), params) : format(given, params)
}

export const WEEKDAYS: readonly PreferenceWeekday[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

/** The name of a weekday in the locale, such as "Monday" */
export const weekdayName = (day: PreferenceWeekday, locale?: string): string =>
  // 1 January 2024 was a Monday
  new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(Date.UTC(2024, 0, 1 + WEEKDAYS.indexOf(day)))

const rangeTimes = (range: string): [start: string, end: string] => {
  const [start = '', end = ''] = range.split('-')

  return [start, end]
}

/** The only day with notification hours cannot be turned off, as the hours need a range */
const isOnlyDayWithHours = (hours: PreferenceNotificationHours, day: PreferenceWeekday): boolean =>
  hours.days[day].length > 0 && WEEKDAYS.every(other => other === day || hours.days[other].length === 0)

/** The range a day gets when the user turns it on: the first range of the nearest day before it with hours, or 09:00 to 17:00 */
function rangeForDay(hours: PreferenceNotificationHours, day: PreferenceWeekday): string {
  const index = WEEKDAYS.indexOf(day)

  for (let back = 1; back < WEEKDAYS.length; back++) {
    const [range] = hours.days[WEEKDAYS[(index + WEEKDAYS.length - back) % WEEKDAYS.length]!]
    if (range !== undefined) return range
  }

  return '09:00-17:00'
}

const MINUTES_PER_DAY = 24 * 60
const minutesOf = (time: string): number => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
const timeOf = (minutes: number): string => [Math.floor(minutes / 60) % 24, minutes % 60].map(part => String(part).padStart(2, '0')).join(':')

/** The range that adding one to a day gives: an hour long, an hour after the day's latest range ends, if it fits before midnight */
function nextRange(ranges: readonly string[]): string | undefined {
  const spans = ranges.map(range => rangeTimes(range).map(minutesOf) as [number, number])
  if (spans.length === 0 || spans.some(([start, end]) => end <= start)) return undefined

  const end = Math.max(...spans.map(([, until]) => until))

  return end + 120 <= MINUTES_PER_DAY ? `${timeOf(end + 60)}-${timeOf(end + 120)}` : undefined
}

/**
 * The ranges of the day whose times the user changes, in the order they show, so a range keeps its fields while its
 * start moves before another range's. The day shows its ranges sorted once the focus leaves it.
 */
export interface HoursEditing {
  day: PreferenceWeekday
  ranges: string[]
}

export interface HoursDay {
  day: PreferenceWeekday
  name: string
  ranges: [start: string, end: string][]
  /** The switch of the day cannot change: the notification hours are off, or the day is the only one with hours */
  locked: boolean
  canAdd: boolean
}

export type HoursEdit
  = | { kind: 'toggle', day: PreferenceWeekday }
    | { kind: 'time', day: PreferenceWeekday, index: number, field: 'start' | 'end', time: string }
    | { kind: 'remove', day: PreferenceWeekday, index: number }
    | { kind: 'add', day: PreferenceWeekday }

const shownRanges = (hours: PreferenceNotificationHours | null, editing: HoursEditing | null, day: PreferenceWeekday): string[] =>
  editing?.day === day ? editing.ranges : (hours?.days[day] ?? [])

export function hoursDays(hours: PreferenceNotificationHours | null, editing: HoursEditing | null, locale?: string): HoursDay[] {
  if (hours === null) return []

  return WEEKDAYS.map(day => ({
    day,
    name: weekdayName(day, locale),
    ranges: shownRanges(hours, editing, day).map(rangeTimes),
    locked: !hours.enabled || isOnlyDayWithHours(hours, day),
    canAdd: hours.enabled && nextRange(hours.days[day]) !== undefined,
  }))
}

/** The ranges that a change of the form gives its day, and the day being edited after it. `undefined` when it does nothing. */
export function editHours(
  hours: PreferenceNotificationHours | null,
  editing: HoursEditing | null,
  edit: HoursEdit,
): { ranges: string[], editing: HoursEditing | null } | undefined {
  const { day } = edit
  const shown = shownRanges(hours, editing, day)
  let ranges: string[]

  switch (edit.kind) {
    case 'toggle':
      if (!hours?.enabled || isOnlyDayWithHours(hours, day)) return undefined
      ranges = hours.days[day].length > 0 ? [] : [rangeForDay(hours, day)]
      break
    case 'time': {
      const [start, end] = rangeTimes(shown[edit.index] ?? '')
      const range = edit.field === 'start' ? `${edit.time}-${end}` : `${start}-${edit.time}`
      ranges = shown.map((other, position) => (position === edit.index ? range : other))

      return { ranges, editing: { day, ranges } }
    }
    case 'remove':
      ranges = shown.filter((_, position) => position !== edit.index)
      break
    case 'add': {
      const range = nextRange(shown)
      if (!hours?.enabled || range === undefined) return undefined
      ranges = [...shown, range]
    }
  }

  return { ranges, editing: editing?.day === day ? { day, ranges } : editing }
}

type PushLabel = Extract<PreferenceLabelName, `push${string}`>

/** The device control in one state: its text, whether the text tells what to do, and its button */
export interface PushDeviceView {
  state: PushDeviceState
  text: PushLabel
  hint: boolean
  button: { label: PushLabel, action: 'subscribe' | 'unsubscribe', primary: boolean } | null
}

type PushRequest = UsePush['request']['value']

/** What the device control shows for a state. A request that failed shows the button that tries it again. */
export function pushDeviceView(state: PushDeviceState | null, request: PushRequest): PushDeviceView | null {
  const action = request?.action ?? 'subscribe'
  const off = action === 'unsubscribe'

  switch (state) {
    case null:
      return null
    case 'off':
      return { state, text: 'pushOff', hint: false, button: { label: 'pushTurnOn', action: 'subscribe', primary: true } }
    case 'on':
      return { state, text: 'pushOn', hint: false, button: { label: 'pushTurnOff', action: 'unsubscribe', primary: false } }
    case 'busy':
      return { state, text: off ? 'pushTurningOff' : 'pushTurningOn', hint: false, button: { label: off ? 'pushTurnOff' : 'pushTurnOn', action, primary: !off } }
    case 'blocked':
      return { state, text: 'pushBlocked', hint: true, button: null }
    case 'home-screen':
      return { state, text: 'pushHomeScreen', hint: true, button: null }
    case 'insecure':
      return { state, text: 'pushInsecure', hint: true, button: null }
    case 'brave':
      return { state, text: 'pushBrave', hint: true, button: { label: 'pushRetry', action, primary: false } }
    case 'failed':
      return { state, text: off ? 'pushFailedOff' : 'pushFailed', hint: true, button: { label: 'pushRetry', action, primary: false } }
  }
}

export interface OtherDevice {
  id: number
  name: string
  active: string
  removeLabel: string
}

/** The devices other than this one, the most recently active first */
export function otherDevices(devices: UsePush['devices']['value'], t: TranslatePreference, now: number, locale?: string): OtherDevice[] {
  return (devices ?? [])
    .filter(device => !device.current)
    .map((device) => {
      const browser = device.browser ?? t('pushDeviceUnknown')
      const name = device.platform === null ? browser : t('pushDeviceName', { browser, platform: device.platform })

      return {
        id: device.id,
        name,
        active: t('pushDeviceActive', { time: relativeTime(device.activeAt, now, locale) }),
        removeLabel: t('pushDeviceRemoveLabel', { device: name }),
      }
    })
}
