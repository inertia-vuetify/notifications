import type { HttpRequestConfig, Page } from '@inertiajs/core'
import { defineComponent, type DefineComponent } from 'vue'

interface Reply {
  props?: Record<string, unknown>
  flash?: Record<string, unknown>
  page?: Partial<Page>
}

export const Home = defineComponent({ render: () => null }) as DefineComponent

// Fake Laravel backend for the real Inertia router: every request renders Home with the reply for its path
export const server = {
  replies: new Map<string, Reply>(),
  requests: [] as string[],
  // Requests such as 'get /' that wait until release()
  hold: (_request: string) => false as boolean,
  held: [] as Array<() => void>,
  release() {
    this.hold = () => false
    this.held.splice(0).forEach(resolve => resolve())
  },
}

export function pageFor(url: string, reply: Reply = {}, initial: Partial<Page> = {}): Page {
  return {
    component: 'Home',
    url,
    version: '',
    props: { errors: {}, ...reply.props },
    flash: reply.flash ?? {},
    clearHistory: false,
    encryptHistory: false,
    ...reply.page,
    ...initial,
  } as Page
}

export const client = {
  async request(config: HttpRequestConfig) {
    const path = new URL(config.url, window.location.href).pathname
    const request = `${config.method} ${path}`
    server.requests.push(request)
    if (server.hold(request)) {
      await new Promise<void>(resolve => server.held.push(resolve))
    }

    // Laravel redirects form submissions back to the page
    const url = config.method === 'get' ? path : '/'
    return {
      status: 200,
      headers: { 'x-inertia': 'true', 'content-type': 'application/json' },
      data: JSON.stringify(pageFor(url, server.replies.get(path))),
    }
  },
}


export const settle = () => new Promise(resolve => setTimeout(resolve, 0))

export function resetServer(): void {
  server.replies.clear()
  server.requests.length = 0
  server.release()
}
