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
  size: 'x-small' | 'small' | number
  iconSize?: number
  /** With a paler icon, for buttons that repeat in every notification */
  quiet?: boolean
}>()

/*
 * The tooltip mounts when the pointer or the focus first reaches the button: an overlay per button made up 40% of the
 * time a panel with 50 notifications took to open. Vue renders between two listeners of a browser event, so the tooltip
 * listens in time to open by itself: `pointerenter` comes before `mouseenter` and `touchstart`, and the capture phase of
 * `focus` before the listener that Vuetify adds.
 */
const tooltipMounted = shallowRef(false)
</script>

<template>
  <VBtn
    icon
    variant="text"
    :size="size"
    :aria-label="label"
    :aria-keyshortcuts="shortcut"
    @pointerenter="tooltipMounted = true"
    @focus.capture="tooltipMounted = true"
  >
    <VIcon :icon="icon" :size="iconSize" :style="quiet ? { opacity: 'var(--v-medium-emphasis-opacity)' } : undefined" />
    <!-- Not over what the button opened -->
    <VTooltip v-if="tooltipMounted" :disabled="$attrs['aria-expanded'] === 'true'" activator="parent" location="top" :text="(tooltip ?? label) + (shortcut ? ` (${shortcut})` : '')" />
  </VBtn>
</template>
