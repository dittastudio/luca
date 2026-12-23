<script lang="ts" setup>
import type { StoryblokAsset } from '#storyblok-types'

defineOptions({
  inheritAttrs: false,
})

interface Props {
  asset: StoryblokAsset
  ratio?: string | number
  sizes: string
  alt?: string
  priority?: boolean
}

const { asset, ratio, sizes, alt, priority = false } = defineProps<Props>()

const attrs = useAttrs()
const image = ref<{ imgEl: HTMLImageElement | null } | null>(null)

// idle: shown as the browser loads it (SSR HTML, before hydration)
// pending: hidden after hydration because it hadn't loaded yet, waiting to fade in
// loaded: visible, placeholder fading out
const state = ref<'idle' | 'pending' | 'loaded'>('idle')

const src = computed(() => storyblokImageUrlUpdate(asset.filename))

const size = computed(() => {
  const { width, height } = storyblokImageDimensions(asset.filename)
  const ratioFormat =
    ratio && validAspectRatio(ratio)
      ? calculateAspectRatio(ratioDimensions(ratio).width, ratioDimensions(ratio).height)
      : calculateAspectRatio(width, height)

  return ratioDimensions(ratioFormat)
})

const placeholder = computed(() =>
  storyblokImage(asset.filename, {
    width: size.value.width,
    height: size.value.height,
    quality: 10,
  }),
)

const loading = computed(() => (priority ? undefined : 'lazy'))

const imgAttrs = computed(() => {
  const { class: _class, ...rest } = attrs

  return rest
})

const onSettled = () => {
  state.value = 'loaded'
}

onMounted(() => {
  const el = image.value?.imgEl

  if (!el) {
    return
  }

  if (el.complete) {
    state.value = 'loaded'
    return
  }

  // The image that matters most should show the moment it arrives, not fade in
  if (!priority) {
    state.value = 'pending'
  }
})
</script>

<template>
  <div
    class="media-image"
    :class="[attrs.class, `media-image--${state}`]"
  >
    <img
      v-if="!priority"
      class="media-image__placeholder"
      :src="placeholder"
      :width="size.width"
      :height="size.height"
      :loading="loading"
      alt=""
      aria-hidden="true"
    />

    <NuxtImg
      ref="image"
      v-bind="imgAttrs"
      class="media-image__asset"
      :src="src"
      :width="size.width"
      :height="size.height"
      :sizes="sizes"
      :alt="alt ?? asset.alt ?? ''"
      :loading="loading"
      :fetchpriority="priority ? 'high' : undefined"
      @load="onSettled"
      @error="onSettled"
    />
  </div>
</template>

<style scoped>
@reference "@/assets/css/app.css";

.media-image {
  --transition-duration: 1s;

  isolation: isolate;
  position: relative;

  overflow: hidden;
  display: block;

  width: 100%;
  height: inherit;
}

.media-image__placeholder {
  pointer-events: none;

  position: absolute;
  inset: 0;

  width: 100%;
  height: 100%;
  object-fit: cover;

  filter: blur(8px);

  .media-image--loaded & {
    opacity: 0;
    transition: opacity calc(var(--transition-duration) * 2) var(--ease-out) calc(var(--transition-duration) / 2);
  }
}

.media-image__asset {
  position: relative;
  z-index: 1;

  display: block;

  width: 100%;
  height: inherit;
  object-fit: cover;

  .media-image--pending & {
    opacity: 0;
  }

  .media-image--loaded & {
    transition: opacity var(--transition-duration) var(--ease-out);
  }
}

@media (prefers-reduced-motion: reduce) {
  .media-image__placeholder,
  .media-image__asset {
    transition: none !important;
  }
}
</style>
