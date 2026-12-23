# Plan: Performance milestones

Status: **complete**. Milestones 1–7 done, and 8 closed with no change needed. Taken from a Modern Web Guidance audit in December 2026, ordered by expected impact. `legacy-scan` found no legacy patterns, so these are all findings from a manual review.

## 1. Load images from the server-rendered HTML ✅

**Problem.** `app/components/media/Image.vue` sets `src` and `srcset` only after hydration and an IntersectionObserver callback. `lazy` defaults to `true` and no caller turns it off. The prerendered HTML ships `src=""`, so the browser can't discover the top image (the LCP element) until JavaScript has run, and then it fades in over 1s. The `loading` attribute is also inverted (`lazy ? 'eager' : 'lazy'`), and the fallback `src` is the full-size original.

**Plan.**

- Rebuild `MediaImage` as a thin wrapper around `<NuxtImg>`. Keep its props so the 7 callers barely change.
- Put the real `src`, `srcset` and `sizes` in the SSR HTML. Below-the-fold images use native `loading="lazy"`.
- Add a `priority` prop: eager loading and `fetchpriority="high"`. `BlockComponents` passes it to the first block only, and at most 1–2 images per page get it.
- Keep the blurred placeholder, but don't use `NuxtImg`'s `placeholder` prop. That prop renders only the placeholder on the server and swaps to the main image in `onMounted` through `new Image()`. That's the same problem we have now, and it also ignores `loading="lazy"`. Render the placeholder as a separate layer under the real `<img>` instead, and fade the real image in on `@load`. `NuxtImg` re-emits `load` for images that finished before hydration.
- Show images with no fade when JavaScript is off: the SSR state is visible and only hydration arms the fade, so no `scripting` media query is needed. Skip the fade under `prefers-reduced-motion`.

**Also fixed:** unprefixed `100vw` / `50vw` sizes were read by `@nuxt/image` as a 1px screen, adding useless `1w`/`2w` srcset entries. They're now `xs:100vw` / `xs:50vw`.

**Done when:** the prerendered HTML for a page contains the hero image's `srcset` with `fetchpriority="high"`, images lower on the page use `loading="lazy"`, and the blur-up effect still shows.

## 2. Take Swiper out of every page's bundle ✅

**Problem.** `app/components/ui/Carousel.vue` imported Swiper statically. It is used by `BlockCard`, `BlockCarousel` and `BlockGallery`, and `BlockComponents` references every block, so Swiper shipped in the main entry on every page. `onMounted` then waited a fixed 1000ms before setting it up.

**Done.** `UiCarousel` loads `swiper` and `swiper/modules` with `import()` in `onMounted`, and the `wait(1000)` is gone. A flag stops setup if the component unmounts while the import is in flight. Swiper's core (~64 KB) and modules (~86 KB) are now separate chunks that only load when a carousel mounts, and no prerendered page preloads them.

We chose this over `<LazyBlockGallery>` / `<LazyBlockCarousel>` because `BlockCard` also uses the carousel and cards are on most pages. A native CSS scroll-snap carousel is not planned for now.

## 3. Stop the Gallery loading every slide at once ✅

**Problem.** With `effect: 'fade'`, all slides overlap in the viewport, so every slide's image or video downloaded together. Native `loading="lazy"` doesn't help, since the browser sees every slide as visible.

**Done.** `BlockGallery` renders a slide's media only for the active slide and its neighbours (wrapping, as the gallery loops), and keeps it once rendered so going back doesn't refetch. On an 8-slide gallery, the first load fetches 3 slides, and each step forward fetches one more.

## 4. Lazy-load oEmbed players ✅

**Done.** `server/api/oembed.post.ts` sets `loading="lazy"` on the player iframe next to the `src` rewrite, so YouTube, Vimeo, SoundCloud and Mixcloud players below the fold load only when scrolled near. An autoplaying player below the fold now starts when it comes into view.

## 5. Keep text steady while the web fonts load ✅

**Problem.** All fonts use `font-display: swap` and nothing matched the fallback font's size to the web font, so text reflowed when Magister and American Grotesk arrived. The stacks also ended in `system-ui` after the generic `serif` / `sans-serif`, where it is never used.

**Done.** `app/assets/css/fonts.css` adds metric-matched fallback faces next to the web fonts: `Magister Fallback` (Times New Roman, with its own italic face) and `American Grotesk Fallback` (Arial), using `size-adjust` and ascent/descent overrides. The font stacks in `app.css` list them before the generic family, and `system-ui` is gone. The values were measured by trying `@nuxt/fonts` (fontaine) on the `.woff2` files. We kept them by hand and didn't keep the module: it gave each face's fallback no `font-style`, so the italic metrics overrode the regular ones, and it stripped any hand-written Magister `@font-face` from the bundled CSS. If a font file changes, measure it again.

We dropped the planned `font-size-adjust: from-font`. It measures the first available font, which is the fallback while the web font loads, so it does nothing for the swap. It also computes to a number that children inherit, which would rescale the headings to Magister's proportions.

## 6. Scope `will-change` on card hover ✅

**Problem.** `app/components/card/Media.vue` set `will-change: filter` permanently on every card at `md` and up, keeping a compositor layer alive for each card's media even when nothing was animating. Animating a 20px blur is costly to draw.

**Done.** The `will-change` is dropped rather than moved to hover. The blur starts on the same `:hover` / `:focus` that would have set it, so it would give the browser no head start, and the browser promotes the layer for the transition anyway.

## 7. Move the mobile logo fade to CSS ✅

**Problem.** `app/components/app/CoverLogo.vue` used `useScroll` to update the logo's opacity on every scroll event on mobile, and the fade only began once JavaScript had loaded.

**Done.** On mobile, the logo fades with a scroll-driven animation (`animation-timeline: scroll(root)`, over the first `66.667dvh` of scroll, the same distance as the old `innerHeight / 1.5`) inside `@supports (animation-timeline: scroll())`. Browsers without support fall back to the JavaScript fade: `useScroll` only gets the window as its target when `CSS.supports` fails, so supporting browsers attach no scroll listener. Checked in Chrome: opacity 1 at the top, about 0.5 a third of the way, 0 at two thirds, no inline opacity, and the desktop footer fade still works.

## 8. Background video details (closed, no change)

**Planned:** in `app/components/media/Video.vue`, add `width` and `height` attributes so the layout doesn't shift, and don't autoplay under `prefers-reduced-motion: reduce`.

**Closed without changes.** The layout is already held steady: the wrapper reserves space with CSS `aspect-ratio` (the CMS ratio, or 16:9 until the video's metadata gives its own), and the `<video>` fills it, so `width` / `height` attributes would add nothing. We decided not to make the reduced-motion change. The videos have no play controls, so turning off autoplay would leave those visitors no way to play them. The IntersectionObserver stays, because native `loading="lazy"` on `<video>` is still Chrome and Edge only.

## Optional

- Try `format: 'avif'` with the Storyblok provider and compare file sizes against WebP.

## Deliberately skipped

- **Speculation rules**: Modern Web Guidance advises against them for single-page apps, and `NuxtLink` already prefetches.
- **`content-visibility`**: the pages are too short to benefit.
