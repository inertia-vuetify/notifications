<script setup lang="ts">
import { trans, type IconResolverFn, type Toast, type ToastTimer, type ToastTypeLabels, type TranslationValue } from '@inertiaui/notifications-vue'
import { computed, onBeforeUnmount, ref, shallowRef, useAttrs, useSlots, watch, type Component } from 'vue'
import { useDefaults, useDisplay } from 'vuetify'
import { VAvatar, VBtn, VIcon, VProgressCircular, VProgressLinear, VSnackbar } from 'vuetify/components'
import { iconFor, type IconValue, type NotificationIcons } from '../icons'
import { actionHref, format, srOnly, typeLabel } from '../support/text'

defineOptions({ inheritAttrs: false })

// Vuetify gives an overlay its z-index once, when it opens, from the overlays that are open then. The toasts' own
// order must not depend on that, so each toast's style sets it from its place among the toasts of its position: the
// newest is on top. The base is far above what the overlay stack hands out, so a dialog opened later cannot cover a
// toast either. A `z-index` attribute on the Toaster replaces the base.
const Z_INDEX = 100_000

const props = defineProps<{
  toast: Toast
  location: 'top left' | 'top center' | 'top right' | 'bottom left' | 'bottom center' | 'bottom right'
  /** Position in the stack; 0 is the newest toast */
  index: number
  /** Position among all the toasts of this position, closing ones included; 0 is the newest. Unlike `index` it does not change when a toast closes, so a fading toast keeps its paint order */
  order: number
  /** Distance from the edge in pixels while the stack is expanded */
  offset: number
  gap: number
  /** Size of the front toast while the stack is collapsed and this toast sits behind it */
  collapsed?: { width: number; height: number }
  /** Behind the toasts that the collapsed stack shows */
  hidden: boolean
  countdown: boolean
  color?: string
  icons: NotificationIcons
  iconResolver?: IconResolverFn | null
  typeLabels: ToastTypeLabels
  dismissLabel?: TranslationValue
  component?: Component
  timer: (id: string) => ToastTimer | undefined
}>()

const emit = defineEmits<{
  resize: [size: { width: number; height: number }]
  dismiss: [reason: 'user' | 'escape' | 'swipe']
  action: [index: number, event: MouseEvent]
  enter: []
  leave: []
  focusin: [event: FocusEvent]
  focusout: [event: FocusEvent]
}>()

defineSlots<{
  toast?(props: { toast: Toast; dismiss: () => void; runAction: (index: number, event: MouseEvent) => void }): unknown
  icon?(props: { toast: Toast }): unknown
}>()

const slots = useSlots()

const snackbar = ref<InstanceType<typeof VSnackbar>>()
const contentEl = computed<HTMLElement | undefined>(() => snackbar.value?.contentEl)

defineExpose({ focus: () => contentEl.value?.focus() })

let observer: ResizeObserver | undefined

watch(contentEl, (element) => {
  observer?.disconnect()
  if (!element) return

  // Toasts are announced by the Toaster's live regions, with their type and without their buttons
  const content = element.querySelector('.v-snackbar__content')
  content?.removeAttribute('role')
  content?.removeAttribute('aria-live')

  const measure = () => emit('resize', { width: element.offsetWidth, height: element.offsetHeight })
  measure()
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(measure)
    observer.observe(element)
  }
}, { flush: 'post' })

onBeforeUnmount(() => observer?.disconnect())

const label = computed(() => typeLabel(props.toast.type, props.typeLabels))

const icon = computed<IconValue | undefined>(() => {
  const { icon: own_, type } = props.toast
  if (own_ === false) return undefined
  // A component, such as an icon of the application
  if (typeof own_ === 'object' || typeof own_ === 'function') return own_ as IconValue

  const context = (part: string) => ({ component: 'Toaster', part, toast: props.toast })
  if (typeof own_ === 'string') {
    // A name that nothing resolves is left to the application's Vuetify icon set, such as `mdi-rocket`
    return iconFor(own_, context('icon'), props.icons, props.iconResolver) ?? own_
  }

  return iconFor(type, context('type'), props.icons, props.iconResolver)
})

const dismissIcon = computed(() => iconFor('dismiss', { component: 'Toaster', part: 'dismiss', toast: props.toast }, props.icons, props.iconResolver))

const dismissText = computed(() => props.dismissLabel === undefined
  ? trans('toast_dismiss', { title: props.toast.title })
  : format(props.dismissLabel, { title: props.toast.title }))

// The `icon` slot may draw an icon for a toast that has none of its own
const hasPrepend = computed(() => props.toast.icon !== false
  && (!!slots.icon || props.toast.image !== undefined || props.toast.type === 'loading' || icon.value !== undefined))

let escaped = false

/*
 * Escape closes this toast only, not the dialog or menu that is open behind it. Handled while the event travels down,
 * before the snackbar's own handler: Vuetify 4.0 has none, and later versions close without telling the reason.
 */
function onKeydownCapture(event: KeyboardEvent): void {
  if (event.key !== 'Escape') return

  // Also for a toast that cannot be dismissed: Escape in it must not close what is behind it
  event.stopPropagation()
  if (!props.toast.dismissible) return

  event.preventDefault()
  escaped = true
  emit('dismiss', 'escape')
}

const TABBABLE = 'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]'

function onKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Tab') return

  // An open dialog traps focus with a listener on the document, which would pull it out of the toast
  event.stopPropagation()
  if (!event.defaultPrevented && !event.ctrlKey && !event.altKey && !event.metaKey) keepTabInside(event)
}

/*
 * While a dialog is open, Tab goes around inside the toast, as it does inside the dialog: past the last control comes the
 * toast itself. Escape is the way out, so a toast that cannot be dismissed lets Tab leave.
 */
function keepTabInside(event: KeyboardEvent): void {
  const root = contentEl.value
  const active = document.activeElement
  if (!root || !active || !props.toast.dismissible || !document.querySelector('.v-overlay--active[aria-modal="true"]')) return

  const controls = [...root.querySelectorAll<HTMLElement>(TABBABLE)].filter(element => element.tabIndex >= 0
    && !element.matches(':disabled')
    && !element.closest('[inert]')
    // jsdom has no checkVisibility
    && (element.checkVisibility?.({ visibilityProperty: true }) ?? true))

  // By position, as the focused button of a running action is not among the controls
  const atEdge = event.shiftKey
    ? active === root
    : !controls.some(element => active.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)
  if (!atEdge) return

  event.preventDefault()
  const target = event.shiftKey ? controls.at(-1) ?? root : root
  target.focus()
}

// The snackbar closes itself after a swipe
function onModelValue(open: boolean): void {
  if (!open && props.toast.dismissible && !escaped) emit('dismiss', 'swipe')
}

// A toast that replaces this one by its ID shows in the same snackbar
watch(() => props.toast.state, (state) => {
  if (state === 'visible') escaped = false
})

// Share of the close timer that is left, from 100 to 0
const remaining = shallowRef(100)
let frame: number | undefined

function tick(): void {
  const timer = props.timer(props.toast.id)
  remaining.value = timer && timer.duration > 0 ? Math.max(0, Math.min(100, (timer.remaining / timer.duration) * 100)) : 100
  frame = requestAnimationFrame(tick)
}

// A bar that shrinks all the time is motion, which some users turned off
const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

const showsCountdown = computed(() => props.countdown && !reducedMotion && props.toast.duration !== null && props.toast.state === 'visible')

watch(showsCountdown, (shows) => {
  if (frame !== undefined) cancelAnimationFrame(frame)
  frame = undefined
  if (shows && typeof requestAnimationFrame !== 'undefined') tick()
}, { immediate: true })

onBeforeUnmount(() => {
  if (frame !== undefined) cancelAnimationFrame(frame)
})

const dismiss = () => emit('dismiss', 'user')
const runAction = (index: number, event: MouseEvent) => emit('action', index, event)

const attrs = useAttrs()
const { xs } = useDisplay()

// Buttons beside a long text leave it a narrow column, so they get a line of their own
const INLINE_CHARACTERS = 34
const vertical = computed(() => {
  const { actions, description, title } = props.toast
  if (actions.length === 0) return false

  return actions.length > 2 || Boolean(description) || actions.reduce((length, action) => length + action.label.length + 4, title.length) > INLINE_CHARACTERS
})

// Toasts share one width, on a phone that of the screen, so those of an expanded stack line up. A collapsed one has the
// size of the first. The application's own widths win.
const defaults = useDefaults(undefined, 'VSnackbar')
const ownWidth = computed(() => ['width', 'minWidth', 'maxWidth', 'min-width', 'max-width'].some(name => (attrs[name] ?? defaults[name]) !== undefined))
const width = computed(() => (props.collapsed || ownWidth.value ? undefined : xs.value ? '100%' : '400px'))

const contentProps = computed(() => ({
  tabindex: 0,
  role: 'group',
  'aria-busy': props.toast.type === 'loading' || undefined,
  'data-toast-id': props.toast.id,
  'data-toast-type': props.toast.type,
  style: { ...(props.hidden && { opacity: 0, pointerEvents: 'none' as const }), ...(width.value && { width: width.value }) },
  onKeydown,
  onKeydownCapture,
  // A finger does not hover: Safari on iOS drops a tap that expands the stack, and with it the click on a button
  onPointerenter: (event: PointerEvent) => event.pointerType !== 'touch' && emit('enter'),
  onPointerleave: (event: PointerEvent) => event.pointerType !== 'touch' && emit('leave'),
  onFocusin: (event: FocusEvent) => emit('focusin', event),
  onFocusout: (event: FocusEvent) => emit('focusout', event),
}))

const custom = computed(() => props.component ?? null)

/*
 * Only the style carries the high value. The snackbar's own z-index prop stays low: up to Vuetify 4.2 a snackbar is an
 * entry of the overlay stack, and a dialog opened later would be placed above a high prop and cover the toasts.
 */
const zIndex = computed(() => Number(attrs['z-index'] ?? attrs.zIndex) || Z_INDEX)
</script>

<template>
  <VSnackbar
    ref="snackbar"
    v-bind="$attrs"
    :z-index="10000"
    :model-value="toast.state === 'visible'"
    :timeout="-1"
    :location="location"
    :color="color"
    :vertical="vertical"
    :collapsed="collapsed"
    :queue-index="index"
    :queue-gap="gap"
    :style="{ '--v-snackbar-offset': `${offset}px`, zIndex: zIndex - order }"
    :content-props="contentProps"
    @update:model-value="onModelValue"
  >
    <template #default>
      <component :is="custom" v-if="custom" :toast="toast" :dismiss="dismiss" :run-action="runAction" />
      <slot v-else-if="$slots.toast" name="toast" :toast="toast" :dismiss="dismiss" :run-action="runAction" />
      <VProgressLinear
        v-if="showsCountdown"
        :model-value="remaining"
        aria-hidden="true"
        height="3"
        absolute
        location="bottom"
        data-toast-countdown
      />
    </template>

    <template v-if="!custom && !$slots.toast && hasPrepend" #prepend>
      <slot name="icon" :toast="toast">
        <VAvatar v-if="toast.image" :image="toast.image" size="32" />
        <VProgressCircular v-else-if="toast.type === 'loading' && icon === undefined" indeterminate size="24" width="3" />
        <VIcon v-else :icon="icon" />
      </slot>
    </template>

    <template v-if="!custom && !$slots.toast" #title>
      <div class="v-snackbar__title">
        <span v-if="label" :style="srOnly">{{ label }}: </span>{{ toast.title }}<span
          v-if="toast.count > 1"
          data-toast-count
          aria-hidden="true"
          style="opacity: 0.7; margin-inline-start: 6px; font-weight: 400"
        >{{ trans('toast_count', { count: toast.count }) }}</span>
      </div>
    </template>

    <template v-if="!custom && !$slots.toast" #text>
      <div v-if="toast.description" data-toast-description>{{ toast.description }}</div>
      <VProgressLinear
        v-if="toast.progress !== undefined"
        :model-value="toast.progress * 100"
        :aria-label="toast.title"
        rounded
        height="4"
        style="margin-top: 8px"
        data-toast-progressbar
      />
    </template>

    <template v-if="!custom && !$slots.toast && (toast.actions.length > 0 || toast.dismissible)" #actions>
      <VBtn
        v-for="(action, index) in toast.actions"
        :key="index"
        :href="actionHref(action)"
        :target="action.newTab ? '_blank' : undefined"
        :rel="action.newTab ? 'noopener noreferrer' : undefined"
        :loading="toast.pendingAction === index"
        :readonly="toast.pendingAction !== undefined"
        :aria-disabled="toast.pendingAction !== undefined || undefined"
        data-toast-action
        @click="runAction(index, $event)"
      >
        {{ action.label }}
      </VBtn>
      <VBtn
        v-if="toast.dismissible"
        :icon="dismissIcon"
        :aria-label="dismissText"
        size="small"
        density="comfortable"
        data-toast-dismiss
        @click="dismiss"
      />
    </template>
  </VSnackbar>
</template>
