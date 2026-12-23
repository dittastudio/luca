<script lang="ts" setup>
import type { SwiperOptions } from 'swiper/types'
import type { BlockGallery, Slide } from '#storyblok-components'

interface Props {
  block: BlockGallery
  priority?: boolean
}

const { block, priority = false } = defineProps<Props>()
const currentSlide = ref(1)

// Fade stacks every slide in the viewport, so lazy loading alone would fetch them all at once.
// Render media only for the active slide and its neighbours, and keep it once rendered so going back doesn't refetch.
const renderedSlides = ref(new Set<number>())

const setCurrentSlide = (slide: number) => {
  currentSlide.value = slide
}

// Also re-run when the slide count changes, e.g. a slide added in the Visual Editor
watch(
  [currentSlide, () => block.items?.length ?? 0],
  ([slide, count]) => {
    if (!count) {
      return
    }

    const index = slide - 1

    for (const offset of [-1, 0, 1]) {
      renderedSlides.value.add((index + offset + count) % count)
    }
  },
  { immediate: true },
)

const getMediaDimensions = (slide: Slide) => {
  if (validAspectRatio(slide.ratio)) {
    return ratioDimensions(slide.ratio!)
  }

  if (slide.media?.filename && storyblokAssetType(slide.media.filename) === 'image') {
    return storyblokImageDimensions(slide.media.filename)
  }

  return { width: 0, height: 0 }
}

const swiperOptions: SwiperOptions = {
  effect: 'fade',
  loop: Boolean(block.items?.length),
  keyboard: {
    enabled: true,
  },
}
</script>

<template>
  <div
    v-editable="block"
    class="block-gallery relative overflow-hidden h-dvh after:absolute after:right-0 after:bottom-0 after:left-0 after:w-[calc(100%-var(--app-outer-gutter)*2)] after:mx-auto after:opacity-20 after:border-b after:border-current"
  >
    <UiCarousel
      v-if="block.items"
      :slides="block.items"
      :pagination="false"
      :options="swiperOptions"
      @current-slide="setCurrentSlide"
    >
      <template #slide="{ slide, index }">
        <div
          class="wrapper h-full py-(--app-header-height) bg-(--app-background-color) md:pt-[calc(var(--app-header-height)/1.5)] md:pb-[calc(var(--app-header-height)*0.85)]"
        >
          <div
            v-if="slide?.media?.filename && renderedSlides.has(index)"
            class="block-gallery__media-container h-full w-full flex items-center justify-center"
            :style="{
              '--media-w': getMediaDimensions(slide).width || undefined,
              '--media-h': getMediaDimensions(slide).height || undefined,
            }"
          >
            <MediaImage
              v-if="storyblokAssetType(slide.media.filename) === 'image'"
              class="block-gallery__media rounded-xs"
              :asset="slide.media"
              :priority="priority && index === 0"
              sizes="
                xs:100vw
                md:50vw
                lg:50vw
                xl:50vw
                2xl:50vw
                3xl:50vw
              "
            />

            <MediaVideo
              v-else-if="storyblokAssetType(slide.media.filename) === 'video'"
              :asset="slide.media"
              :ratio="slide.ratio"
              :has-audio="slide.has_audio"
              :active="currentSlide === index + 1"
              class="block-gallery__media rounded-xs"
            />
          </div>
        </div>
      </template>
    </UiCarousel>

    <h5
      v-if="block.items"
      class="type-body-large wrapper py-(--app-outer-gutter) absolute right-0 bottom-0 left-0 flex gap-4 bg-(--app-background-color) md:gap-8"
    >
      <span
        v-if="block.items?.length > 1"
        class="shrink-0"
      >
        {{ currentSlide }} / {{ block.items?.length }}
      </span>

      <span v-if="block.items?.[currentSlide - 1]?.caption">
        {{ block.items?.[currentSlide - 1]?.caption }}
      </span>
    </h5>
  </div>
</template>

<style scoped>
@reference "@/assets/css/app.css";

.block-gallery__media-container {
  container-type: size;
}

.block-gallery__media {
  && {
    width: min(100cqw, 100cqh * var(--media-w, 16) / var(--media-h, 9));
    height: min(100cqh, 100cqw * var(--media-h, 9) / var(--media-w, 16));
  }
}
</style>
