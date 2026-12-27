import type { Page } from '@inertiajs/core'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, type App, type DefineComponent } from 'vue'
import { createVuetify } from 'vuetify'
import { client, pageFor, resetServer, server } from './support/inertia'
import { settle } from './support/mount'

const notification = (id: string, extra: Record<string, unknown> = {}) =>
  ({ id, title: `Notification ${id}`, body: null, createdAt: '2026-12-15T10:00:00Z', readAt: null, seenAt: null, url: `/items/${id}`, ...extra })

// The shared prop, as the Laravel package sends it
const inbox = {
  url: '/_inertia-notifications',
  channel: null,
  announcementsChannel: null,
  user: 'user-1',
  allowedActions: ['snooze', 'archive'],
  selectable: true,
  categoryFilter: { billing: 'Billing' },
  tabs: {},
  pause: { until: null, presets: [30, 60] },
  push: null,
  unread: 2,
  unseen: 2,
  categories: { billing: 1 },
  latest: '2026-12-15T10:00:00+00:00',
  latestIds: ['1'],
  revision: 1,
}

// A real Inertia application on a fake backend, with the real stores of Inertia Notifications
describe('in an Inertia application', () => {
  const apps: App[] = []
  let router: typeof import('@inertiajs/vue3')['router']

  beforeEach(() => {
    // Inertia's router and the stores are module singletons, so each test loads its own
    vi.resetModules()
    vi.stubGlobal('scrollTo', vi.fn())
    document.body.innerHTML = '<div id="app"></div>'
  })

  afterEach(() => {
    apps.splice(0).forEach(app => app.unmount())
    resetServer()
    router.flushAll()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  async function boot(url: string, initial: Partial<Page>): Promise<typeof import('../src')> {
    const inertia = await import('@inertiajs/vue3')
    const ours = await import('../src')
    router = inertia.router

    const Home = defineComponent({
      render: () => h('div', [h(ours.NotificationCenter), h(ours.NotificationList, { data: 'notifications' }), h(ours.Toaster)]),
    }) as DefineComponent

    ours.initNotifications()
    await inertia.createInertiaApp({
      page: pageFor(url, {}, initial),
      resolve: () => Home,
      progress: false,
      http: client,
      setup({ el, App, props, plugin }) {
        const app = createApp({ render: () => h(App, props) }).use(plugin).use(createVuetify())
        app.mount(el!)
        apps.push(app)

        return app
      },
    })
    await settle(20)

    return ours
  }

  const page = (items: unknown[], flash: Record<string, unknown> = {}): Partial<Page> =>
    ({
      props: { errors: {}, inertiauiInbox: inbox, notifications: { data: items } },
      scrollProps: { notifications: { pageName: 'cursor', previousPage: null, nextPage: null, currentPage: 1, reset: false } },
      flash,
    } as Partial<Page>)

  it('shows the toast that Laravel flashed', async () => {
    await boot('/', page([], { inertiaui: { toasts: [{ uuid: 'a', title: 'Profile saved', type: 'success', description: 'Your changes are live.' }] } }))

    const toast = document.querySelector<HTMLElement>('.v-overlay--active [data-toast-id]')
    expect(toast?.dataset.toastType).toBe('success')
    expect(toast?.textContent).toContain('Profile saved')
    expect(toast?.textContent).toContain('Your changes are live.')
  })

  it('lists the notifications of the page with the shared counts, and links its tabs and categories to the page', async () => {
    await boot('/notifications?cursor=abc', page([notification('1'), notification('2', { readAt: '2026-12-15T10:05:00Z', url: 'javascript:alert(1)' })]))

    const items = [...document.querySelectorAll<HTMLElement>('[data-inbox-item]')]
    expect(items.map(item => [item.dataset.inboxId, item.dataset.read])).toEqual([['1', 'false'], ['2', 'true']])
    expect(items[0]!.querySelector('[data-inbox-link]')?.getAttribute('href')).toBe('/items/1')
    // The link of the second one could run a script, so it shows as text
    expect(items[1]!.querySelector('[data-inbox-link]')).toBeNull()

    expect(document.querySelector('[data-inbox-bell]')?.getAttribute('aria-label')).toBe('Notifications, 2 new')
    expect(document.querySelector('[data-inbox-tab="unread"]')?.getAttribute('href')).toBe('/notifications?filter=unread')
    expect(document.querySelector('[data-inbox-tab="all"]')?.getAttribute('aria-current')).toBe('page')
    expect(document.querySelector('[data-inbox-category="billing"]')?.getAttribute('href')).toBe('/notifications?category=billing')
  })

  it('shows a notification that arrives in real time first, and counts it', async () => {
    const ours = await boot('/notifications', page([notification('1')]))

    ours.inboxStore.receive(notification('9', { title: 'Just arrived', createdAt: new Date().toISOString() }))
    await settle(20)

    expect([...document.querySelectorAll<HTMLElement>('[data-inbox-item]')].map(item => item.dataset.inboxId)).toEqual(['9', '1'])
    expect(document.querySelector('[data-inbox-bell]')?.getAttribute('aria-label')).toBe('Notifications, 3 new')
  })

  it('shows a change at once while it saves, and undoes it when the server does not confirm it', async () => {
    await boot('/notifications', page([notification('1')]))
    server.hold = request => request.includes('/_inertia-notifications')

    document.querySelector<HTMLElement>('[data-inbox-toggle-read]')!.click()
    await settle(20)

    const item = () => document.querySelector<HTMLElement>('[data-inbox-item]')!
    expect(item().dataset.read).toBe('true')
    expect(server.requests.filter(request => request.includes('/_inertia-notifications'))).toHaveLength(1)

    // The fake backend answers with a page, which is no answer to this request
    server.release()
    await settle(50)

    expect(item().dataset.read).toBe('false')
    expect(document.querySelector('.v-overlay--active [data-toast-id]')?.textContent).toContain('could not be updated')
  })

  it('moves focus from the selection bar of the page to the next notification when the selected ones are archived', async () => {
    await boot('/notifications', page([notification('1'), notification('2'), notification('3')]))
    server.hold = request => request.includes('/_inertia-notifications')

    document.querySelector<HTMLElement>('[data-inbox-id="2"] [data-inbox-select] input')!.click()
    await settle(20)
    const archive = document.querySelector<HTMLElement>('[data-inbox-batch="archive"]')!
    archive.focus()
    archive.click()
    await settle(20)

    expect([...document.querySelectorAll<HTMLElement>('[data-inbox-item]')].map(item => item.dataset.inboxId)).toEqual(['1', '3'])
    expect((document.activeElement as HTMLElement).dataset.inboxId).toBe('3')
  })
})
