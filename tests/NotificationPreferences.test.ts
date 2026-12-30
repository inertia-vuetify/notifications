import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { preferencesStore, type PreferenceCategory, type PreferenceChannel, type PreferencesState } from '@inertiaui/notifications-vue'
import type { VueWrapper } from '@vue/test-utils'
import NotificationPreferences from '../src/components/NotificationPreferences.vue'
import { mountWithVuetify, settle } from './support/mount'

const channel = (key: string, extra: Partial<PreferenceChannel> = {}): PreferenceChannel =>
  ({ key, label: key === 'mail' ? 'Email' : 'In the app', globalSwitch: true, enabled: true, digest: key === 'mail', inbox: key === 'database', push: false, ...extra })

const category = (key: string, extra: Partial<PreferenceCategory> = {}): PreferenceCategory =>
  ({ key, label: key, description: null, group: null, locked: false, channels: { database: true, mail: true }, frequency: null, ...extra })

// The store keeps its state private, so tests show the component a state of their own
function showState(overrides: Partial<PreferencesState>): void {
  const state: PreferencesState = {
    status: 'ready',
    channels: [channel('database'), channel('mail')],
    groups: [],
    categories: [],
    notificationHours: null,
    frequencies: ['instant', 'daily'],
    ...overrides,
  }

  vi.spyOn(preferencesStore, 'getSnapshot').mockReturnValue(state)
}

const input = (wrapper: VueWrapper, selector: string) => wrapper.find<HTMLInputElement>(`${selector} input`)

let wrapper: VueWrapper | undefined

beforeEach(() => {
  vi.spyOn(preferencesStore, 'load').mockResolvedValue()
})

afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('NotificationPreferences', () => {
  it('shows a switch per category and channel, and saves a change through the store', async () => {
    const set = vi.spyOn(preferencesStore, 'set').mockResolvedValue()
    showState({ categories: [category('comments', { channels: { database: true, mail: false } })] })
    wrapper = mountWithVuetify(NotificationPreferences)
    await settle()

    expect(input(wrapper, '[data-inbox-preference="comments.database"]').element.checked).toBe(true)
    expect(input(wrapper, '[data-inbox-preference="comments.mail"]').element.checked).toBe(false)
    expect(input(wrapper, '[data-inbox-preference="comments.mail"]').attributes('aria-label')).toContain('Email')

    await input(wrapper, '[data-inbox-preference="comments.mail"]').trigger('click')

    expect(set).toHaveBeenCalledWith('comments', 'mail', true)
  })

  it('keeps a locked category on and its switches disabled', async () => {
    showState({ categories: [category('security', { locked: true, channels: { database: false, mail: false } })] })
    wrapper = mountWithVuetify(NotificationPreferences)
    await settle()

    const mail = input(wrapper, '[data-inbox-preference="security.mail"]')
    expect(mail.element.checked).toBe(true)
    expect(mail.element.disabled).toBe(true)
    expect(wrapper.text()).toContain('Always on')
  })

  it('disables the switches of a channel that is turned off, and turns the channel on for every category', async () => {
    const setChannel = vi.spyOn(preferencesStore, 'setChannel').mockResolvedValue()
    showState({ channels: [channel('database'), channel('mail', { enabled: false })], categories: [category('comments')] })
    wrapper = mountWithVuetify(NotificationPreferences)
    await settle()

    const mail = input(wrapper, '[data-inbox-preference="comments.mail"]')
    expect(mail.element.checked).toBe(false)
    expect(mail.element.disabled).toBe(true)
    expect(input(wrapper, '[data-inbox-preference="comments.database"]').element.disabled).toBe(false)

    await input(wrapper, '[data-inbox-preference-channel="mail"]').trigger('click')

    expect(setChannel).toHaveBeenCalledWith('mail', true)
  })

  it('shows no switch for a channel a category does not use', async () => {
    showState({ categories: [category('reports', { channels: { mail: true } })] })
    wrapper = mountWithVuetify(NotificationPreferences)
    await settle()

    expect(wrapper.find('[data-inbox-preference="reports.database"]').exists()).toBe(false)
    expect(wrapper.find('[data-inbox-preference="reports.mail"]').exists()).toBe(true)
  })

  it('shows the saved notification hours again when the server rejects a change', async () => {
    const days = { monday: ['09:00-17:00'], tuesday: [], wednesday: [], thursday: [], friday: [], saturday: [], sunday: [] }
    let reject!: (error: Error) => void
    const save = vi.spyOn(preferencesStore, 'setNotificationHours').mockReturnValue(new Promise((_resolve, fail) => (reject = fail)))
    // The store undoes a rejected change, so its state is the saved one throughout
    showState({ categories: [category('comments')], notificationHours: { enabled: true, days } })
    wrapper = mountWithVuetify(NotificationPreferences)
    await settle()

    const start = () => input(wrapper!, '[data-inbox-notification-hours-start]')
    start().element.value = '08:00'
    await start().trigger('change')

    expect(save).toHaveBeenCalledWith({ days: { monday: ['08:00-17:00'] } })
    expect(start().element.value).toBe('08:00')

    reject(new Error('rejected'))
    await settle()

    expect(start().element.value).toBe('09:00')
  })

  it('shows the saved time again when a time field is cleared', async () => {
    const days = { monday: ['09:00-17:00'], tuesday: [], wednesday: [], thursday: [], friday: [], saturday: [], sunday: [] }
    const save = vi.spyOn(preferencesStore, 'setNotificationHours').mockResolvedValue()
    showState({ categories: [category('comments')], notificationHours: { enabled: true, days } })
    wrapper = mountWithVuetify(NotificationPreferences)
    await settle()

    const start = input(wrapper, '[data-inbox-notification-hours-start]')
    await start.trigger('focus')
    await start.setValue('')
    await start.trigger('change')
    await start.trigger('blur')

    expect(start.element.value).toBe('09:00')
    expect(save).not.toHaveBeenCalled()
  })

  it('shows the days only while the notification hours are on', async () => {
    const days = { monday: ['09:00-17:00'], tuesday: [], wednesday: [], thursday: [], friday: [], saturday: [], sunday: [] }
    showState({ categories: [category('comments')], notificationHours: { enabled: false, days } })
    wrapper = mountWithVuetify(NotificationPreferences)
    await settle()

    expect(wrapper.find('[data-inbox-notification-hours]').exists()).toBe(true)
    expect(wrapper.find('[data-inbox-notification-hours-day]').exists()).toBe(false)
  })

  it('shows the settings below each other where the table has no room', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(360)
    const set = vi.spyOn(preferencesStore, 'set').mockResolvedValue()
    const days = { monday: ['09:00-12:00', '13:00-17:00'], tuesday: [], wednesday: [], thursday: [], friday: [], saturday: [], sunday: [] }
    showState({ categories: [category('comments', { frequency: 'daily' }), category('reports', { channels: { mail: true } })], notificationHours: { enabled: true, days } })
    wrapper = mountWithVuetify(NotificationPreferences)
    await settle()

    expect(wrapper.find('table').exists()).toBe(false)
    expect(wrapper.find('[data-inbox-preference-category="comments"]').text()).toContain('Email')
    expect(wrapper.find('[data-inbox-preference-frequency="comments"]').exists()).toBe(true)
    expect(wrapper.find('[data-inbox-preference="reports.database"]').exists()).toBe(false)
    expect(wrapper.findAll('[data-inbox-notification-hours-remove]')).toHaveLength(2)
    expect(wrapper.findAll('[data-inbox-notification-hours-add]')).toHaveLength(1)

    await input(wrapper, '[data-inbox-preference="comments.mail"]').trigger('click')

    expect(set).toHaveBeenCalledWith('comments', 'mail', false)
  })

  it('shows that the preferences could not be loaded', async () => {
    showState({ status: 'error' })
    wrapper = mountWithVuetify(NotificationPreferences)
    await settle()

    expect(wrapper.find('[data-inbox-preferences-error] [role="alert"]').text()).not.toBe('')
    expect(wrapper.find('table').exists()).toBe(false)
  })
})
