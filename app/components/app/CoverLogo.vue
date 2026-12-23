<script lang="ts" setup>
import { useIntersectionObserver, useScroll } from '@vueuse/core'
import IconLucaLogo from '@/assets/icons/luca-logo.svg'

const isMd = useAtMedia(getMediaQuery('md'))

const isHidden = ref(false)

const footer = ref<HTMLElement | null>(null)

// The mobile fade is a CSS scroll-driven animation. Browsers without it fall back to tracking scroll here.
const needsScrollFallback = ref(false)

const { y, measure } = useScroll(() => (needsScrollFallback.value ? window : null))

onMounted(() => {
  if (!CSS.supports('animation-timeline: scroll()')) {
    needsScrollFallback.value = true
    measure()
  }

  footer.value = document.querySelector('footer')

  if (!footer.value || !isMd.value) return

  useIntersectionObserver(
    footer.value,
    ([target]) => {
      if (!target) return

      isHidden.value = target.isIntersecting
    },
    {
      rootMargin: '0px 0px 25% 0px',
      threshold: 0,
    },
  )
})

const fallbackStyles = computed(() => {
  if (!needsScrollFallback.value || isMd.value) return undefined

  const scrollThreshold = window.innerHeight / 1.5
  const opacityValue = Math.max(0, Math.min(1, 1 - y.value / scrollThreshold))

  return { opacity: opacityValue }
})
</script>

<template>
  <div
    class="app-cover-logo sticky top-0 -mt-(--app-cover-logo-height) z-(--app-layer-one) flex items-center justify-center w-full h-(--app-cover-logo-height) text-white pointer-events-none transition-opacity duration-300 ease-smooth max-md:drop-shadow-lg"
    :class="{
      'opacity-100': !isHidden,
      'opacity-0': isHidden,
    }"
  >
    <IconLucaLogo
      class="app-cover-logo__logo w-(--app-logo-responsive-width) h-auto"
      :style="fallbackStyles"
    />
  </div>
</template>

<style scoped>
@reference "@/assets/css/app.css";

.app-cover-logo__logo {
  @variant max-md {
    @supports (animation-timeline: scroll()) {
      animation: app-cover-logo-fade-out linear both;
      animation-timeline: scroll(root);
      animation-range: 0 66.667dvh;
    }
  }
}

@keyframes app-cover-logo-fade-out {
  to {
    opacity: 0;
  }
}
</style>
