<script lang="ts">
import type { Toast } from '@inertiaui/notifications-vue'

/** The props of a component in the Toaster's `components` prop, which renders the toasts of one type */
export interface ToastComponentProps {
  toast: Toast
  /** Closes the toast, as its dismiss button does */
  dismiss: () => void
  /** Runs an action of the toast. Pass the click event, so a modified click on a link opens it in a new tab. */
  runAction: (index: number, event: MouseEvent) => void
}
</script>

<script setup lang="ts">
import {
  trans,
  useToasts,
  type IconResolverFn,
  type ToastPosition,
  type ToastTypeLabels,
  type TranslationValue,
} from '@inertiaui/notifications-vue'
import { computed, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch, type Component } from 'vue'
import type { NotificationIcons } from '../icons'
import { announcement, hotkeyLabel, matchesHotkey, own, srOnly } from '../support/text'
import ToastSnackbar from '../toaster/ToastSnackbar.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    position?: ToastPosition
    /** Shows only the toasts whose `toaster` option has this name */
    name?: string
    /** The accessible name of the toast region, in place of the `toaster_label` translation */
    label?: string
    /** The accessible name of each dismiss button; `:title` is replaced with the toast's title */
    dismissLabel?: TranslationValue
    /** `KeyboardEvent.code` values and modifier names that focus the newest toast. Pass `[]` to disable. */
    hotkey?: readonly string[]
    /** The words screen readers hear before a toast's title, in place of the `toast_type_` translations */
    typeLabels?: ToastTypeLabels
    /** How many toasts show in the collapsed stack */
    visibleToasts?: number
    /** Show every toast at full height instead of stacking them */
    expand?: boolean
    /** Show a bar that counts down the time left on timed toasts */
    progress?: boolean
    /** Vuetify icons by name, for the `icon` option of toasts, for toast types, and for `dismiss` */
    icons?: NotificationIcons
    /** Resolves the icons that `icons` does not have, in place of the global resolver of `setIconResolver()` */
    iconResolver?: IconResolverFn | null
    /** Components that render the toasts of a type in place of the default content, keyed by the type */
    components?: Record<string, Component>
    /** Vuetify colors by toast type. Types without one use the snackbar's own color. */
    colors?: Record<string, string>
    /** Pixels between stacked toasts */
    gap?: number
  }>(),
  {
    position: 'bottom-right',
    name: undefined,
    label: undefined,
    dismissLabel: undefined,
    hotkey: () => ['F8'],
    typeLabels: () => ({}),
    visibleToasts: 3,
    expand: false,
    progress: false,
    icons: () => ({}),
    iconResolver: undefined,
    components: () => ({}),
    colors: () => ({}),
    gap: 8,
  },
)

defineSlots<{
  /** Replaces the content of each toast */
  toast?(props: { toast: Toast; dismiss: () => void; runAction: (index: number, event: MouseEvent) => void }): unknown
  /** Replaces the icon of each toast */
  icon?(props: { toast: Toast }): unknown
}>()

const DEFAULT_COLORS: Record<string, string> = { success: 'success', info: 'info', warning: 'warning', error: 'error' }
const POSITIONS: readonly ToastPosition[] = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right']

const { toasts, dismiss, pause, resume, timer, runAction } = useToasts(() => props.name)

const mounted = shallowRef(false)

// Toasts by the position they show at, newest first, so keyboard users reach the newest toast first
const groups = computed(() => {
  const byPosition = new Map<ToastPosition, Toast[]>()
  for (const toast of [...toasts.value].reverse()) {
    if (toast.state === 'queued') continue
    const position = toast.position ?? props.position
    byPosition.set(position, [...(byPosition.get(position) ?? []), toast])
  }

  return POSITIONS.filter(position => byPosition.has(position)).map(position => ({ position, toasts: byPosition.get(position)! }))
})

const colorOf = (toast: Toast) => own(props.colors, toast.type) ?? own(DEFAULT_COLORS, toast.type)
const locationOf = (position: ToastPosition) => position.replace('-', ' ') as 'top left'

// Sizes of the rendered toasts, for stacking them
const sizes = reactive(new Map<string, { width: number; height: number }>())

watch(toasts, (current) => {
  const ids = new Set(current.map(toast => toast.id))
  for (const id of sizes.keys()) {
    if (!ids.has(id)) sizes.delete(id)
  }
})

// Positions whose stack the pointer is over, and whether a toast has focus
const hovered = reactive(new Set<ToastPosition>())
const focused = shallowRef(false)
const leaveTimers = new Map<ToastPosition, ReturnType<typeof setTimeout>>()
let hoveredToast: { id: string, position: ToastPosition } | undefined

function onEnter(position: ToastPosition, id: string): void {
  hoveredToast = { id, position }
  clearTimeout(leaveTimers.get(position))
  hovered.add(position)
  pause('hover')
}

function onLeave(position: ToastPosition): void {
  // Moving between two toasts of a stack crosses the gap between them
  clearTimeout(leaveTimers.get(position))
  leaveTimers.set(position, setTimeout(() => {
    hovered.delete(position)
    if (hovered.size === 0) resume('hover')
  }, 300))
}

// A browser fires no pointerleave on a toast that leaves the page. When another toast moves under the pointer, its
// pointerenter keeps the hover.
watch(groups, (current) => {
  if (!hoveredToast) return

  const { id, position } = hoveredToast
  if (current.some(group => group.position === position && group.toasts.some(toast => toast.id === id && toast.state === 'visible'))) return

  hoveredToast = undefined
  onLeave(position)
})

// The toast that has focus, to move focus on when it closes, and where focus was before it came to the toasts
let focusedId: string | undefined
let returnFocus: HTMLElement | null = null

// Whether the user last used a mouse or pen, rather than a key or a finger
let usedPointer = false

function onInput(event: Event): void {
  usedPointer = event instanceof PointerEvent && event.pointerType !== 'touch'
}

const ownToast = (element: Element | null): string | undefined => {
  const id = element?.closest<HTMLElement>('[data-toast-id]')?.dataset.toastId

  // Another toaster's toast is outside this one: each toaster pauses its own timers
  return id !== undefined && toasts.value.some(toast => toast.id === id) ? id : undefined
}

function onFocusin(toast: Toast, event: FocusEvent): void {
  if (event.relatedTarget instanceof HTMLElement && !event.relatedTarget.closest('[data-toast-id]')) returnFocus = event.relatedTarget
  focusedId = toast.id
  focused.value = true
  pause('focus')
}

function onFocusout(event: FocusEvent): void {
  if (event.relatedTarget instanceof Element && ownToast(event.relatedTarget) !== undefined) return

  // The user moved focus elsewhere, so a toast that closes later does not send it back. When the window loses focus, the
  // toast stays the active element and gets its focus back.
  if (document.activeElement !== event.target) returnFocus = null
  leaveFocus()
}

function leaveFocus(): void {
  focusedId = undefined
  focused.value = false
  resume('focus')
}

watch(() => groups.value.length, (length) => {
  if (length > 0) return

  // The last toast closed under the pointer or with focus, so no leave or focusout follows
  leaveTimers.forEach(clearTimeout)
  hovered.clear()
  resume('hover')
  leaveFocus()
})

const isExpanded = (position: ToastPosition) => props.expand || focused.value || hovered.has(position)

interface Placement {
  toast: Toast
  index: number
  order: number
  offset: number
  collapsed?: { width: number; height: number }
  hidden: boolean
}

const placements = computed(() => groups.value.map((group) => {
  const expanded = isExpanded(group.position)
  const live = group.toasts.filter(toast => toast.state === 'visible')
  const front = live[0] ? sizes.get(live[0].id) : undefined
  let offset = 0

  const items = group.toasts.map((toast, order): Placement => {
    // A closing toast keeps its place while it fades, behind the toasts in front of it, without holding one in the stack
    const index = live.filter(other => group.toasts.indexOf(other) < order).length
    const placement: Placement = {
      toast,
      index,
      order,
      offset,
      collapsed: !expanded && index > 0 && front?.height ? front : undefined,
      hidden: !expanded && index >= props.visibleToasts,
    }
    if (toast.state === 'visible') offset += (sizes.get(toast.id)?.height ?? 0) + props.gap

    return placement
  })

  // Vuetify paints the snackbar that mounted last on top, so the newest goes last
  return { position: group.position, items: items.reverse() }
}))

const items = ref(new Map<string, { focus: () => void }>())

function setItem(id: string, instance: unknown): void {
  if (instance) items.value.set(id, instance as { focus: () => void })
  else items.value.delete(id)
}

const newestVisible = (): Toast | undefined => [...toasts.value].reverse().find(toast => toast.state === 'visible')

// When the focused toast closes, however it closed, focus moves to the newest toast left, or back to where it was
watch(toasts, (current) => {
  if (focusedId === undefined || current.some(toast => toast.id === focusedId && toast.state === 'visible')) return

  const closed = focusedId
  const target = returnFocus
  leaveFocus()
  // Unless the user already moved focus elsewhere
  if (document.activeElement !== document.body && ownToast(document.activeElement) !== closed) return

  // A mouse keeps the stack expanded by hovering it. Focus in the next toast would pause the timers after it left.
  const next = usedPointer ? undefined : newestVisible()
  if (next) items.value.get(next.id)?.focus()
  else if (target?.isConnected) target.focus({ preventScroll: true })
}, { flush: 'post' })

function onHotkey(event: KeyboardEvent): void {
  if (!matchesHotkey(event, props.hotkey)) return

  // The newest toast, wherever it shows
  const newest = newestVisible()
  if (!newest) return

  event.preventDefault()
  items.value.get(newest.id)?.focus()
}

/*
 * Screen readers hear each toast once, and again when its content changes. They ignore text that is added in the moment
 * its live region appears, and text that is replaced right away, so messages wait for the region and are read together.
 */
const REGION_DELAY = 150
const BATCH_DELAY = 50
const CLEAR_DELAY = 1000

const polite = shallowRef('')
const assertive = shallowRef('')
const announced = new Map<string, number>()
const messages = { polite: [] as string[], assertive: [] as string[] }
let regionReadyAt = Infinity
let announceTimer: ReturnType<typeof setTimeout> | undefined
let clearTimer: ReturnType<typeof setTimeout> | undefined

function clearRegions(): void {
  polite.value = ''
  assertive.value = ''
}

function announceMessages(): void {
  announceTimer = undefined
  clearTimeout(clearTimer)
  clearTimer = setTimeout(clearRegions, CLEAR_DELAY)

  for (const [region, texts] of [[polite, messages.polite], [assertive, messages.assertive]] as const) {
    if (texts.length === 0) continue
    // Emptied first, so the same text is announced again. The other region keeps its text.
    if (region.value === '') region.value = texts.splice(0).join(' ')
    else region.value = ''
  }

  scheduleAnnouncement()
}

function scheduleAnnouncement(): void {
  if (!mounted.value || messages.polite.length + messages.assertive.length === 0) return
  announceTimer ??= setTimeout(announceMessages, Math.max(regionReadyAt - Date.now(), BATCH_DELAY))
}

watch(toasts, (current) => {
  for (const toast of current) {
    if (toast.state !== 'visible' || announced.get(toast.id) === toast.revision) continue
    announced.set(toast.id, toast.revision)
    messages[toast.politeness ?? (toast.type === 'error' ? 'assertive' : 'polite')].push(announcement(toast, props.typeLabels))
  }

  const ids = new Set(current.map(toast => toast.id))
  for (const id of announced.keys()) {
    if (!ids.has(id)) announced.delete(id)
  }

  scheduleAnnouncement()
}, { immediate: true })

const regionLabel = computed(() => {
  const name = props.label ?? trans('toaster_label')
  return props.hotkey.length > 0 ? trans('toaster_label_with_hotkey', { label: name, hotkey: hotkeyLabel(props.hotkey) }) : name
})

onMounted(() => {
  mounted.value = true
  regionReadyAt = Date.now() + REGION_DELAY
  scheduleAnnouncement()
  window.addEventListener('keydown', onHotkey)
  window.addEventListener('keydown', onInput, true)
  window.addEventListener('pointerdown', onInput, true)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onHotkey)
  window.removeEventListener('keydown', onInput, true)
  window.removeEventListener('pointerdown', onInput, true)
  clearTimeout(announceTimer)
  clearTimeout(clearTimer)
  leaveTimers.forEach(clearTimeout)
})
</script>

<template>
  <template v-for="group in placements" :key="group.position">
    <ToastSnackbar
      v-for="item in group.items"
      :key="item.toast.id"
      :ref="(instance: unknown) => setItem(item.toast.id, instance)"
      v-bind="$attrs"
      :toast="item.toast"
      :location="locationOf(group.position)"
      :index="item.index"
      :order="item.order"
      :offset="item.offset"
      :gap="props.gap"
      :collapsed="item.collapsed"
      :hidden="item.hidden"
      :countdown="props.progress"
      :color="colorOf(item.toast)"
      :icons="props.icons"
      :icon-resolver="props.iconResolver"
      :type-labels="props.typeLabels"
      :dismiss-label="props.dismissLabel"
      :component="own(props.components, item.toast.type)"
      :timer="timer"
      @resize="sizes.set(item.toast.id, $event)"
      @dismiss="dismiss(item.toast.id, $event)"
      @action="(index, event) => runAction(item.toast.id, index, event)"
      @enter="onEnter(group.position, item.toast.id)"
      @leave="onLeave(group.position)"
      @focusin="onFocusin(item.toast, $event)"
      @focusout="onFocusout"
    >
      <template v-if="$slots.toast" #toast="slotProps">
        <slot name="toast" v-bind="slotProps" />
      </template>
      <template v-if="$slots.icon" #icon="slotProps">
        <slot name="icon" v-bind="slotProps" />
      </template>
    </ToastSnackbar>
  </template>

  <Teleport v-if="mounted" to="body">
    <div role="region" :aria-label="regionLabel" :data-toaster="props.name ?? ''" :style="srOnly">
      <div role="status" aria-live="polite" aria-atomic="true">{{ polite }}</div>
      <div aria-live="assertive" aria-atomic="true">{{ assertive }}</div>
    </div>
  </Teleport>
</template>
