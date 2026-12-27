import { FakeIntersectionObserver } from './intersection'

// What Vuetify's overlays need from a browser and jsdom lacks
globalThis.visualViewport ??= new EventTarget() as VisualViewport

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  addEventListener() {},
  removeEventListener() {},
})) as unknown as typeof matchMedia

globalThis.IntersectionObserver ??= FakeIntersectionObserver as unknown as typeof IntersectionObserver
