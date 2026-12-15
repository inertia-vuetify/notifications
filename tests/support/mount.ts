import { mount, type ComponentMountingOptions } from '@vue/test-utils'
import type { Component } from 'vue'
import { createVuetify } from 'vuetify'

export const settle = (ms = 0) => new Promise(resolve => setTimeout(resolve, ms))

/** Mounts a component in the document with Vuetify installed, as overlays teleport to the body */
export function mountWithVuetify<T extends Component>(component: T, options: ComponentMountingOptions<T> = {}) {
  return mount(component as Component, {
    attachTo: document.body,
    ...(options as object),
    global: { plugins: [createVuetify()] },
  })
}
