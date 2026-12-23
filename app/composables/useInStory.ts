import type { InjectionKey } from 'vue'

const inStoryKey: InjectionKey<boolean> = Symbol('inStory')

// AppStory marks everything rendered inside it. The /stories list stays mounted underneath an open story, so
// components can't tell from the route which of the two they belong to.
export function provideInStory() {
  provide(inStoryKey, true)
}

export function useInStory() {
  return inject(inStoryKey, false)
}

// Whether a route is an open story. app.vue reads the router's current route and pages/stories.vue its own page
// route, which update at different moments, so each passes in the route it means.
export function isStoryRoute(route: { name?: unknown }) {
  return route.name === 'stories-page'
}
