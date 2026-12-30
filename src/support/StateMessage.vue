<script setup lang="ts">
// A message in place of a list or form: it is empty, or it could not be loaded, with a button to try again
import { VBtn, VEmptyState, VIcon } from 'vuetify/components'
import type { IconValue } from '../icons'

defineProps<{
  icon: IconValue | undefined
  text: string
  /** The label of the button to try again, for a message about a failure */
  retry?: string
}>()

const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <VEmptyState :icon="icon" size="48">
    <template #media>
      <VIcon :color="retry ? 'error' : undefined" />
    </template>
    <template #text>
      <div :role="retry ? 'alert' : undefined" style="margin-top: 12px">{{ text }}</div>
      <!-- Not in the `actions` slot, which sets a color of its own in place of the application's default -->
      <VBtn v-if="retry" variant="tonal" size="small" data-inbox-retry style="margin-top: 16px" @click="emit('retry')">{{ retry }}</VBtn>
    </template>
  </VEmptyState>
</template>
