// jsdom has no layout, so nothing intersects until a test says so with scrollIntoView()
const observers = new Set<FakeIntersectionObserver>()

export class FakeIntersectionObserver {
  readonly elements = new Set<Element>()

  constructor(readonly callback: IntersectionObserverCallback) {
    observers.add(this)
  }

  observe(element: Element) { this.elements.add(element) }
  unobserve(element: Element) { this.elements.delete(element) }
  disconnect() { observers.delete(this) }
  takeRecords() { return [] }
}

/** Tells the observers of the element that it shows in full, or not at all */
export function scrollIntoView(element: Element, visible = true): void {
  const rect = { height: visible ? 100 : 0 }
  const entry = { target: element, isIntersecting: visible, intersectionRatio: visible ? 1 : 0, intersectionRect: rect, rootBounds: { height: 500 } }

  for (const observer of [...observers]) {
    if (observer.elements.has(element)) observer.callback([entry as unknown as IntersectionObserverEntry], observer as unknown as IntersectionObserver)
  }
}
