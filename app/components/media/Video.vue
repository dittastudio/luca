<script lang="ts" setup>
import type { StoryblokAsset } from '#storyblok-types'
import { useIntersectionObserver } from '@vueuse/core'

interface Props {
  asset: StoryblokAsset
  ratio?: string | number
  hasAudio?: boolean
  active?: boolean
}

const { asset, ratio = 'auto', hasAudio = false, active = true } = defineProps<Props>()

defineOptions({ inheritAttrs: false })

const video = ref<HTMLVideoElement | null>(null)
const isIntersecting = ref(false)
const seen = ref(false)
const muted = ref(true)
const loaded = ref(false)
// the video's own ratio, read from its metadata, for when no ratio is set
const intrinsicRatio = ref<number | null>(null)
const src = computed(() => (seen.value ? (asset?.filename ?? '') : ''))
const isMuted = computed(() => !hasAudio || muted.value || !active || !seen.value)
const shouldPlay = computed(() => seen.value && active && isIntersecting.value && !!src.value)

// Storyblok video URLs carry no dimensions, so reserve 16:9 until the metadata says otherwise
const aspectRatio = computed(() => {
  if (typeof ratio === 'number') {
    return `${ratio}`
  }

  const { width, height } = ratioDimensions(ratio)

  if (width && height) {
    return `${width} / ${height}`
  }

  return `${intrinsicRatio.value ?? 16 / 9}`
})

const onLoadedMetadata = () => {
  if (video.value?.videoWidth && video.value.videoHeight) {
    intrinsicRatio.value = video.value.videoWidth / video.value.videoHeight
  }
}

const onSettled = () => {
  loaded.value = true
}

// shared by both <video> elements, which differ only in ref and muted.
// Static boolean attributes are '' to match what the template compiler emits.
const videoProps = computed(() => ({
  class: 'media-video__asset',
  src: src.value,
  playsinline: '',
  autoplay: '',
  loop: '',
  onLoadedmetadata: onLoadedMetadata,
  onLoadeddata: onSettled,
  onError: onSettled,
}))

useIntersectionObserver(
  video,
  ([entry]) => {
    isIntersecting.value = entry?.isIntersecting ?? false
  },
  { rootMargin: '50% 0px 50% 0px', threshold: 0 },
)

watch(
  isIntersecting,
  (value) => {
    if (value) {
      seen.value = true
    }
  },
  { immediate: true },
)

// post flush: read readyState after the new src is on the element, which resets it for a swapped video
watch(
  src,
  () => {
    loaded.value = (video.value?.readyState ?? 0) >= HTMLMediaElement.HAVE_CURRENT_DATA
  },
  { flush: 'post' },
)

watchEffect(
  () => {
    if (!video.value) {
      return
    }

    if (shouldPlay.value) {
      // autoplay can be rejected (e.g. low-power mode); the video just stays paused
      video.value.play().catch(() => {})
    } else if (!video.value.paused) {
      video.value.pause()
      muted.value = true
    }
  },
  { flush: 'post' },
)
</script>

<template>
  <div
    v-if="asset"
    v-bind="$attrs"
    class="media-video"
    :class="{ 'media-video--loaded': loaded }"
    :style="{ aspectRatio }"
    :aria-busy="!loaded"
  >
    <UiMuteToggle
      v-if="hasAudio"
      class="size-full"
      :muted="muted"
      @toggle="muted = !muted"
    >
      <video
        ref="video"
        v-bind="videoProps"
        :muted="isMuted"
      />
    </UiMuteToggle>

    <video
      v-else
      ref="video"
      v-bind="videoProps"
      muted
    />
  </div>
</template>

<style scoped>
@reference "@/assets/css/app.css";

.media-video {
  --transition-duration: 1s;

  isolation: isolate;
  position: relative;

  overflow: hidden;
  display: block;

  width: 100%;
  height: 100%;

  /* Sits behind the video in the wrapper's isolated stacking context, so the video needs no z-index of its own
     and can't cover the mute toggle button */
  &::before {
    content: '';
    pointer-events: none;

    position: absolute;
    z-index: -1;
    inset: 0;

    background-color: --alpha(var(--app-text-color) / 8%);

    animation: media-video-pulse 2s var(--ease-smooth) infinite alternate;
  }

  &.media-video--loaded::before {
    opacity: 0;
    animation: none;
    transition: opacity calc(var(--transition-duration) * 2) var(--ease-out) calc(var(--transition-duration) / 2);
  }
}

.media-video__asset {
  display: block;

  width: 100%;
  height: 100%;
  object-fit: cover;

  opacity: 0;

  .media-video--loaded & {
    opacity: 1;
    transition: opacity var(--transition-duration) var(--ease-out);
  }
}

@keyframes media-video-pulse {
  from {
    opacity: 0.4;
  }

  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .media-video::before {
    animation: none;
  }

  .media-video::before,
  .media-video__asset {
    transition: none !important;
  }
}
</style>
