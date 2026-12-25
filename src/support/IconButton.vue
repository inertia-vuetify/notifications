<script setup lang="ts">
// An icon button with a tooltip. Attributes go to the `VBtn`, so it also works as the activator of a menu.
import { shallowRef } from 'vue'
import { VBtn, VIcon, VTooltip } from 'vuetify/components'
import type { IconValue } from '../icons'

defineProps<{
  icon: IconValue | undefined
  /** The accessible name */
  label: string
  /** The tooltip, when it is not the accessible name */
  tooltip?: string
  /** The key that presses the button in a list of notifications */
  shortcut?: string
  size: 'x-small' | 'small'
  iconSize?: number
}>()

/*
 * The tooltip mounts when the pointer or the focus first reaches the button: an overlay per button made up 40% of the
 * time a panel with 50 notifications took to open. A `pointerenter` comes before the `mouseenter` and `touchstart` that
 * the tooltip listens to, so it opens by itself, but the first focus is over by then and has to open it.
 */
const tooltipMounted = shallowRef(false)
const tooltipOpen = shallowRef(false)

function onFocus(event: FocusEvent): void {
  if (tooltipMounted.value) return

  tooltipMounted.value = true
  tooltipOpen.value = (event.target as HTMLElement).matches(':focus-visible')
}
</script>

<template>
  <VBtn
    icon
    variant="text"
    :size="size"
    :aria-label="label"
    :aria-keyshortcuts="shortcut"
    @pointerenter="tooltipMounted = true"
    @focus="onFocus"
  >
    <VIcon :icon="icon" :size="iconSize" />
    <VTooltip v-if="tooltipMounted" v-model="tooltipOpen" activator="parent" location="top" :text="(tooltip ?? label) + (shortcut ? ` (${shortcut})` : '')" />
  </VBtn>
</template>
