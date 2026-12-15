import { inboxStore, useNotifications, type InboxState } from '@inertiaui/notifications-vue'
import { onBeforeUnmount, onMounted, shallowRef, type ShallowRef } from 'vue'

/**
 * The state of the notification center, which every component shares. Until the component mounts it is the state the
 * server renders, so the first render in the browser matches the server's HTML.
 */
export function useInboxState(): ShallowRef<InboxState> {
  // Starts the notifications when the application did not, and reads the first page's shared prop, before our hook runs
  useNotifications()

  const state = shallowRef(inboxStore.getServerSnapshot())
  let unsubscribe: (() => void) | undefined

  onMounted(() => {
    unsubscribe = inboxStore.subscribe(() => (state.value = inboxStore.getSnapshot()))
    state.value = inboxStore.getSnapshot()
  })

  onBeforeUnmount(() => unsubscribe?.())

  return state
}
