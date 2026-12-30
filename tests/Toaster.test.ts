import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { VDialog } from 'vuetify/components'
import { toast } from '@inertiaui/notifications-vue'
import type { VueWrapper } from '@vue/test-utils'
import Toaster from '../src/components/Toaster.vue'
import { mountWithVuetify, settle } from './support/mount'

const toasts = () => [...document.querySelectorAll<HTMLElement>('.v-overlay--active [data-toast-id]')]
const titles = () => toasts().map(element => element.querySelector('.v-snackbar__title')?.textContent?.trim())
const region = (toaster = '') => document.querySelector(`[data-toaster="${toaster}"]`)!

// Vuetify reads the width of the window, or asks media queries, depending on its version
function showScreen(width: number): void {
  vi.stubGlobal('innerWidth', width)
  vi.stubGlobal('matchMedia', (media: string) => ({
    media,
    matches: Number(/min-width: ([\d.]+)/.exec(media)?.[1] ?? 0) <= width && Number(/max-width: ([\d.]+)/.exec(media)?.[1] ?? Infinity) >= width,
    addEventListener() {},
    removeEventListener() {},
  }))
}

let wrapper: VueWrapper | undefined

beforeEach(() => void vi.useFakeTimers())

afterEach(async () => {
  toast.dismiss()
  wrapper?.unmount()
  wrapper = undefined
  await settle(250)
  vi.unstubAllGlobals()
  vi.useRealTimers()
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

  it('puts the buttons below a long text', async () => {
    const action = (label: string) => ({ label, onClick: () => {} })
    wrapper = mountWithVuetify(Toaster)
    toast('Archived', { actions: [action('Undo')] })
    toast('Export failed', { description: 'The connection was lost.', actions: [action('Undo')] })
    toast('Three', { actions: [action('Undo'), action('Keep'), action('Share')] })
    toast('Without buttons', { description: 'The connection was lost.' })
    await settle()

    expect(toasts().map(element => element.closest('.v-snackbar')?.classList.contains('v-snackbar--vertical'))).toEqual([false, true, true, false])
  })

  it.each([
    [390, {}, '100%'],
    [1280, {}, '400px'],
    [1280, { width: 500 }, '500px'],
    [1280, { 'max-width': 300 }, ''],
  ])('gives toasts one width on a screen of %i pixels with %o', async (screen, attrs, width) => {
    showScreen(screen)
    wrapper = mountWithVuetify(Toaster, { attrs })
    toast('Archived')
    await settle()

    expect(toasts()[0]?.style.width).toBe(width)
  })

  it('announces toasts in live regions, errors assertively', async () => {
    wrapper = mountWithVuetify(Toaster)
    toast('Draft saved')
    toast.error('Payment failed', { description: 'Your card was declined.' })
    await settle(200)

    expect(region().querySelector('[aria-live="polite"]')?.textContent).toBe('Draft saved.')
    expect(region().querySelector('[aria-live="assertive"]')?.textContent).toBe('Error: Payment failed. Your card was declined.')
    // The snackbar itself announces nothing, or screen readers would hear each toast twice
    expect(document.querySelector('.v-snackbar__content[aria-live]')).toBeNull()
  })

  it('announces toasts that were shown before it mounted and that follow each other quickly, once its regions exist', async () => {
    toast('Flashed')
    wrapper = mountWithVuetify(Toaster)
    // Screen readers ignore text that comes together with its region
    await settle(140)
    expect(region().querySelector('[aria-live="polite"]')?.textContent).toBe('')

    await settle(20)
    expect(region().querySelector('[aria-live="polite"]')?.textContent).toBe('Flashed.')

    toast('Second')
    await settle(20)
    toast('Third')
    await settle(120)
    expect(region().querySelector('[aria-live="polite"]')?.textContent).toBe('Second. Third.')

    await settle(1050)
    expect(region().querySelector('[aria-live="polite"]')?.textContent).toBe('')
  })

  it('leaves a polite announcement alone when an error follows it, and repeats the same text', async () => {
    wrapper = mountWithVuetify(Toaster)
    await settle(200)
    const text = (politeness: string) => region().querySelector(`[aria-live="${politeness}"]`)?.textContent

    toast.success('Saved')
    await settle(100)
    toast.error('Failed')
    await settle(60)
    expect([text('polite'), text('assertive')]).toEqual(['Success: Saved.', 'Error: Failed.'])

    toast.error('Failed', { id: 'again' })
    await settle(60)
    expect([text('polite'), text('assertive')]).toEqual(['Success: Saved.', ''])
    await settle(60)
    expect(text('assertive')).toBe('Error: Failed.')
  })

  it('returns focus also after the window lost and got back its focus', async () => {
    const input = document.createElement('input')
    document.body.append(input)
    wrapper = mountWithVuetify(Toaster)
    toast('Saved')
    await settle()
    input.focus()
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'F8' }))

    // The toast stays the active element meanwhile
    const element = toasts()[0]!
    element.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
    element.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await settle(50)

    expect(document.activeElement).toBe(input)
    input.remove()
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

  it('returns focus after a toast that was focused without the shortcut, unless focus moved on in between', async () => {
    const [first, second] = [document.createElement('button'), document.createElement('button')]
    document.body.append(first, second)
    wrapper = mountWithVuetify(Toaster)
    const dismissFocused = async (id: string) => {
      document.querySelector<HTMLElement>(`[data-toast-id="${id}"]`)!.focus()
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await settle(20)
    }

    toast('A', { id: 'a' })
    await settle()
    first.focus()
    await dismissFocused('a')
    expect(document.activeElement).toBe(first)

    toast('B', { id: 'b' })
    await settle()
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'F8' }))
    second.focus()
    await dismissFocused('b')
    expect(document.activeElement).toBe(second)
    first.remove()
    second.remove()
  })

  it('leaves the timers of the other toasts running when a mouse dismisses one', async () => {
    wrapper = mountWithVuetify(Toaster)
    const onClose = vi.fn()
    toast('Older', { duration: 300, onClose })
    toast('Newest', { id: 'newest', duration: null })
    await settle()

    const button = document.querySelector<HTMLElement>('[data-toast-id="newest"] [data-toast-dismiss]')!
    button.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', bubbles: true }))
    button.focus()
    button.click()
    await settle(1500)

    expect(onClose).toHaveBeenCalledWith('timeout')
  })

  it('ends the hover when the hovered toast closes, unless the pointer is then over another toast', async () => {
    wrapper = mountWithVuetify(Toaster)
    const onClose = vi.fn()
    toast('Older', { id: 'older', duration: 300, onClose })
    toast('Middle', { id: 'middle', duration: null })
    toast('Newest', { id: 'newest', duration: null })
    await settle()
    const byId = (id: string) => document.querySelector<HTMLElement>(`[data-toast-id="${id}"]`)!
    const hover = (id: string) => byId(id).dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))

    // The browser fires no pointerleave on an element that leaves the page
    hover('newest')
    toast.dismiss('newest')
    await settle(50)
    hover('middle')
    await settle(1500)
    expect(onClose).not.toHaveBeenCalled()

    toast.dismiss('middle')
    await settle(1800)
    expect(onClose).toHaveBeenCalledWith('timeout')
  })

  it('does not take a finger for a pointer that hovers', async () => {
    wrapper = mountWithVuetify(Toaster)
    const onClose = vi.fn()
    toast('Saved', { duration: 200, onClose })
    await settle()
    toasts()[0]!.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch' }))
    await settle(400)

    expect(onClose).toHaveBeenCalledWith('timeout')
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

  it('pauses the timers and expands the stack while the pointer is over it', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(50)
    wrapper = mountWithVuetify(Toaster, { props: { gap: 10 } })
    const onClose = vi.fn()
    toast('Older', { id: 'older', duration: 500, onClose })
    toast('Newest', { duration: 500 })
    await settle(20)
    const older = document.querySelector<HTMLElement>('[data-toast-id="older"]')!
    const snackbar = older.closest<HTMLElement>('.v-snackbar')!
    expect(snackbar.classList).toContain('v-snackbar--collapsed')

    older.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))
    await settle(2000)
    expect(onClose).not.toHaveBeenCalled()
    expect(snackbar.classList).not.toContain('v-snackbar--collapsed')
    // The newest toast's height and the gap
    expect(snackbar.style.getPropertyValue('--v-snackbar-offset')).toBe('60px')

    older.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }))
    await settle(2000)
    expect(onClose).toHaveBeenCalledWith('timeout')
    vi.restoreAllMocks()
  })

  it('renders toasts with a component by type, and the others with the toast slot', async () => {
    const onClick = vi.fn()
    const Deployment = { props: ['toast', 'dismiss', 'runAction'], template: '<b data-deployment @click="runAction(0, $event)">{{ toast.title }}</b>' }
    wrapper = mountWithVuetify({ components: { Toaster }, setup: () => ({ Deployment }), template: '<Toaster :components="{ deployment: Deployment }"><template #toast="{ toast, dismiss }"><i data-slot @click="dismiss">{{ toast.title }}</i></template></Toaster>' })
    toast('Deployed', { type: 'deployment', actions: [{ label: 'Open', onClick }] })
    toast('Plain')
    await settle(20)

    expect(document.querySelector('[data-deployment]')?.textContent).toBe('Deployed')
    expect(document.querySelector('[data-slot]')?.textContent).toBe('Plain')
    document.querySelector<HTMLElement>('[data-deployment]')!.click()
    expect(onClick).toHaveBeenCalledOnce()
    document.querySelector<HTMLElement>('[data-slot]')!.click()
    await settle(250)
    expect(toasts()).toEqual([])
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

  it('keeps a toast that the collapsed stack hides hidden while it closes', async () => {
    wrapper = mountWithVuetify(Toaster, { props: { visibleToasts: 1 } })
    toast('Older', { id: 'older' })
    toast('Newest')
    await settle()
    const older = document.querySelector<HTMLElement>('[data-toast-id="older"]')!
    expect(older.style.opacity).toBe('0')

    toast.dismiss('older')
    await nextTick()
    await nextTick()
    expect(older.isConnected).toBe(true)
    expect(older.style.opacity).toBe('0')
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
