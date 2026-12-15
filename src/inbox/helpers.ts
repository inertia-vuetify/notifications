import {
  inboxStore,
  pauseEnd,
  pauseTime,
  trans,
  type InboxAction,
  type InboxBatchAction,
  type InboxFilter,
  type InboxItem,
  type InboxLabels,
  type InboxState,
  type InboxTab,
  type PausePreset,
  type ToastAction,
  type ToastActionMethod,
  type TranslationValue,
} from '@inertiaui/notifications-vue'
import { format, own, safeHref } from '../support/text'

/*
 * The parts of the notification center that @inertiaui/notifications-vue keeps internal, written again here after its
 * source (MIT, © Pascal Baljet), so our components behave like the ones in its documentation.
 */

export type LabelName = keyof InboxLabels
export type Labels = Readonly<Partial<Record<LabelName, TranslationValue>>>
export type Translate = (name: LabelName, params?: Record<string, string | number>) => string

const labelKey = (name: string): string => `inbox_${name.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)}`

/** The text of a label: the override it was given, or else the `inbox_` translation */
export function labelText(labels: Labels, name: LabelName, params: Record<string, string | number> = {}): string {
  const given = own(labels, name)

  return given === undefined ? trans(labelKey(name), params) : format(given, params)
}

/** The badge text for a count: the count, or the maximum with a plus, such as "99+" */
export function badgeText(count: number, max: number, locale?: string): string {
  const number = new Intl.NumberFormat(locale)

  return count > max ? `${number.format(max)}+` : number.format(count)
}

/** The accessible name of the bell, with the count when there are new notifications */
export function bellLabel(t: Translate, count: number, max: number, locale?: string, paused = false): string {
  const name = count > 0 ? t('bellNew', { count: badgeText(count, max, locale), number: count }) : t('bell')

  return paused ? t('bellPaused', { label: name }) : name
}

/** Up to two initials of a name, such as "SM" for "Sophie Martin" */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => Array.from(word)[0]?.toLocaleUpperCase() ?? '')
    .join('')
}

/** "Sophie and Liam" or "Sophie and 3 others", for a notification that several actors collapsed into */
export function actorsText(t: Translate, item: InboxItem): string | undefined {
  const [newest, other] = item.actors
  if (item.actorCount < 2 || !newest?.name) return undefined
  if (item.actorCount > 2) return t('actorsAndOthers', { name: newest.name, count: item.actorCount - 1 })

  return other?.name ? t('actorsAndOther', { name: newest.name, other: other.name }) : undefined
}

/** A snooze time: only the time when it is today, otherwise the weekday and the time, such as "Mon 9:00 AM" */
export function snoozeTime(date: Date | string, now: number, locale?: string): string {
  const value = new Date(date)
  const today = new Date(now).toDateString() === value.toDateString()

  return value.toLocaleString(locale, today ? { hour: 'numeric', minute: '2-digit' } : { weekday: 'short', hour: 'numeric', minute: '2-digit' })
}

const BUILT_IN = { all: 'empty', unread: 'emptyUnread', snoozed: 'emptySnoozed', archived: 'emptyArchived' } as const

const isBuiltIn = (filter: InboxFilter): filter is keyof typeof BUILT_IN => Object.hasOwn(BUILT_IN, filter)

/** The tabs to show: the built-in ones that the application offers, then those of the server's `inbox.tabs` config */
export function shownTabs(state: Pick<InboxState, 'tabs' | 'allowedActions'>): InboxFilter[] {
  return [...Object.keys(BUILT_IN), ...Object.keys(state.tabs)].filter(filter =>
    (filter !== 'snoozed' || state.allowedActions.includes('snooze')) && (filter !== 'archived' || state.allowedActions.includes('archive')))
}

export function tabLabel(filter: InboxFilter, t: Translate, tabs: Readonly<Record<string, InboxTab>>): string {
  if (isBuiltIn(filter)) return t(filter)

  return own(tabs, filter)?.label ?? filter
}

export const emptyText = (filter: InboxFilter, t: Translate): string => t(isBuiltIn(filter) ? BUILT_IN[filter] : 'empty')

/** What a list shows: while another list loads, the notifications it is known to have show right away */
export function listState(status: InboxState['status'], shown: number): 'loading' | 'error' | 'empty' | 'items' {
  if (status === 'idle' || (status === 'loading' && shown === 0)) return 'loading'
  if (status === 'error') return 'error'

  return shown === 0 ? 'empty' : 'items'
}

/** The unread notifications of the category, or of every category, which marking all as read changes */
export const unreadIn = (state: Pick<InboxState, 'counts' | 'categoryCounts'>, category: string | null): number =>
  category === null ? state.counts.unread : (own(state.categoryCounts, category) ?? 0)

export interface PauseOption {
  preset: PausePreset
  label: string
  /** The end of the pause by the list's clock, such as "3:30 PM" */
  time: string
}

export function pauseOptions(presets: readonly PausePreset[], t: Translate, now: number, locale?: string): PauseOption[] {
  const duration = (minutes: number): string => {
    const unit = minutes % 60 === 0 ? 'hour' : 'minute'

    return new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'long' }).format(unit === 'hour' ? minutes / 60 : minutes)
  }

  return presets
    .filter(preset => preset === 'tomorrow' || (Number.isFinite(preset) && preset > 0))
    .map(preset => ({
      preset,
      label: preset === 'tomorrow' ? t('pauseTomorrow') : t('pauseFor', { duration: duration(preset), minutes: preset }),
      time: pauseTime(pauseEnd(preset, new Date(now)), now, locale),
    }))
}

export interface SelectionAction {
  action: InboxBatchAction
  icon: string
  label: LabelName
}

/** The buttons of the selection bar in a list of the given filter. Archived notifications cannot be snoozed. */
export function selectionActions(filter: InboxFilter, allowed: readonly InboxAction[]): SelectionAction[] {
  const actions: SelectionAction[] = [
    { action: 'read', icon: 'read', label: 'readSelected' },
    { action: 'unread', icon: 'unread', label: 'unreadSelected' },
  ]

  if (allowed.includes('snooze') && filter !== 'archived') {
    actions.push(filter === 'snoozed'
      ? { action: 'unsnooze', icon: 'unsnooze', label: 'unsnoozeSelected' }
      : { action: 'snooze', icon: 'snooze', label: 'snoozeSelected' })
  }
  if (allowed.includes('archive')) {
    actions.push(filter === 'archived'
      ? { action: 'unarchive', icon: 'unarchive', label: 'unarchiveSelected' }
      : { action: 'archive', icon: 'archive', label: 'archiveSelected' })
  }
  if (allowed.includes('delete')) actions.push({ action: 'delete', icon: 'delete', label: 'deleteSelected' })

  return actions
}

/** The URL of the page with another filter and category of its list, without the cursor of the infinite scroll */
export function listHref(url: string, filter: InboxFilter, category: string | null, pageName?: string): string {
  const target = new URL(url, 'http://localhost')
  const query = target.searchParams

  query.delete('filter')
  query.delete('category')
  if (pageName !== undefined) query.delete(pageName)
  if (filter !== 'all') query.set('filter', filter)
  if (category !== null) query.set('category', category)

  return `${target.pathname}${target.search}`
}

/** The filter and category a page's list was loaded with: its props, or else the URL's query parameters */
export function listScope(
  url: string,
  state: Pick<InboxState, 'tabs' | 'allowedActions'>,
  filter?: InboxFilter,
  category?: string | null,
): { filter: InboxFilter, category: string | null } {
  const query = new URL(url, 'http://localhost').searchParams
  const queried = query.get('filter')

  return {
    filter: filter ?? (queried !== null && shownTabs(state).includes(queried) ? queried : 'all'),
    category: category === undefined ? query.get('category') || null : category,
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const textOrNull = (value: unknown): string | null => (typeof value === 'string' ? value : null)

export { safeHref }

const METHODS: readonly ToastActionMethod[] = ['get', 'post', 'put', 'patch', 'delete']

function parseActions(value: unknown): ToastAction<InboxItem>[] {
  if (!Array.isArray(value)) return []

  return value.flatMap((action): ToastAction<InboxItem>[] => {
    if (!isRecord(action) || typeof action.label !== 'string') return []

    const href = safeHref(action.href)
    if (href === undefined && typeof action.event !== 'string') return []

    // Only the fields of a server action, as upstream's parser of flashed toasts keeps them: no callbacks
    return [{
      label: action.label,
      href,
      method: METHODS.includes(action.method as ToastActionMethod) ? (action.method as ToastActionMethod) : undefined,
      data: isRecord(action.data) ? action.data : undefined,
      visit: isRecord(action.visit) ? action.visit : undefined,
      external: action.external === true || undefined,
      newTab: action.newTab === true || undefined,
      event: typeof action.event === 'string' ? action.event : undefined,
      payload: action.payload,
      keepOpen: action.keepOpen === true || undefined,
      altText: typeof action.altText === 'string' ? action.altText : undefined,
      result: typeof action.result === 'string' ? action.result : undefined,
    }]
  })
}

const parseActor = (value: unknown) => (isRecord(value) ? { name: textOrNull(value.name) ?? undefined, avatar: safeHref(value.avatar) } : null)

/** A notification of a page prop, such as one from `Inbox::page()`, with the links it may safely show */
export function parseItem(value: unknown): InboxItem | undefined {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.title !== 'string' || typeof value.createdAt !== 'string') return undefined

  const actor = parseActor(value.actor)
  const actors = (Array.isArray(value.actors) ? value.actors.map(parseActor) : [actor]).filter(other => other !== null)

  return {
    id: value.id,
    type: textOrNull(value.type) ?? '',
    title: value.title,
    body: textOrNull(value.body),
    icon: textOrNull(value.icon),
    image: safeHref(value.image) ?? null,
    url: safeHref(value.url) ?? null,
    actions: parseActions(value.actions),
    actor,
    actors,
    actorCount: typeof value.actorCount === 'number' ? value.actorCount : actors.length,
    total: typeof value.total === 'number' ? value.total : 1,
    category: textOrNull(value.category),
    group: textOrNull(value.group),
    toast: typeof value.toast === 'string' ? value.toast : null,
    data: isRecord(value.data) ? value.data : {},
    readAt: textOrNull(value.readAt),
    seenAt: textOrNull(value.seenAt),
    archivedAt: textOrNull(value.archivedAt),
    snoozedUntil: textOrNull(value.snoozedUntil),
    result: textOrNull(value.result),
    muted: value.muted === true,
    ...(value.quiet === true ? { quiet: true as const } : {}),
    createdAt: value.createdAt,
    revision: typeof value.revision === 'number' ? value.revision : null,
    announcement: value.announcement === true,
    expiresAt: textOrNull(value.expiresAt),
  }
}

const time = (value: string): number => Date.parse(value)

function isNewerCopy(item: InboxItem, copy: InboxItem): boolean {
  if (time(item.createdAt) !== time(copy.createdAt)) return time(item.createdAt) > time(copy.createdAt)
  if (item.total !== copy.total) return item.total > copy.total

  return (item.revision ?? 0) > (copy.revision ?? 0)
}

/**
 * The notifications a page's list shows: those that arrived in real time, then the loaded ones, with the user's
 * changes applied, such as marking as read in the notification center, and without those that no longer belong.
 */
export function listItems(loaded: readonly InboxItem[], filter: InboxFilter, category: string | null): InboxItem[] {
  const known = new Map(loaded.map(item => [item.id, item]))
  const fresh = inboxStore.getSnapshot().arrived.filter((item) => {
    const copy = known.get(item.id)

    return copy === undefined || isNewerCopy(item, copy)
  })
  const replaced = new Set(fresh.map(item => item.id))

  return [...fresh, ...loaded.filter(item => !replaced.has(item.id))]
    .map(item => inboxStore.apply(item))
    .filter(item => inboxStore.belongs(item, filter, category))
}

/** A click that the browser handles itself, such as one that opens a new tab */
export function isModifiedClick(event: MouseEvent): boolean {
  return event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
}
