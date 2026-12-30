import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { inboxStore, type InboxItem, type InboxState } from '@inertiaui/notifications-vue'
import type { VueWrapper } from '@vue/test-utils'
import NotificationCenter from '../src/components/NotificationCenter.vue'
import NotificationItem from '../src/components/NotificationItem.vue'
import { parseItem } from '../src/inbox/helpers'
import { scrollIntoView } from './support/intersection'
import { mountWithVuetify, settle } from './support/mount'

const item = (id: string, extra: Record<string, unknown> = {}): InboxItem =>
  parseItem({ id, title: `Notification ${id}`, body: 'Body', createdAt: '2026-12-15T10:00:00Z', url: `/items/${id}`, ...extra })!

const listeners = new Set<() => void>()

// The store keeps its state private, so tests show the components a state of their own
function showState(overrides: Partial<InboxState>): void {
  const state: InboxState = {
    ...inboxStore.getServerSnapshot(),
    url: '/_inertia-notifications',
    status: 'ready',
    allowedActions: ['snooze', 'archive', 'mute', 'delete'],
    selectable: true,
    ...overrides,
  }

  vi.spyOn(inboxStore, 'getSnapshot').mockReturnValue(state)
  listeners.forEach(changed => changed())
}

const panel = () => document.querySelector<HTMLElement>('[data-inbox-panel]')
const bell = () => document.querySelector<HTMLElement>('[data-inbox-bell]')!

let wrapper: VueWrapper | undefined

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(inboxStore, 'subscribe').mockImplementation(listener => (listeners.add(listener), () => listeners.delete(listener)))
  vi.spyOn(inboxStore, 'opened').mockResolvedValue()
  vi.spyOn(inboxStore, 'closed').mockReturnValue()
  vi.spyOn(inboxStore, 'batch').mockResolvedValue()
})

afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  vi.restoreAllMocks()
  vi.useRealTimers()
  document.body.innerHTML = ''
})

describe('NotificationCenter', () => {
  it('names the bell with the count the badge shows', async () => {
    showState({ counts: { unread: 12, unseen: 3 } })
    wrapper = mountWithVuetify(NotificationCenter)
    await settle()

    expect(bell().getAttribute('aria-label')).toBe('Notifications, 3 new')
    expect(bell().getAttribute('aria-haspopup')).toBe('dialog')
    expect(bell().querySelector('.v-badge__badge')?.textContent).toBe('3')

    await wrapper.setProps({ count: 'unread', maxCount: 9 })
    expect(bell().querySelector('.v-badge__badge')?.textContent).toBe('9+')
  })

  it('opens a dialog panel, tells the store, and tells it again when it closes or unmounts', async () => {
    showState({ items: [item('1'), item('2', { readAt: '2026-12-15T10:05:00Z' })], counts: { unread: 1, unseen: 1 } })
    wrapper = mountWithVuetify(NotificationCenter, { props: { href: '/notifications' } })
    await settle()

    bell().click()
    await settle(50)

    expect(panel()?.getAttribute('role')).toBe('dialog')
    expect(document.getElementById(panel()!.getAttribute('aria-labelledby')!)?.textContent).toBe('Notifications')
    expect(inboxStore.opened).toHaveBeenCalledWith(['all', 'unread', 'snoozed', 'archived'], { markAllAsSeen: false, categories: [] })
    expect([...panel()!.querySelectorAll('[data-inbox-item]')].map(element => (element as HTMLElement).dataset.read)).toEqual(['false', 'true'])
    expect(panel()!.querySelector('[data-inbox-view-all]')?.getAttribute('href')).toBe('/notifications')

    wrapper.unmount()
    wrapper = undefined

    expect(inboxStore.closed).toHaveBeenCalledWith({ markAllAsSeen: false })
  })

  it('tells the store when the panel closes, and offers to retry loading more', async () => {
    const loadMore = vi.spyOn(inboxStore, 'loadMore').mockResolvedValue()
    showState({ items: [item('1')], hasMore: true, moreFailed: true })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)

    expect(inboxStore.opened).toHaveBeenCalledOnce()
    expect(inboxStore.closed).not.toHaveBeenCalled()

    panel()!.querySelector<HTMLElement>('[data-inbox-more-failed] [data-inbox-retry]')!.click()
    expect(loadMore).toHaveBeenCalledWith({ retry: true })

    await wrapper.setProps({ open: false })
    await settle(50)

    expect(inboxStore.closed).toHaveBeenCalledExactlyOnceWith({ markAllAsSeen: false })
  })

  it('shows the empty, loading and error states of the list', async () => {
    showState({ status: 'loading' })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)
    expect(panel()!.querySelector('[role="status"]')?.textContent).toContain('Loading notifications')

    wrapper.unmount()
    showState({ status: 'error' })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)
    expect(panel()!.querySelector('[data-inbox-error] [role="alert"]')?.textContent).toBe('The notifications could not be loaded.')

    wrapper.unmount()
    showState({ filter: 'unread' })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)
    expect(panel()!.querySelector('[data-inbox-empty]')?.textContent).toContain('You have no unread notifications.')
  })

  it('hides what the application does not offer', async () => {
    showState({ items: [item('1', { group: 'issue:1' })], allowedActions: [], selectable: false, canPause: false })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)

    const root = panel()!
    expect([...root.querySelectorAll('[data-inbox-tab]')].map(tab => (tab as HTMLElement).dataset.inboxTab)).toEqual(['all', 'unread'])
    expect(root.querySelector('[data-inbox-toggle-read]')).not.toBeNull()
    for (const control of ['snooze', 'toggle-archive', 'mute', 'delete', 'select', 'menu-button']) {
      expect(root.querySelector(`[data-inbox-${control}]`), control).toBeNull()
    }
  })

  it('selects notifications and runs a batch action on them', async () => {
    const items = [item('1'), item('2'), item('3')]
    showState({ items })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)

    const checkboxes = [...panel()!.querySelectorAll<HTMLInputElement>('[data-inbox-select] input')]
    checkboxes[0]!.click()
    checkboxes[2]!.click()
    await settle()

    expect(panel()!.querySelector('[data-inbox-selection]')?.textContent).toContain('2 selected')

    panel()!.querySelector<HTMLElement>('[data-inbox-batch="archive"]')!.click()
    await settle()

    expect(inboxStore.batch).toHaveBeenCalledWith('archive', [items[0], items[2]], undefined)
    expect(panel()!.querySelector('[data-inbox-selection]')).toBeNull()
  })

  it('moves between notifications with J and K and triages the focused one', async () => {
    const markAsRead = vi.spyOn(inboxStore, 'markAsRead').mockResolvedValue()
    const archive = vi.spyOn(inboxStore, 'archive').mockResolvedValue()
    const items = [item('1'), item('2')]
    showState({ items })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)

    const rows = [...panel()!.querySelectorAll<HTMLElement>('[data-inbox-item]')]
    const press = (key: string) => document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))

    rows[0]!.focus()
    press('j')
    expect(document.activeElement).toBe(rows[1])
    press('k')
    expect(document.activeElement).toBe(rows[0])

    press('u')
    press('e')
    expect(markAsRead).toHaveBeenCalledWith(items[0])
    expect(archive).toHaveBeenCalledWith(items[0])
  })

  it('leaves the control of another notification in the thread alone when the focused one has none', async () => {
    const open = vi.spyOn(inboxStore, 'open').mockReturnValue()
    showState({ items: [item('1', { group: 'g', url: null }), item('2', { group: 'g' })] })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)
    panel()!.querySelector<HTMLElement>('[data-inbox-group-toggle]')!.click()
    await settle()

    const [leader, other] = [...panel()!.querySelectorAll<HTMLElement>('[data-inbox-item]')]
    const enter = () => document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    leader!.focus()
    enter()
    expect(open).not.toHaveBeenCalled()
    other!.focus()
    enter()
    expect(open).toHaveBeenCalledOnce()
  })

  describe('with a toast', () => {
    const press = (selector: string) => {
      const target = document.querySelector(selector)!
      target.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
      target.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    }

    beforeEach(async () => {
      showState({ items: [item('1')], canPause: true, pausePresets: [30] })
      wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
      await settle(50)
      document.body.insertAdjacentHTML('beforeend', '<div data-toast-id="1"><button>Dismiss</button></div><button data-outside></button>')
    })

    it('stays open when the toast is clicked, and closes on a click elsewhere right after it', async () => {
      press('[data-toast-id] button')
      await settle(100)
      expect(inboxStore.closed).not.toHaveBeenCalled()

      press('[data-outside]')
      await settle(100)
      expect(inboxStore.closed).toHaveBeenCalledOnce()
    })

    it.each(['[data-inbox-menu-button]', '[data-inbox-snooze]'])('stays open when the toast is clicked while the menu of %s is open', async (button) => {
      panel()!.querySelector<HTMLElement>(button)!.click()
      await settle(50)
      press('[data-toast-id] button')
      await settle(300)

      expect(inboxStore.closed).not.toHaveBeenCalled()
    })

    it('stays open when the clicked button replaces its toast', async () => {
      const button = document.querySelector('[data-toast-id] button')!
      button.addEventListener('click', () => button.remove())
      press('[data-toast-id] button')
      await settle(300)

      expect(inboxStore.closed).not.toHaveBeenCalled()
    })
  })

  it('keeps keyboard focus in the panel after resuming below a custom header', async () => {
    const resume = vi.spyOn(inboxStore, 'resume').mockImplementation(async () => showState({ canPause: true, pausedUntil: null }))
    showState({ canPause: true, pausedUntil: '2099-01-01T00:00:00Z' })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true }, slots: { header: '<h2>Custom</h2>' } })
    await settle(50)

    const button = panel()!.querySelector<HTMLElement>('[data-inbox-resume]')!
    button.focus()
    button.click()
    await settle(50)

    expect(resume).toHaveBeenCalledOnce()
    expect(panel()!.querySelector('[data-inbox-resume]')).toBeNull()
    expect(panel()!.contains(document.activeElement)).toBe(true)
  })

  it('keeps keyboard focus in the panel after marking all as read, pausing and resuming', async () => {
    vi.spyOn(inboxStore, 'markAllAsRead').mockResolvedValue()
    const pause = vi.spyOn(inboxStore, 'pause').mockResolvedValue()
    const resume = vi.spyOn(inboxStore, 'resume').mockResolvedValue()
    showState({ canPause: true, pausePresets: [30], pausedUntil: '2099-01-01T00:00:00Z', counts: { unread: 0, unseen: 0 } })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)

    // Nothing is left to mark, and the button still holds the focus of the user who pressed it
    const readAll = panel()!.querySelector<HTMLButtonElement>('[data-inbox-read-all]')!
    expect([readAll.disabled, readAll.getAttribute('aria-disabled')]).toEqual([false, 'true'])

    const menuButton = panel()!.querySelector<HTMLElement>('[data-inbox-menu-button]')!
    menuButton.click()
    await settle(50)
    document.querySelector<HTMLElement>('[data-inbox-pause-option]')!.click()
    await settle(50)
    expect(pause).toHaveBeenCalledOnce()
    expect(document.activeElement).toBe(menuButton)

    const resumeButton = panel()!.querySelector<HTMLElement>('[data-inbox-resume]')!
    resumeButton.focus()
    resumeButton.click()
    expect(resume).toHaveBeenCalledOnce()
    expect(document.activeElement).toBe(menuButton)
  })

  it('lets a listener keep a notification from opening', async () => {
    // What the store receives: a click that a listener already cancelled is left alone by it
    const cancelled: boolean[] = []
    vi.spyOn(inboxStore, 'open').mockImplementation((_item, event) => void cancelled.push(event?.defaultPrevented ?? false))
    const onItemClick = vi.fn((_item: InboxItem, event: MouseEvent) => event.preventDefault())
    showState({ items: [item('1')] })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true, onItemClick } })
    await settle(50)

    panel()!.querySelector<HTMLElement>('[data-inbox-link]')!.click()

    expect(onItemClick).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: '1' }), expect.any(MouseEvent))
    expect(cancelled).toEqual([true])
  })

  it('keeps opening when the bell has a click listener of the application', async () => {
    const onClick = vi.fn()
    showState({})
    wrapper = mountWithVuetify(NotificationCenter, { attrs: { onClick } })
    await settle()

    bell().click()
    await settle(50)

    expect(onClick).toHaveBeenCalledOnce()
    expect(panel()).not.toBeNull()
  })

  it('goes on loading when every loaded notification left and the server has more', async () => {
    showState({ items: [], hasMore: true })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)

    expect(panel()!.querySelector('[data-inbox-empty]')).toBeNull()
    expect(panel()!.querySelector('[role="list"]')).not.toBeNull()
  })

  it('renders a thread anew when a newer notification leads it, and keeps its others inside its list item', async () => {
    showState({ items: [item('1', { group: 'issue:1' }), item('2', { group: 'issue:1' })] })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)

    const leader = panel()!.querySelector<HTMLElement>('[data-inbox-item]')!
    expect(leader.dataset.inboxId).toBe('1')
    leader.querySelector<HTMLElement>('[data-inbox-group-toggle]')!.click()
    await settle()
    expect(leader.querySelector('[data-inbox-item]')).not.toBeNull()

    showState({ items: [item('3', { group: 'issue:1' }), item('1', { group: 'issue:1' }), item('2', { group: 'issue:1' })] })
    await settle()

    expect(panel()!.querySelector<HTMLElement>('[data-inbox-item]')!.dataset.inboxId).toBe('3')
    expect(leader.isConnected).toBe(false)
  })
})

describe('a list of notifications', () => {
  const pressKey = (key: string) => document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  const option = (name: string) => document.querySelector<HTMLElement>(`[data-inbox-${name}-option]`)
  const until = new Date('2026-12-16T09:00:00Z')
  const snooze = () => [{ label: 'Tomorrow', until }]

  it('snoozes the focused notification with a time from the menu, and keeps focus in the list', async () => {
    const snoozed = vi.spyOn(inboxStore, 'snooze').mockResolvedValue()
    const items = [item('1'), item('2')]
    showState({ items })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true, snooze } })
    await settle(50)

    const row = panel()!.querySelector<HTMLElement>('[data-inbox-id="1"]')!
    row.focus()
    pressKey('h')
    await settle(50)
    // The menu focuses it itself after its transition, which the test does not run
    option('snooze')!.focus()
    option('snooze')!.click()
    await settle(50)

    expect(snoozed).toHaveBeenCalledExactlyOnceWith(items[0], until)
    expect(row.contains(document.activeElement)).toBe(true)
    expect(inboxStore.closed).not.toHaveBeenCalled()
  })

  it('marks what was visible for a second as seen, together', async () => {
    const items = [item('1'), item('2'), item('3'), item('4', { seenAt: '2026-12-15T10:05:00Z' })]
    showState({ items })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)
    const row = (id: string) => panel()!.querySelector(`[data-inbox-id="${id}"]`)!

    for (const id of ['1', '2', '3', '4']) scrollIntoView(row(id))
    await settle(500)
    scrollIntoView(row('3'), false)
    await settle(1000)

    expect(inboxStore.batch).toHaveBeenCalledExactlyOnceWith('seen', [items[0], items[1]])
  })

  it('loads more when the end of the list scrolls into view', async () => {
    const loadMore = vi.spyOn(inboxStore, 'loadMore').mockResolvedValue()
    showState({ items: [item('1')], hasMore: true })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)
    expect(loadMore).not.toHaveBeenCalled()

    scrollIntoView(panel()!.querySelector('[role="list"]')!.nextElementSibling!)
    expect(loadMore).toHaveBeenCalledOnce()
  })

  it('moves focus to the next notification when the focused one leaves', async () => {
    showState({ items: [item('1'), item('2'), item('3')] })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)

    panel()!.querySelector<HTMLElement>('[data-inbox-id="2"]')!.focus()
    showState({ items: [item('1'), item('3')] })
    await settle()

    expect((document.activeElement as HTMLElement).dataset.inboxId).toBe('3')
  })

  it('keeps keyboard focus in the list when the selection bar leaves', async () => {
    const all = ['1', '2', '3', '4'].map(id => item(id))
    // The store applies a change at once, before the server answers
    vi.spyOn(inboxStore, 'batch').mockImplementation(async (action, items) => {
      if (action !== 'read') showState({ items: all.filter(candidate => !items.includes(candidate)) })
    })
    showState({ items: all })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true, snooze } })
    await settle(50)
    const focusAfter = async (ids: string[], control: string) => {
      showState({ items: all })
      await settle()
      for (const id of ids) panel()!.querySelector<HTMLElement>(`[data-inbox-id="${id}"] [data-inbox-select] input`)!.click()
      await settle()
      const button = panel()!.querySelector<HTMLElement>(`[data-inbox-selection] ${control}`)!
      button.focus()
      button.click()
      await settle(50)
      if (control.includes('snooze')) {
        option('batch-snooze')!.focus()
        option('batch-snooze')!.click()
        await settle(50)
      }
      expect(panel()!.querySelector('[data-inbox-selection]')).toBeNull()

      return document.activeElement === panel()!.querySelector('.v-card') ? 'panel' : (document.activeElement as HTMLElement).dataset.inboxId
    }

    expect(await focusAfter(['2', '3'], '[data-inbox-batch="archive"]')).toBe('4')
    expect(await focusAfter(['4'], '[data-inbox-batch="archive"]')).toBe('3')
    expect(await focusAfter(['2'], '[data-inbox-batch="snooze"]')).toBe('3')
    expect(await focusAfter(['2'], '[data-inbox-batch="read"]')).toBe('2')
    expect(await focusAfter(['3'], '[data-inbox-clear-selection]')).toBe('3')
    expect(await focusAfter(['1', '2', '3', '4'], '[data-inbox-select-all] input')).toBe('1')
    expect(await focusAfter(['1', '2', '3', '4'], '[data-inbox-batch="archive"]')).toBe('panel')
  })

  it('loads the chosen tab and category, clears the selection with them, and runs the bulk actions', async () => {
    const load = vi.spyOn(inboxStore, 'load').mockResolvedValue()
    const markAllAsRead = vi.spyOn(inboxStore, 'markAllAsRead').mockResolvedValue()
    const archiveAll = vi.spyOn(inboxStore, 'archiveAll').mockResolvedValue()
    const shared = { items: [item('1')], counts: { unread: 1, unseen: 1 }, categoryFilter: { billing: 'Billing' }, categoryCounts: { billing: 1 } }
    showState(shared)
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)
    const click = async (selector: string) => {
      document.querySelector<HTMLElement>(selector)!.click()
      await settle(50)
    }

    await click('[data-inbox-read-all]')
    expect(markAllAsRead).toHaveBeenCalledWith({ category: null })
    await click('[data-inbox-menu-button]')
    await click('[data-inbox-archive-all]')
    expect(archiveAll).toHaveBeenCalledWith({ category: null })

    await click('[data-inbox-select] input')
    expect(panel()!.querySelector('[data-inbox-selection]')).not.toBeNull()
    await click('[data-inbox-categories-button]')
    await click('[data-inbox-category="billing"]')
    expect(load).toHaveBeenLastCalledWith('all', 'billing')
    await click('[data-inbox-tab="unread"]')
    expect(load).toHaveBeenLastCalledWith('unread', null)
    showState({ ...shared, category: 'billing' })
    await settle()
    await click('[data-inbox-chosen-category] button')
    expect(load).toHaveBeenLastCalledWith('all', null)
    expect(document.activeElement?.matches('[data-inbox-categories-button]')).toBe(true)
    showState({ ...shared, filter: 'unread' })
    await settle()
    expect(panel()!.querySelector('[data-inbox-selection]')).toBeNull()
  })

  it('gives the item slot the props of the built-in item, and tells of its actions', async () => {
    vi.spyOn(inboxStore, 'runAction').mockReturnValue()
    const onAction = vi.fn()
    const items = [item('1', { actions: [{ label: 'Approve', href: '/approve', method: 'post' }] })]
    showState({ items })
    wrapper = mountWithVuetify({
      components: { NotificationCenter, NotificationItem },
      setup: () => ({ onAction }),
      template: '<NotificationCenter open locale="de" @action="onAction"><template #item="props"><i data-own>{{ props.locale }}</i><NotificationItem v-bind="props" /></template></NotificationCenter>',
    })
    await settle(50)

    expect(panel()!.querySelector('[data-own]')?.textContent).toBe('de')
    panel()!.querySelector<HTMLElement>('[data-inbox-action]')!.click()
    expect(onAction).toHaveBeenCalledExactlyOnceWith(items[0], items[0]!.actions[0], expect.any(MouseEvent))
  })

  it('renders only the notification that was selected again', async () => {
    const updated = vi.fn()
    showState({ items: [item('1'), item('2'), item('3')] })
    const Item = { props: Object.keys((NotificationItem as unknown as { props: object }).props), updated() { updated((this as unknown as { item: InboxItem }).item.id) }, template: '<input type="checkbox" :data-check="item.id" :checked="selected" @click="onSelectedChange(!selected)">' }
    wrapper = mountWithVuetify({ components: { NotificationCenter }, setup: () => ({ Item }), template: '<NotificationCenter open><template #item="props"><component :is="Item" v-bind="props" /></template></NotificationCenter>' })
    await settle(50)
    updated.mockClear()

    panel()!.querySelector<HTMLElement>('[data-check="2"]')!.click()
    await settle()

    expect(updated.mock.calls).toEqual([['2']])
  })

  it('snoozes the selected notifications', async () => {
    const items = [item('1'), item('2')]
    showState({ items })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true, snooze } })
    await settle(50)

    panel()!.querySelector<HTMLElement>('[data-inbox-select] input')!.click()
    await settle()
    panel()!.querySelector<HTMLElement>('[data-inbox-batch="snooze"]')!.click()
    await settle(50)
    option('batch-snooze')!.click()
    await settle(50)

    expect(inboxStore.batch).toHaveBeenCalledWith('snooze', [items[0]], until)
    expect(inboxStore.closed).not.toHaveBeenCalled()
  })

  it('holds what arrives while the reader scrolled down behind a button', async () => {
    let arrive!: (item: InboxItem) => void
    vi.spyOn(inboxStore, 'onArrival').mockImplementation(listener => (arrive = listener as typeof arrive, () => {}))
    showState({ items: [item('1')] })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)

    panel()!.querySelector('[data-inbox-scroller]')!.scrollTop = 100
    // The store tells of an arrival before its state changes for others
    vi.spyOn(inboxStore, 'getSnapshot').mockReturnValue({ ...inboxStore.getSnapshot(), items: [item('2'), item('1')] })
    arrive(item('2'))
    listeners.forEach(changed => changed())
    await settle()
    const ids = () => [...panel()!.querySelectorAll<HTMLElement>('[data-inbox-item]')].map(element => element.dataset.inboxId)
    expect(ids()).toEqual(['1'])

    const button = panel()!.querySelector<HTMLElement>('[data-inbox-show-new]')!
    expect(button.textContent).toContain('1 new')
    button.click()
    await settle(50)

    expect(ids()).toEqual(['2', '1'])
    expect((document.activeElement as HTMLElement).dataset.inboxId).toBe('2')
  })

  it('shows what a control does when the pointer or the keyboard reaches it', async () => {
    showState({ items: [item('1')] })
    wrapper = mountWithVuetify(NotificationCenter, { props: { open: true } })
    await settle(50)
    const shown = () => [...document.querySelectorAll('.v-tooltip.v-overlay--active')].map(element => element.textContent?.trim())
    const archive = panel()!.querySelector<HTMLElement>('[data-inbox-toggle-archive]')!

    archive.dispatchEvent(new PointerEvent('pointerenter'))
    await settle()
    archive.dispatchEvent(new MouseEvent('mouseenter'))
    await settle(350)
    expect(shown()).toEqual(['Archive (E)'])
    archive.dispatchEvent(new MouseEvent('mouseleave'))
    await settle(350)
    expect(shown()).toEqual([])
  })
})

describe('NotificationItem', () => {
  const mountItem = (extra: Record<string, unknown>, props: Record<string, unknown> = {}) =>
    mountWithVuetify(NotificationItem, { props: { item: item('1', extra), now: Date.parse('2026-12-15T10:05:00Z'), locale: 'en', ...props } })

  it('shows the actor, the time and the unread state', () => {
    wrapper = mountItem({ actor: { name: 'Sophie Martin' } })

    expect(wrapper.text()).toContain('SM')
    expect(wrapper.text()).toContain('Unread: Notification 1')
    expect(wrapper.find('time').text()).toBe('5 minutes ago')
    expect(wrapper.find('[data-inbox-link]').attributes('href')).toBe('/items/1')
  })

  it('links nowhere that could run a script, also for an item the application built itself', () => {
    wrapper = mountWithVuetify(NotificationItem, {
      props: {
        item: { ...item('1'), url: 'javascript:alert(1)', image: 'javascript:alert(2)', actions: [{ label: 'Mail us', href: 'mailto:help@example.com' }] },
        now: Date.now(),
      },
    })

    expect(wrapper.find('[data-inbox-link]').exists()).toBe(false)
    expect(wrapper.html()).not.toContain('javascript:')
    expect(wrapper.text()).toContain('Notification 1')
    expect(wrapper.find('[data-inbox-action="0"]').attributes('href')).toBe('mailto:help@example.com')
  })

  it('shows the result of an action in place of the actions', () => {
    const actions = [{ label: 'Approve', href: '/approve', method: 'post' }]

    wrapper = mountItem({ actions })
    expect(wrapper.find('[data-inbox-action]').text()).toBe('Approve')
    wrapper.unmount()

    wrapper = mountItem({ actions, result: 'Approved' })
    expect(wrapper.find('[data-inbox-action]').exists()).toBe(false)
    expect(wrapper.find('[data-inbox-result]').text()).toBe('Approved')
  })

  it('runs actions through the store and shows which one is running', async () => {
    const runAction = vi.spyOn(inboxStore, 'runAction').mockReturnValue()
    wrapper = mountItem({ actions: [{ label: 'Approve', href: '/approve', method: 'post' }, { label: 'Docs', href: '/docs' }] })

    await wrapper.find('[data-inbox-action="0"]').trigger('click')
    expect(runAction).toHaveBeenCalledWith(expect.objectContaining({ id: '1' }), 0, expect.any(MouseEvent))
    // An action that navigates with GET is a link, so it opens in a new tab like one
    expect(wrapper.find('[data-inbox-action="1"]').attributes('href')).toBe('/docs')
    expect(wrapper.find('[data-inbox-action="0"]').attributes('href')).toBeUndefined()

    await wrapper.setProps({ pendingAction: 0 })
    expect(wrapper.find('[data-inbox-action="0"]').classes()).toContain('v-btn--loading')
  })

  it('unsnoozes a snoozed notification and offers no snooze for an archived one', async () => {
    const unsnooze = vi.spyOn(inboxStore, 'unsnooze').mockResolvedValue()
    wrapper = mountItem({ snoozedUntil: '2026-12-15T12:00:00Z' })

    expect(wrapper.find('[data-inbox-snoozed-until]').text()).toContain('Snoozed until')
    await wrapper.find('[data-inbox-snooze]').trigger('click')
    expect(unsnooze).toHaveBeenCalledOnce()
    wrapper.unmount()

    wrapper = mountItem({ archivedAt: '2026-12-15T10:01:00Z' })
    expect(wrapper.find('[data-inbox-snooze]').exists()).toBe(false)
    expect(wrapper.find('[data-inbox-toggle-archive]').attributes('aria-label')).toBe('Move to inbox: Notification 1')
  })
})
