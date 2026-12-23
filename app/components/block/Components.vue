<script lang="ts" setup>
import type { Page } from '#storyblok-components'

interface Props {
  content: Page
}

const { content } = defineProps<Props>()

const route = useRoute()
const isHome = computed(() => ['/', '/home'].includes(route.path))
const inStory = useInStory()

// The /stories list stays mounted under an open story; only the story's first block gets priority then.
const isPriority = (index: number) => index === 0 && (inStory || !isStoryRoute(route))
</script>

<template>
  <div
    class="block-components"
    :class="{ 'block-components--home': isHome, 'block-components--story': inStory }"
  >
    <section
      v-for="(block, index) in content.blocks"
      :key="block._uid"
      class="block-components__item"
      :class="`block-components__item--${block.component}`"
    >
      <BlockButton
        v-if="block.component === 'block_button'"
        :block="block"
      />

      <BlockCard
        v-else-if="block.component === 'block_card'"
        :block="block"
        :priority="isPriority(index)"
      />

      <BlockCardEditorial
        v-else-if="block.component === 'block_card_editorial'"
        :block="block"
        :priority="isPriority(index)"
      />

      <BlockCarousel
        v-else-if="block.component === 'block_carousel'"
        :block="block"
        :priority="isPriority(index)"
      />

      <BlockGallery
        v-else-if="block.component === 'block_gallery'"
        :block="block"
        :priority="isPriority(index)"
      />

      <BlockMedia
        v-else-if="block.component === 'block_media'"
        :block="block"
        :priority="isPriority(index)"
      />

      <BlockMenus
        v-else-if="block.component === 'block_menus'"
        :block="block"
        :priority="isPriority(index)"
      />

      <BlockPlayer
        v-else-if="block.component === 'block_player'"
        :block="block"
      />

      <BlockSplit
        v-else-if="block.component === 'block_split'"
        :block="block"
        :priority="isPriority(index)"
      />

      <BlockText
        v-else-if="block.component === 'block_text'"
        :block="block"
      />

      <BlockTextColumns
        v-else-if="block.component === 'block_text_columns'"
        :block="block"
      />

      <div
        v-if="(block as any).connecting_line"
        class="block-components__line"
      >
        <UiConnection />
      </div>
    </section>
  </div>
</template>

<style scoped>
@reference "@/assets/css/app.css";

.block-components__item {
  --_spacing: --spacing(30);

  padding-block-start: var(--_spacing);
}

.block-components__item:not(.block-components__item--block_text):first-child {
  --_spacing: --spacing(6);
}

.block-components__item .block-components__line,
.block-components__item:has(.block-components__line) + .block-components__item {
  padding-block-start: --spacing(16);
}

.block-components__item--block_text + .block-components__item--block_button,
.block-components__item--block_gallery + .block-components__item--block_text_columns {
  --_spacing: --spacing(16);
}

.block-components__item--block_carousel + .block-components__item--block_carousel {
  --_spacing: clamp(80px, 65.9155px + 3.7559vw, 120px);
}

.block-components__item--block_card + .block-components__item--block_card,
.block-components__item--block_card + .block-components__item--block_card_editorial,
.block-components__item--block_card + .block-components__item--block_media,
.block-components__item--block_card_editorial + .block-components__item--block_card_editorial,
.block-components__item--block_card_editorial + .block-components__item--block_card,
.block-components__item--block_card_editorial + .block-components__item--block_media,
.block-components__item--block_media + .block-components__item--block_card,
.block-components__item--block_media + .block-components__item--block_card_editorial,
.block-components__item--block_media + .block-components__item--block_media {
  --_spacing: --spacing(30);

  @variant md {
    --_spacing: 15.75vw;
  }

  @variant 3xl {
    --_spacing: --spacing(60);
  }
}

.block-components__item:last-child {
  padding-block-end: --spacing(24);

  @variant md {
    padding-block-end: --spacing(30);
  }
}

.block-components--home .block-components__item:first-child {
  --_max-width: 100vw;

  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-block-start: calc(-1 * var(--app-header-height));

  @variant max-md {
    min-height: var(--app-cover-logo-height);
    padding-block: var(--app-header-height);

    & + .block-components__item {
      padding-block-start: --spacing(16);
    }
  }

  @variant md {
    padding-block-start: max(
      calc((var(--app-cover-logo-height) / 2) - (0.212 * (var(--_max-width) - (var(--app-outer-gutter) * 2)))),
      --spacing(12)
    );
  }

  @variant 3xl {
    --_max-width: var(--breakpoint-3xl);
  }
}

.block-components--home .block-components__item:not(:first-child) {
  position: relative;
  z-index: var(--app-layer-two);
}

.app-story .block-components--story {
  & .block-components__item:first-child {
    --_spacing: calc(var(--app-header-height) + --spacing(6));

    @variant md {
      --_spacing: var(--app-header-height);
    }
  }

  & .block-components__item--block_gallery:first-child {
    --_spacing: 0;
  }

  & .block-components__item--block_gallery:last-child {
    padding-block-end: 0;
  }
}
</style>
