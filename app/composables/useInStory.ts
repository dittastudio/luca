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
