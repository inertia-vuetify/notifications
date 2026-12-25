import { mount, type ComponentMountingOptions } from '@vue/test-utils'
import type { Component } from 'vue'
import { createVuetify } from 'vuetify'
import { vi } from 'vitest'

/**
 * Lets timers of up to `ms` run, without waiting for them under `vi.useFakeTimers()`. At least a millisecond passes: Vue
 * drops an event as old as the listener it reaches.
 */
export const settle = async (ms = 0): Promise<void> => {
  if (vi.isFakeTimers()) await vi.advanceTimersByTimeAsync(Math.max(ms, 1))
  else await new Promise(resolve => setTimeout(resolve, ms))
}

/** Mounts a component in the document with Vuetify installed, as overlays teleport to the body */
export function mountWithVuetify<T extends Component>(component: T, options: ComponentMountingOptions<T> = {}) {
  return mount(component as Component, {
    attachTo: document.body,
    ...(options as object),
    global: { plugins: [createVuetify()] },
  })
}
