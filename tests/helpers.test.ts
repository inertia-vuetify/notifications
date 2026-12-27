import { describe, expect, it } from 'vitest'
import type { InboxState, PreferenceNotificationHours } from '@inertiaui/notifications-vue'
import {
  badgeText,
  bellLabel,
  initials,
  listHref,
  listScope,
  listState,
  parseItem,
  selectionActions,
  shownTabs,
  type LabelName,
} from '../src/inbox/helpers'
import { editHours, hoursDays, pushDeviceView } from '../src/preferences/helpers'
import { announcement, matchesHotkey, safeHref, translator } from '../src/support/text'

const t = translator<LabelName>('inbox', () => ({}))

describe('inbox helpers', () => {
  it('caps the badge at the maximum', () => {
    expect(badgeText(7, 99, 'en')).toBe('7')
    expect(badgeText(120, 99, 'en')).toBe('99+')
  })

  it('names the bell with the count and the pause', () => {
    expect(bellLabel(t, 0, 99, 'en')).toBe('Notifications')
    expect(bellLabel(t, 3, 99, 'en')).toBe('Notifications, 3 new')
    expect(bellLabel(t, 3, 99, 'en', true)).toBe('Notifications, 3 new, paused')
  })

  it('uses label overrides with placeholders before the translations', () => {
    expect(translator<LabelName>('inbox', () => ({ showNew: ':count fresh' }))('showNew', { count: 2 })).toBe('2 fresh')
    expect(translator<LabelName>('inbox', () => ({ showNew: ({ count }) => `${count}!` }))('showNew', { count: 2 })).toBe('2!')
  })

  it('takes up to two initials', () => {
    expect(initials('  sophie de  martin ')).toBe('SD')
  })

  it('leaves out the tabs of actions the application does not offer', () => {
    const tabs = { production: { label: 'Production', category: null, data: {} } }

    expect(shownTabs({ tabs, allowedActions: ['snooze', 'archive'] })).toEqual(['all', 'unread', 'snoozed', 'archived', 'production'])
    expect(shownTabs({ tabs: {}, allowedActions: ['mute'] })).toEqual(['all', 'unread'])
  })

  it('shows known notifications while another list loads', () => {
    expect(listState('idle', 0)).toBe('loading')
    expect(listState('loading', 0)).toBe('loading')
    expect(listState('loading', 2)).toBe('items')
    expect(listState('error', 2)).toBe('error')
    expect(listState('ready', 0)).toBe('empty')
  })

  it('offers batch actions by filter and allowed actions', () => {
    const names = (filter: string, allowed: InboxState['allowedActions']) => selectionActions(filter, allowed).map(entry => entry.action)

    expect(names('all', ['snooze', 'archive', 'delete'])).toEqual(['read', 'unread', 'snooze', 'archive', 'delete'])
    expect(names('snoozed', ['snooze'])).toEqual(['read', 'unread', 'unsnooze'])
    expect(names('archived', ['snooze', 'archive'])).toEqual(['read', 'unread', 'unarchive'])
    expect(names('all', [])).toEqual(['read', 'unread'])
  })

  it('links tabs and categories without the cursor of the infinite scroll', () => {
    expect(listHref('/notifications?filter=unread&cursor=abc&team=1', 'all', 'billing', 'cursor')).toBe('/notifications?team=1&category=billing')
    expect(listHref('/notifications', 'archived', null)).toBe('/notifications?filter=archived')
  })

  it('reads the scope of a page list from the URL unless props give it', () => {
    const state = { tabs: {}, allowedActions: ['archive'] as const }

    expect(listScope('/n?filter=archived&category=billing', state)).toEqual({ filter: 'archived', category: 'billing' })
    expect(listScope('/n?filter=snoozed', state)).toEqual({ filter: 'all', category: null })
    expect(listScope('/n?filter=archived', state, 'unread', null)).toEqual({ filter: 'unread', category: null })
  })

  it('keeps only links that run no script', () => {
    expect(safeHref('/invoices/1')).toBe('/invoices/1')
    expect(safeHref('https://example.com')).toBe('https://example.com')
    expect(safeHref(' java\nscript:alert(1)')).toBeUndefined()
    expect(safeHref('data:text/html,x')).toBeUndefined()
  })

  it('parses page notifications and drops unsafe links', () => {
    const item = parseItem({
      id: '1',
      title: 'Invoice paid',
      createdAt: '2026-12-15T10:00:00Z',
      url: 'javascript:alert(1)',
      actor: { name: 'Sophie', avatar: 'javascript:x' },
      actions: [{ label: 'Open', href: 'javascript:alert(1)' }, { label: 'Send', href: '/receipts', method: 'post', onClick: 'alert(1)', newTab: 'yes' }],
    })

    expect(item).toMatchObject({ url: null, actor: { name: 'Sophie', avatar: undefined }, total: 1, actorCount: 1, readAt: null })
    expect(item?.actions).toEqual([expect.objectContaining({ label: 'Send', href: '/receipts', method: 'post' })])
    // Only the fields of a server action are kept, as their types
    expect(item?.actions[0]).not.toHaveProperty('onClick')
    expect(item?.actions[0]?.newTab).toBeUndefined()
    expect(parseItem({ id: '1' })).toBeUndefined()
  })
})

describe('notification hours', () => {
  const days = { monday: ['09:00-17:00'], tuesday: [], wednesday: [], thursday: [], friday: [], saturday: [], sunday: [] }
  const hours: PreferenceNotificationHours = { enabled: true, days }

  it('locks the only day with hours and offers room for another range', () => {
    const [monday, tuesday] = hoursDays(hours, null, 'en')

    expect(monday).toMatchObject({ name: 'Monday', ranges: [['09:00', '17:00']], locked: true, canAdd: true })
    expect(tuesday).toMatchObject({ ranges: [], locked: false, canAdd: false })
  })

  it('turns a day on with the range of the nearest day before it', () => {
    expect(editHours(hours, null, { kind: 'toggle', day: 'wednesday' })?.ranges).toEqual(['09:00-17:00'])
    expect(editHours(hours, null, { kind: 'toggle', day: 'monday' })).toBeUndefined()
    expect(editHours({ ...hours, enabled: false }, null, { kind: 'toggle', day: 'tuesday' })).toBeUndefined()
  })

  it('adds a range an hour after the latest one and keeps the order while editing', () => {
    expect(editHours(hours, null, { kind: 'add', day: 'monday' })?.ranges).toEqual(['09:00-17:00', '18:00-19:00'])
    expect(editHours({ enabled: true, days: { ...days, monday: ['09:00-23:30'] } }, null, { kind: 'add', day: 'monday' })).toBeUndefined()

    const edited = editHours(hours, null, { kind: 'time', day: 'monday', index: 0, field: 'start', time: '08:00' })
    expect(edited).toEqual({ ranges: ['08:00-17:00'], editing: { day: 'monday', ranges: ['08:00-17:00'] } })
  })
})

describe('push device control', () => {
  it.each([
    ['off', null, 'pushOff', 'pushTurnOn'],
    ['on', null, 'pushOn', 'pushTurnOff'],
    ['busy', { action: 'unsubscribe', status: 'pending' }, 'pushTurningOff', 'pushTurnOff'],
    ['blocked', null, 'pushBlocked', undefined],
    ['home-screen', null, 'pushHomeScreen', undefined],
    ['insecure', null, 'pushInsecure', undefined],
    ['brave', { action: 'subscribe', status: 'brave' }, 'pushBrave', 'pushRetry'],
    ['failed', { action: 'unsubscribe', status: 'failed' }, 'pushFailedOff', 'pushRetry'],
  ] as const)('shows %s', (state, request, text, button) => {
    const view = pushDeviceView(state, request)

    expect(view?.text).toBe(text)
    expect(view?.button?.label).toBe(button)
  })

  it('hides while the application sends no pushes', () => {
    expect(pushDeviceView(null, null)).toBeNull()
  })
})

describe('toast text', () => {
  it('announces the type, title, description and action hints', () => {
    expect(announcement({ type: 'error', title: 'Payment failed', description: 'Your card was declined.', actions: [{ label: 'Retry', altText: 'Press F8 to retry.' }] }))
      .toBe('Error: Payment failed. Your card was declined. Press F8 to retry.')
  })

  it('matches a shortcut only with exactly its modifiers', () => {
    expect(matchesHotkey(new KeyboardEvent('keydown', { code: 'F8' }), ['F8'])).toBe(true)
    expect(matchesHotkey(new KeyboardEvent('keydown', { code: 'F8', altKey: true }), ['F8'])).toBe(false)
    expect(matchesHotkey(new KeyboardEvent('keydown', { code: 'KeyT', altKey: true }), ['altKey', 'KeyT'])).toBe(true)
    expect(matchesHotkey(new KeyboardEvent('keydown', { code: 'F8' }), [])).toBe(false)
  })
})
