// @vitest-environment node
import { expect, it } from 'vitest'
import { createSSRApp, h, type DefineComponent } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createVuetify } from 'vuetify'
import { VApp } from 'vuetify/components'
import { createInertiaApp } from '@inertiajs/vue3'
import { initNotifications, NotificationCenter, NotificationList, NotificationPreferences, Toaster } from '../src'
import { pageFor } from './support/inertia'

it('renders every component on a server, with the notifications of the page', async () => {
  initNotifications()
  const notification = { id: '1', title: 'Invoice paid', body: null, createdAt: '2026-12-15T10:00:00Z', readAt: null, seenAt: null, url: '/items/1' }
  const Page = { render: () => h(VApp, () => [h(NotificationCenter), h(NotificationList, { data: 'notifications' }), h(NotificationPreferences), h(Toaster)]) }

  const result = await createInertiaApp({
    page: pageFor('/notifications', { props: { notifications: { data: [notification] } } }),
    render: renderToString,
    resolve: () => Page as unknown as DefineComponent,
    setup: ({ App, props, plugin }) => createSSRApp({ render: () => h(App, props) }).use(plugin).use(createVuetify({ ssr: true })),
  })

  expect(result.body).toContain('data-inbox-bell')
  expect(result.body).toContain('Invoice paid')
  expect(result.body).toContain('data-inbox-preferences')
  // The Toaster waits for the browser
  expect(result.body).not.toContain('data-toaster')
})
