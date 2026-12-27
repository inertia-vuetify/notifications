import {
  groupItems,
  type IconResolverFn,
  type InboxFilter,
  type InboxItem,
  type InboxLabels,
  type InboxState,
  type SnoozeOption,
  type ToastAction,
} from '@inertiaui/notifications-vue'
import { computed, proxyRefs, shallowRef, watch, type Ref } from 'vue'
import { iconFor, type NotificationIcons } from '../icons'
import { translator } from '../support/text'
import { clickTarget, handleListKeydown, holdArrivals, keepFocus, leaveSelectionBar, trackSeen, useNow, whileRendered, type ArrivalHold } from './behavior'
import type { LabelName } from './helpers'

/** The props that the `NotificationCenter` and the `NotificationList` share */
export interface InboxListProps {
  /** Text of the list, in place of the `inbox_` translations; `:count` and `:title` are replaced */
  labels?: Partial<InboxLabels>
  /** Vuetify icons by name, for the `icon` of notifications and for the built-in icons, such as `bell` and `empty` */
  icons?: NotificationIcons
  /** Resolves the icons that `icons` does not have, in place of the global resolver of `setIconResolver()` */
  iconResolver?: IconResolverFn | null
  /** The locale of relative times and numbers; defaults to the browser's */
  locale?: string
  /** Show notifications with the same `InboxMessage::group()` key as one, with a button that shows the others */
  group?: boolean
  /** The snooze times to offer, from the current time, in place of the built-in ones */
  snooze?: (now: Date) => SnoozeOption[]
  /** The highest number the counts show; larger ones show as this number with a plus, such as 99+ */
  maxCount?: number
}

/** The events that the `NotificationCenter` and the `NotificationList` share */
export type InboxListEmits = {
  /** The link of a notification was clicked. Call `event.preventDefault()` to keep the component from opening it. */
  itemClick: [item: InboxItem, event: MouseEvent]
  /** An action of a notification was clicked. Call `event.preventDefault()` to keep the component from running it. */
  action: [item: InboxItem, action: ToastAction<InboxItem>, event: MouseEvent]
}

interface InboxListSource {
  /** The component that shows the list, which icon resolvers receive */
  component: 'NotificationCenter' | 'NotificationList'
  props: Readonly<InboxListProps> & Required<Pick<InboxListProps, 'labels' | 'icons' | 'group' | 'maxCount'>>
  emit: ((event: 'itemClick', ...args: InboxListEmits['itemClick']) => void) & ((event: 'action', ...args: InboxListEmits['action']) => void)
  state: Readonly<Ref<InboxState>>
  filter: () => InboxFilter
  category: () => string | null
  /** Every notification of the list as the store has it now, so a store listener that runs before `state` updates may ask */
  listed: () => readonly InboxItem[]
  /** Whether the list shows, such as while its panel is open. The selection lasts until it changes. */
  active?: () => boolean
  /** The element that keeps the keyboard focus and handles the shortcuts */
  root: Readonly<Ref<HTMLElement | undefined>>
  /** The element that scrolls the list; without one, the page does */
  scroller?: Readonly<Ref<HTMLElement | undefined>>
}

/**
 * What the panel and the page's list have in common, which their header, items and selection bar receive as `list`: the
 * notifications without those held back while the reader scrolled down, the selection, texts and icons, clicks and
 * shortcuts, and marking what was seen.
 */
export function useInboxList({ component, props, emit, state, filter, category, listed, active = () => true, root, scroller }: InboxListSource) {
  const now = useNow(active)
  const t = translator<LabelName>('inbox', () => props.labels)
  const icon = (name: string, part: string, extra: Record<string, unknown> = {}) =>
    iconFor(name, { component, part, ...extra }, props.icons, props.iconResolver)

  // The IDs of the notifications that arrived while the reader scrolled down, which wait behind a button
  const held = shallowRef<readonly string[]>([])
  const items = computed(() => {
    void state.value
    const all = listed()

    return held.value.length > 0 ? all.filter(item => !held.value.includes(item.id)) : all
  })
  const groups = computed(() => groupItems(items.value, props.group))

  const selectedIds = shallowRef<readonly string[]>([])
  const selectedItems = computed(() => items.value.filter(item => selectedIds.value.includes(item.id)))
  const select = (ids: readonly string[]): void => void (selectedIds.value = ids)

  // Before the render that removes the selection bar, whatever emptied the selection
  watch(selectedItems, (selected, before) => {
    if (selected.length === 0 && root.value) leaveSelectionBar(root.value, before.map(item => item.id))
  })

  let arrivals: ArrivalHold | undefined

  // The selection lasts while the same list shows
  watch(() => `${filter()}|${category()}|${active()}|${state.value.selectable}`, () => {
    select([])
    arrivals?.release()
  })

  whileRendered(scroller ?? root, (element) => {
    const stopFocus = keepFocus(root.value ?? element)
    const stopSeen = trackSeen(element, listed, scroller ? element : null)

    arrivals = holdArrivals(element, ids => (held.value = ids), {
      scroller: scroller && element,
      listed: id => listed().some(item => item.id === id),
    })

    return () => {
      stopFocus()
      stopSeen()
      arrivals?.destroy()
      arrivals = undefined
      held.value = []
    }
  })

  return proxyRefs({
    props,
    state,
    filter: computed(filter),
    category: computed(category),
    now,
    t,
    icon,
    held,
    items,
    groups,
    selectedIds,
    selectedItems,
    select,
    showHeld: (): void => arrivals?.reveal(),
    focusRoot: (): void => root.value?.focus({ preventScroll: true }),
    // For the capture phase: it runs before the click reaches the notification, so a listener may prevent it
    onClick(event: MouseEvent): void {
      const target = clickTarget(event, items.value)

      if (target?.action) emit('action', target.item, target.action, event)
      else if (target) emit('itemClick', target.item, event)
    },
    onKeydown(event: KeyboardEvent): void {
      if (root.value) handleListKeydown(event, root.value)
    },
  })
}

export type InboxList = ReturnType<typeof useInboxList>
