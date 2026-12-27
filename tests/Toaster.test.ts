import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { VDialog } from 'vuetify/components'
import { toast } from '@inertiaui/notifications-vue'
import type { VueWrapper } from '@vue/test-utils'
import Toaster from '../src/components/Toaster.vue'
import { mountWithVuetify, settle } from './support/mount'

const toasts = () => [...document.querySelectorAll<HTMLElement>('.v-overlay--active [data-toast-id]')]
const titles = () => toasts().map(element => element.querySelector('.v-snackbar__title')?.textContent?.trim())
const region = (toaster = '') => document.querySelector(`[data-toaster="${toaster}"]`)!

let wrapper: VueWrapper | undefined

afterEach(async () => {
  toast.dismiss()
  wrapper?.unmount()
  wrapper = undefined
  await settle(250)
})

describe('Toaster', () => {
  it('shows toasts as snackbars with their type, description and actions', async () => {
    wrapper = mountWithVuetify(Toaster)
    toast.success('Profile saved', { description: 'Your changes are live.', actions: [{ label: 'Undo', onClick: () => {} }] })
    await settle()

    const [element] = toasts()
    expect(element?.dataset.toastType).toBe('success')
    expect(element?.textContent).toContain('Success: Profile saved')
    expect(element?.querySelector('[data-toast-description]')?.textContent).toBe('Your changes are live.')
    expect(element?.querySelector('[data-toast-action]')?.textContent?.trim()).toBe('Undo')
    expect(element?.closest('.v-snackbar')).not.toBeNull()
  })

  it('announces toasts in live regions, errors assertively', async () => {
    wrapper = mountWithVuetify(Toaster)
    toast('Draft saved')
    toast.error('Payment failed', { description: 'Your card was declined.' })
    await settle(10)

    expect(region().querySelector('[aria-live="polite"]')?.textContent).toBe('Draft saved.')
    expect(region().querySelector('[aria-live="assertive"]')?.textContent).toBe('Error: Payment failed. Your card was declined.')
    // The snackbar itself announces nothing, or screen readers would hear each toast twice
    expect(document.querySelector('.v-snackbar__content[aria-live]')).toBeNull()
  })

  it('replaces a toast that has the same id', async () => {
    wrapper = mountWithVuetify(Toaster)
    toast.loading('Importing…', { id: 'import' })
    await settle()
    toast.success('Imported', { id: 'import' })
    await settle()

    expect(titles()).toEqual(['Success: Imported'])
  })

  it('shows only its own toasts when it has a name', async () => {
    wrapper = mountWithVuetify({ components: { Toaster }, template: '<Toaster /><Toaster name="uploads" position="bottom-left" />' })
    toast('For everyone')
    toast('Uploading', { toaster: 'uploads' })
    await settle()

    expect(titles().sort()).toEqual(['For everyone', 'Uploading'])
    expect(document.querySelector('.v-snackbar--left [data-toast-id]')?.textContent).toContain('Uploading')
  })

  it('dismisses with the button and with Escape, without the key reaching a dialog behind it', async () => {
    wrapper = mountWithVuetify(Toaster)
    const onClose = vi.fn()
    toast('First')
    toast('Second', { onClose })
    await settle()

    const reachedWindow = vi.fn()
    window.addEventListener('keydown', reachedWindow)

    const second = toasts().find(element => element.textContent?.includes('Second'))!
    second.focus()
    second.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await settle(250)

    expect(titles()).toEqual(['First'])
    expect(onClose).toHaveBeenCalledExactlyOnceWith('escape')
    // Focus moved on to the toast that is left
    expect(document.activeElement).toBe(toasts()[0])
    expect(reachedWindow).not.toHaveBeenCalled()
    window.removeEventListener('keydown', reachedWindow)

    toasts()[0]!.querySelector<HTMLElement>('[data-toast-dismiss]')!.click()
    await settle(250)

    expect(toasts()).toEqual([])
  })

  it('keeps Tab inside a focused toast, away from the focus trap of a dialog', async () => {
    wrapper = mountWithVuetify(Toaster)
    toast('Saved')
    await settle()

    const reachedDocument = vi.fn()
    document.addEventListener('keydown', reachedDocument)
    toasts()[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    document.removeEventListener('keydown', reachedDocument)

    expect(reachedDocument).not.toHaveBeenCalled()
  })

  describe('Tab at the edges of a toast', () => {
    const press = (target: HTMLElement, options: KeyboardEventInit = {}) => {
      target.focus()
      const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true, ...options })
      target.dispatchEvent(event)
      return event
    }

    async function show(options: Parameters<typeof toast>[1] = {}, dialog = true) {
      const dialogOpen = ref(dialog)
      wrapper = mountWithVuetify({
        components: { Toaster, VDialog },
        setup: () => ({ dialogOpen }),
        template: '<Toaster /><VDialog v-model="dialogOpen"><button>In the dialog</button></VDialog>',
      })
      toast('Message archived', { duration: null, actions: [{ label: 'Undo', onClick: () => new Promise(() => {}) }], ...options })
      await settle()
      const root = toasts()[0]!
      return { dialogOpen, root, action: root.querySelector<HTMLElement>('[data-toast-action]')!, close: root.querySelector<HTMLElement>('[data-toast-dismiss]')! }
    }

    it('wraps inside the toast while a dialog is open', async () => {
      const { root, action, close } = await show()

      expect(press(close).defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(root)
      expect(press(root, { shiftKey: true }).defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(close)

      // The browser moves focus between the controls
      expect(press(root).defaultPrevented).toBe(false)
      expect(press(action).defaultPrevented).toBe(false)
      expect(press(action, { shiftKey: true }).defaultPrevented).toBe(false)
    })

    it('wraps from a button that cannot be tabbed to while its action runs', async () => {
      const { root, action, close } = await show()
      close.remove()
      action.focus()
      action.click()
      await settle()
      expect(action.tabIndex).toBe(-1)

      expect(press(action).defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(root)
    })

    it('leaves the toast when no dialog is open', async () => {
      const { dialogOpen, root, close } = await show()
      dialogOpen.value = false
      await settle()

      expect(press(close).defaultPrevented).toBe(false)
      expect(press(root, { shiftKey: true }).defaultPrevented).toBe(false)
    })

    it('leaves a toast that cannot be dismissed, which has no other way out', async () => {
      const { root, action } = await show({ dismissible: false })

      expect(press(action).defaultPrevented).toBe(false)
      expect(press(root, { shiftKey: true }).defaultPrevented).toBe(false)
    })
  })

  it('focuses the newest toast with the shortcut, wherever it shows', async () => {
    wrapper = mountWithVuetify(Toaster)
    toast('Older', { position: 'top-left' })
    toast('Newest')
    await settle()

    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'F8' }))

    expect(document.activeElement).toBe(toasts().find(element => element.textContent?.includes('Newest')))
    expect(region().getAttribute('aria-label')).toContain('F8')
  })

  it('returns focus to where it was when the focused toast closes through its action', async () => {
    const button = document.createElement('button')
    document.body.append(button)
    button.focus()

    wrapper = mountWithVuetify(Toaster)
    toast('Message archived', { actions: [{ label: 'Undo', onClick: () => {} }] })
    await settle()

    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'F8' }))
    expect(document.activeElement).toBe(toasts()[0])

    toasts()[0]!.querySelector<HTMLElement>('[data-toast-action]')!.click()
    await settle(50)

    expect(document.activeElement).toBe(button)
    button.remove()
  })

  it('resumes its timers when focus leaves through the toast of another toaster', async () => {
    wrapper = mountWithVuetify({ components: { Toaster }, template: '<Toaster /><Toaster name="uploads" position="bottom-left" />' })
    const onClose = vi.fn()
    toast('For everyone', { duration: 300, onClose })
    toast('Uploading', { toaster: 'uploads', duration: null })
    await settle()

    const [own, other] = ['For everyone', 'Uploading'].map(title => toasts().find(element => element.textContent?.includes(title))!)
    own!.focus()
    await settle(400)
    expect(onClose).not.toHaveBeenCalled()

    // Through the other toaster's toast and back to the page: neither toaster may keep its pause
    other!.focus()
    other!.blur()
    // A resumed toast stays for at least a second
    await settle(1300)

    expect(onClose).toHaveBeenCalledWith('timeout')
  })

  it('offers the icon slot to toasts without an icon, and shows a loading toast its own icon', async () => {
    wrapper = mountWithVuetify({ components: { Toaster }, template: '<Toaster><template #icon="{ toast }"><i data-own-icon>{{ toast.type }}</i></template></Toaster>' })
    toast('Plain')
    await settle()
    expect(toasts()[0]!.querySelector('[data-own-icon]')?.textContent).toBe('default')
    wrapper.unmount()
    toast.dismiss()
    await settle(250)

    wrapper = mountWithVuetify(Toaster)
    toast.loading('Importing…', { icon: 'mdi-database-import' })
    await settle()
    expect(toasts()[0]!.querySelector('.mdi-database-import')).not.toBeNull()
    expect(toasts()[0]!.querySelector('.v-progress-circular')).toBeNull()
  })

  it('runs an action and closes the toast', async () => {
    wrapper = mountWithVuetify(Toaster)
    const onClick = vi.fn()
    toast('Message archived', { actions: [{ label: 'Undo', onClick }] })
    await settle()

    toasts()[0]!.querySelector<HTMLElement>('[data-toast-action]')!.click()
    await settle(250)

    expect(onClick).toHaveBeenCalledOnce()
    expect(toasts()).toEqual([])
  })

  it('renders above dialogs that open later, and with the colors and icons it was given', async () => {
    wrapper = mountWithVuetify(Toaster, { props: { colors: { deployment: 'deep-purple' }, icons: { deployment: 'mdi-rocket' } } })
    toast('Deployed', { type: 'deployment' })
    await settle()

    const snackbar = toasts()[0]!.closest<HTMLElement>('.v-snackbar')!
    expect(Number(snackbar.style.zIndex)).toBeGreaterThanOrEqual(10000)
    expect(snackbar.querySelector('.bg-deep-purple')).not.toBeNull()
    expect(snackbar.querySelector('.mdi-rocket')).not.toBeNull()
  })
})

describe('Toaster stacking', () => {
  it('keeps the stacking position of a toast that is closing', async () => {
    wrapper = mountWithVuetify(Toaster)
    toast('A', { id: 'a' })
    toast('B', { id: 'b' })
    toast('C', { id: 'c' })
    await settle()

    toast.dismiss('b')
    await nextTick()
    await nextTick()

    const zIndexOfToast = (id: string) => Number(getComputedStyle(document.querySelector(`[data-toast-id="${id}"]`)!.closest<HTMLElement>('.v-overlay')!).zIndex)
    // The closing toast is still in the document and fades between the toasts it was between
    expect(document.querySelector('[data-toast-id="b"]')).not.toBeNull()
    expect(zIndexOfToast('c')).toBeGreaterThan(zIndexOfToast('b'))
    expect(zIndexOfToast('b')).toBeGreaterThan(zIndexOfToast('a'))
  })

  it('keeps the newest toast on top of the older ones and every toast above a dialog', async () => {
    const dialogOpen = ref(false)
    wrapper = mountWithVuetify({
      components: { Toaster, VDialog },
      setup: () => ({ dialogOpen }),
      template: '<Toaster /><VDialog v-model="dialogOpen" :z-index="2400"><div data-dialog>Dialog</div></VDialog>',
    })
    toast.success('A')
    toast.info('B')
    toast.error('C')
    await settle()
    dialogOpen.value = true
    await settle()
    // The dialog is the last entry of Vuetify's overlay stack when D opens
    toast.warning('D')
    await settle()

    const zIndexOf = (element: Element) => Number(getComputedStyle(element.closest<HTMLElement>('.v-overlay')!).zIndex)
    const dialog = document.querySelector('[data-dialog]')!
    const byTitle = Object.fromEntries(toasts().map(element => [element.querySelector('.v-snackbar__title')?.textContent?.trim().split(': ')[1], zIndexOf(element)]))

    expect(Object.keys(byTitle).sort()).toEqual(['A', 'B', 'C', 'D'])
    expect(byTitle.D).toBeGreaterThan(byTitle.C!)
    expect(byTitle.C).toBeGreaterThan(byTitle.B!)
    expect(byTitle.B).toBeGreaterThan(byTitle.A!)
    expect(Math.min(...Object.values(byTitle) as number[])).toBeGreaterThan(zIndexOf(dialog))
  })

  it('takes the z-index of the newest toast from the z-index attribute', async () => {
    wrapper = mountWithVuetify(Toaster, { attrs: { 'z-index': 200000 } })
    toast('A', { id: 'a' })
    toast('B', { id: 'b' })
    await settle()

    const zIndexOfToast = (id: string) => Number(getComputedStyle(document.querySelector(`[data-toast-id="${id}"]`)!.closest<HTMLElement>('.v-overlay')!).zIndex)
    expect(zIndexOfToast('b')).toBe(200000)
    expect(zIndexOfToast('a')).toBe(199999)
  })

  it('keeps Escape in a toast that cannot be dismissed from what is behind it', async () => {
    wrapper = mountWithVuetify(Toaster)
    toast('Stays', { id: 'stays', dismissible: false })
    await settle()

    const onWindow = vi.fn()
    window.addEventListener('keydown', onWindow)
    document.querySelector('[data-toast-id="stays"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    window.removeEventListener('keydown', onWindow)

    expect(onWindow).not.toHaveBeenCalled()
    expect(document.querySelector('[data-toast-id="stays"]')).not.toBeNull()
  })
})
