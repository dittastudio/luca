# Plan: Storyblok schema as code

Status: **not started**. This is a plan to scope later, separate from the Vite+ move.

## Goal

Define LUCA's Storyblok components in TypeScript in this repo, the way the-loft does, instead of editing them in the Storyblok UI and pulling them down. Changes to the schema then get reviewed in PRs, can be diffed and rolled back, and the app's types come from the same source as the schema.

## How the-loft does it

- `@storyblok/schema` (`defineBlock`, `defineField`) with one file per block in `.storyblok/schema/blocks/` and one per folder in `.storyblok/schema/folders/`. Every block is registered in `.storyblok/schema/schema.ts`.
- `schema.ts` also exports the app's types through a `#storyblok-schema` alias. Components type their props as `Block<'block_name'>`.
- Scripts: `sb:schema-validate` → `sb:schema-diff` (dry run) → `sb:schema-push` (`--no-write-components`), plus `sb:schema-rollback` and `sb:migrations-*` for content migrations. A push writes changesets and reports into `.storyblok/`.
- Pushing changes the shared space, so nobody pushes without confirming first.

## Where LUCA is today

- Components are edited in the Storyblok UI (space `285210`). `npm run dev` pulls them with `sb:components` and generates types with `sb:types` (`storyblok types generate --strict`) into `.storyblok/`. The app imports those types through `#storyblok-components` and `#storyblok-types` (26 files under `app/` and `server/`).
- Blocks are rendered dynamically by `app/components/block/Components.vue`. the-loft uses an explicit `v-if` per block instead. That's a separate choice; it isn't needed for schema as code.
- There are 22 components:
  - Root: `page`, `settings`, `block_split`
  - Blocks: `block_button`, `block_card`, `block_card_editorial`, `block_carousel`, `block_gallery`, `block_media`, `block_menus`, `block_player`, `block_shopify_collection`, `block_text`, `block_text_columns`
  - Nested pieces: `image_video`, `link`, `link_group`, `link_list`, `menu`, `seo`, `slide`, `theme`
- Field types used: text (24), boolean (17), option (13), bloks (9), asset (8), richtext (7), multilink (4), textarea, tab, multiasset.
- `block_shopify_collection` is in the schema but has no Vue component. Decide whether to keep it or delete it before transcribing.

## Proposed approach

1. **Transcribe 1:1 and don't rename.** the-loft prefixes small pieces with `element_*`, but renaming a LUCA component (for example `link` → `element_link`) needs a content migration across every story that uses it. Keep the current names and settings exactly, so the first push is a no-op.
2. **Scaffold.** Add `@storyblok/schema`, run `storyblok schema init --space 285210`, and add the `sb:schema-*` scripts with LUCA's space id. Lint `.storyblok/schema/` but keep ignoring generated output: narrow the `lint.ignorePatterns` in `vite.config.ts` to the generated folders.
3. **Write the definitions**, one file per component, checked against `.storyblok/components/285210/components.json` (field order, required flags, option lists, whitelists on `bloks` fields, the `tab` field, folders and groups from `groups.json`).
4. **Prove it's a no-op.** Run `sb:schema-validate`, then `sb:schema-diff` against the live space. The diff must be empty, or contain only changes we understand and accept, before anything is pushed. This is the safety gate.
5. **Switch the types.** Export `Block<'name'>` types from `schema.ts`, add the `#storyblok-schema` alias, and move the 26 files over from the generated types. Then remove `sb:components` and `sb:types` from `npm run dev` and stop committing the pulled `components.json` and generated `.d.ts` files.
6. **Change the workflow.** From then on, schema changes happen only in code. Tell anyone who edits components in the Storyblok UI, because UI edits will drift from the repo and the next push will overwrite them.

## Risks

- **This is the live production space.** A wrong push can hide fields or break content in the visual editor. Mitigations: the step 4 dry-run gate, `sb:schema-rollback`, and taking a fresh `components.json` backup right before the first push.
- **Drift during the work.** If someone edits components in the UI while the transcription is in progress, pull again and diff before pushing.
- **Type differences.** Hand-written schema types may not match what `types generate --strict` produced (optional vs required fields, option unions), so expect some type fixes in components. `vp check` will find them.

## Rough size and milestones

Medium sized. 22 small components is mostly careful transcription. The risk is in the push, not the code.

1. Scaffold, plus definitions for the 3 root components and `seo` and `theme`, then dry-run diff.
2. The remaining blocks and nested pieces, then dry-run diff (must be empty).
3. Switch the types (step 5) and get `vp check` passing.
4. First push (confirm first), then update `CLAUDE.md` and remove the pull/generate scripts.

## Decisions to make first

- Keep or delete `block_shopify_collection`?
- Keep the current component names (recommended), or rename to the-loft's `block_*` / `element_*` convention with content migrations?
- Also switch `block/Components.vue` to the-loft's explicit dispatch, or leave it?
