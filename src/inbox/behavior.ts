import { inboxStore, type InboxItem, type ToastAction } from '@inertiaui/notifications-vue'
import { onBeforeUnmount, shallowRef, watch, type Ref, type ShallowRef } from 'vue'

/*
 * How lists of notifications behave, after the internal controllers of @inertiaui/notifications-vue (MIT, © Pascal
 * Baljet). Notifications are found by the `data-inbox-item` and `data-inbox-id` of their elements, so custom items
 * count too.
 */

/** The current time, which ticks every minute while `active`, so relative times stay current */
export function useNow(active: () => boolean = () => true): ShallowRef<number> {
  const now = shallowRef(Date.now())
  let timer: ReturnType<typeof setInterval> | undefined

  const stop = (): void => {
    clearInterval(timer)
    timer = undefined
  }

  if (typeof window !== 'undefined') {
    watch(active, (value) => {
      stop()
      if (!value) return

      now.value = Date.now()
      timer = setInterval(() => (now.value = Date.now()), 60_000)
    }, { immediate: true })

    onBeforeUnmount(stop)
  }

  return now
}

/** Runs `setup` whenever the element is rendered, and what it returns once the element left or the component unmounts */
export function whileRendered<T extends HTMLElement>(element: Readonly<Ref<T | null | undefined>>, setup: (element: T) => () => void): void {
  let cleanup: (() => void) | undefined

  watch(element, (current) => {
    cleanup?.()
    cleanup = current ? setup(current) : undefined
  }, { flush: 'post', immediate: true })

  onBeforeUnmount(() => cleanup?.())
}

const SHORTCUTS: Record<string, 'next' | 'previous' | 'read' | 'archive' | 'snooze' | 'select' | 'open'> = {
  j: 'next',
  arrowdown: 'next',
  k: 'previous',
  arrowup: 'previous',
  u: 'read',
  e: 'archive',
  h: 'snooze',
  x: 'select',
  enter: 'open',
}

const CONTROLS = {
  read: '[data-inbox-toggle-read]',
  archive: '[data-inbox-toggle-archive]',
  snooze: '[data-inbox-snooze]',
  select: '[data-inbox-select] input, input[data-inbox-select]',
  open: '[data-inbox-link]',
}

/**
 * Keyboard triage: J and K, or the arrow keys on a notification, move between notifications. On the focused
 * notification, U marks it as read or unread, E archives it, H snoozes it, X selects it, and Enter opens it.
 */
export function handleListKeydown(event: KeyboardEvent, root: HTMLElement): void {
  const shortcut = SHORTCUTS[event.key.toLowerCase()]
  const target = event.target instanceof HTMLElement ? event.target : null

  if (
    !shortcut
    || !target
    || event.defaultPrevented
    || event.ctrlKey
    || event.metaKey
    || event.altKey
    || target.closest('input:not([type="checkbox"]), textarea, select, [contenteditable]:not([contenteditable="false"]), [role="tab"], [role="menu"]')
  ) {
    return
  }

  const items = [...root.querySelectorAll<HTMLElement>('[data-inbox-item]')]
  const current = target.closest<HTMLElement>('[data-inbox-item]')
  const index = current ? items.indexOf(current) : -1

  // Enter and the arrow keys keep their usual meaning on buttons and links
  if ((shortcut === 'open' || event.key.startsWith('Arrow')) && target !== current && target !== root) return

  if (shortcut === 'next' || shortcut === 'previous') {
    const next = items[shortcut === 'next' ? index + 1 : index - 1]
    if (next) {
      event.preventDefault()
      // A key that moved focus must not reach the menu around the list, which has arrow keys of its own
      event.stopPropagation()
      next.focus()
    }

    return
  }

  // The first notification of a thread contains the others, whose controls are not its own
  const control = [...current?.querySelectorAll<HTMLElement>(CONTROLS[shortcut]) ?? []].find(element => element.closest('[data-inbox-item]') === current)
  if (!control) return

  event.preventDefault()
  control.click()
}

/**
 * Keeps keyboard focus in a list when the focused notification leaves it, such as when it was archived: focus moves to
 * the same notification when it rendered anew, else to the next one, the previous one, or the list.
 */
export function keepFocus(root: HTMLElement): () => void {
  let focused: { id: string, order: string[] } | undefined

  const itemOf = (id: string): HTMLElement | null => root.querySelector<HTMLElement>(`[data-inbox-item][data-inbox-id="${CSS.escape(id)}"]`)
  const ids = (): string[] => Array.from(root.querySelectorAll<HTMLElement>('[data-inbox-item]'), item => item.dataset.inboxId ?? '')

  const track = (): void => {
    const active = document.activeElement
    const id = active instanceof HTMLElement && root.contains(active) ? active.closest<HTMLElement>('[data-inbox-item]')?.dataset.inboxId : undefined

    focused = id === undefined ? undefined : { id, order: ids() }
  }

  const onFocusOut = (event: FocusEvent): void => {
    const target = event.target as Node

    // The user moved focus out of the list, rather than its notification leaving the page
    if (!(event.relatedTarget instanceof Node && root.contains(event.relatedTarget))) {
      queueMicrotask(() => {
        if (target.isConnected && !root.contains(document.activeElement)) focused = undefined
      })
    }
  }

  const observer = typeof MutationObserver === 'function'
    ? new MutationObserver(() => {
        const active = document.activeElement

        if (focused && (active === null || active === document.body)) {
          const { id, order } = focused
          const index = order.indexOf(id)
          const next = [id, ...order.slice(index + 1), ...order.slice(0, index).reverse()].map(itemOf).find(item => item !== null)

          ;(next ?? root).focus({ preventScroll: next === undefined })
        }

        track()
      })
    : undefined

  root.addEventListener('focusin', track)
  root.addEventListener('focusout', onFocusOut)
  observer?.observe(root, { childList: true, subtree: true })

  return () => {
    root.removeEventListener('focusin', track)
    root.removeEventListener('focusout', onFocusOut)
    observer?.disconnect()
  }
}

/**
 * Moves keyboard focus from the selection bar, which is about to leave the page, to the first notification that was
 * selected. When that one leaves as well, such as when it was archived, `keepFocus` moves focus on. Focus from a mouse
 * stays where it is, because moving it could scroll the list.
 */
export function leaveSelectionBar(root: HTMLElement, selected: readonly string[]): void {
  if (!root.querySelector('[data-inbox-selection] :focus-visible')) return

  const items = [...root.querySelectorAll<HTMLElement>('[data-inbox-item]')]
  // Those in a collapsed thread are not on the page
  const first = items.find(item => selected.includes(item.dataset.inboxId ?? ''))

  ;(first ?? root).focus({ preventScroll: first === undefined })
}

/** The notification, and its action, that a click opens or runs: a click on its link or on one of its actions */
export function clickTarget(event: Pick<Event, 'target'>, items: readonly InboxItem[]): { item: InboxItem, action?: ToastAction<InboxItem> } | undefined {
  const target = event.target instanceof Element ? event.target : null
  const control = target?.closest('[data-inbox-link], [data-inbox-action]')
  const id = control?.closest<HTMLElement>('[data-inbox-item]')?.dataset.inboxId
  const item = id === undefined ? undefined : items.find(candidate => candidate.id === id)

  if (!control || !item) return undefined
  if (!control.hasAttribute('data-inbox-action')) return { item }

  const index = control.getAttribute('data-inbox-action')
  const action = index ? item.actions[Number(index)] : undefined

  return action ? { item, action } : undefined
}

export interface ArrivalHold {
  /** Shows the held notifications at the top of the list, scrolls to them, and focuses the first one */
  reveal(): void
  /** Forgets the held notifications and scrolls back to the top, such as when another list shows */
  release(): void
  destroy(): void
}

/**
 * Holds the notifications that arrive while the reader has scrolled down the list, so it does not move under them.
 * `onChange` receives the IDs of the held notifications, which the list leaves out and counts on a button. `scroller`
 * is the element that scrolls the list, or without one, the page.
 */
export function holdArrivals(
  list: HTMLElement,
  onChange: (held: readonly string[]) => void,
  { scroller, listed }: { scroller?: HTMLElement, listed: (id: string) => boolean },
): ArrivalHold {
  let held: string[] = []

  const update = (next: string[]): void => {
    held = next
    onChange(next)
  }

  const target: HTMLElement | Window = scroller ?? window
  const scrolled = (): boolean => (scroller ? scroller.scrollTop > 0 : list.getBoundingClientRect().top < 0)

  const stopListening = inboxStore.onArrival((item) => {
    const shown = list.querySelector(`[data-inbox-id="${CSS.escape(item.id)}"]`) !== null

    if (scrolled() && listed(item.id) && !shown && !held.includes(item.id)) update([...held, item.id])
  })

  // A held notification that left the list, such as one that another session archived, is no longer held
  const stopWatching = inboxStore.subscribe(() => {
    const next = held.filter(listed)
    if (next.length < held.length) update(next)
  })

  const onScroll = (): void => {
    if (!scrolled() && held.length > 0) update([])
  }

  target.addEventListener('scroll', onScroll, { passive: true })

  return {
    reveal() {
      if (scroller) scroller.scrollTop = 0
      else window.scrollBy({ top: list.getBoundingClientRect().top })

      update([])
      requestAnimationFrame(() => list.querySelector<HTMLElement>('[data-inbox-item]')?.focus({ preventScroll: true }))
    },
    release() {
      if (scroller) scroller.scrollTop = 0
      if (held.length > 0) update([])
    },
    destroy() {
      stopListening()
      stopWatching()
      target.removeEventListener('scroll', onScroll)
    },
  }
}

/** How long a notification stays at least half visible before it counts as seen, in milliseconds */
const SEEN_AFTER = 1000
/** How long to collect seen notifications before saving them together, in milliseconds */
const SEEN_BATCH_DELAY = 250

/**
 * Marks the notifications in `list` that the user saw as seen: each `[data-inbox-item]` with `data-seen="false"` that
 * stayed at least half visible in `root`, the list's scroller or with `null` the page, for a second. A hidden list,
 * such as in a closed panel, shows nothing, so nothing in it counts as seen.
 */
export function trackSeen(list: HTMLElement, items: () => readonly InboxItem[], root: HTMLElement | null = list): () => void {
  if (typeof IntersectionObserver !== 'function' || typeof MutationObserver !== 'function') return () => {}

  const timers = new Map<HTMLElement, ReturnType<typeof setTimeout>>()
  const observed = new Set<HTMLElement>()
  let pending: string[] = []
  let batch: ReturnType<typeof setTimeout> | undefined

  const report = (): void => {
    batch = undefined
    const ids = pending
    const seenItems = items().filter(item => ids.includes(item.id))
    pending = []

    if (seenItems.length > 0) void inboxStore.batch('seen', seenItems)
  }

  const stopTiming = (element: HTMLElement): void => {
    clearTimeout(timers.get(element))
    timers.delete(element)
  }

  const seen = (element: HTMLElement): void => {
    timers.delete(element)
    const id = element.dataset.inboxId
    if (id === undefined || element.dataset.seen !== 'false' || !element.isConnected) return

    visibility.unobserve(element)
    observed.delete(element)
    pending.push(id)
    batch ??= setTimeout(report, SEEN_BATCH_DELAY)
  }

  const visibility = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const element = entry.target as HTMLElement
      // A notification taller than the list never shows by half
      const fillsHalf = entry.rootBounds !== null && entry.intersectionRect.height >= entry.rootBounds.height / 2

      if (entry.isIntersecting && (entry.intersectionRatio >= 0.5 || fillsHalf)) {
        timers.set(element, timers.get(element) ?? setTimeout(() => seen(element), SEEN_AFTER))
      } else {
        stopTiming(element)
      }
    }
  }, { root, threshold: [0, 0.5, 1] })

  const sync = (): void => {
    for (const element of observed) {
      if (!element.isConnected || element.dataset.seen !== 'false') {
        visibility.unobserve(element)
        observed.delete(element)
        stopTiming(element)
      }
    }

    for (const element of list.querySelectorAll<HTMLElement>('[data-inbox-item][data-seen="false"]')) {
      if (!observed.has(element)) {
        observed.add(element)
        visibility.observe(element)
      }
    }
  }

  const changes = new MutationObserver(sync)
  changes.observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-seen'] })
  sync()

  return () => {
    changes.disconnect()
    visibility.disconnect()
    timers.forEach(timer => clearTimeout(timer))

    if (batch !== undefined) {
      clearTimeout(batch)
      report()
    }
  }
}

/** Calls `onReached` when the element at the end of a list scrolls into view, 160 pixels ahead */
export function watchEnd(sentinel: Element, root: Element | null, onReached: () => void): () => void {
  if (typeof IntersectionObserver !== 'function') return () => {}

  const observer = new IntersectionObserver((entries) => {
    if (entries.some(entry => entry.isIntersecting)) onReached()
  }, { root, rootMargin: '0px 0px 160px 0px' })

  observer.observe(sentinel)

  return () => observer.disconnect()
}
