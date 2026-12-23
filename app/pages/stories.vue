<script lang="ts" setup>
import type { Page } from '#storyblok-components'

const route = useRoute()
const isStoryOpen = computed(() => isStoryRoute(route))

definePageMeta({
  // Stories open as an overlay on top of /stories (a child route that inherits this meta), so keep the list's
  // scroll position when opening, closing or switching between stories.
  scrollToTop: (to, from) => {
    const isStories = (path: string) => path === '/stories' || path.startsWith('/stories/')
    return !(isStories(to.path) && isStories(from.path))
  },
})

const story = await useStory<Page>('/stories')
const { title, description, image } = story.value.content.seo?.[0] ?? {}
const imageOptions = { width: 1200, height: 630, format: 'jpg', smart: true, quality: 90 }

useSeoMeta({
  title: title ?? story.value.name,
  description,
  ogTitle: title ?? story.value.name,
  ogDescription: description,
  ogImage: storyblokImage(image?.filename, imageOptions) || null,
  ogImageWidth: imageOptions.width,
  ogImageHeight: imageOptions.height,
  ogType: 'website',
})
</script>

<template>
  <AppTheme
    v-if="story"
    :themes="story.content.themes"
  >
    <AppStory :is-open="isStoryOpen">
      <Transition
        name="fade"
        mode="out-in"
      >
        <div
          v-if="isStoryOpen"
          :key="route.fullPath"
        >
          <Suspense>
            <NuxtPage :page-key="(route) => route.fullPath" />
          </Suspense>
        </div>
      </Transition>
    </AppStory>

    <PageCover
      v-if="story.content.cover_message"
      :message="story.content.cover_message"
    />

    <BlockComponents :content="story.content" />
  </AppTheme>
</template>
