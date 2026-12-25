# The API reference's list as a page of the site: the implementer's report

Written on 2026-12-24, on `repo/site-api-list-1` from `a5ad17cef`, for #1080 and [`repo:RD-242`](../decisions/RD-242.md), against the [plan](site-api-list-plan.md). Every reading is in Chromium, on the source of `b1da4de54`, without #1066, which wasn't on `main` yet.

## What changed

- **`/api/`** is `src/pages/api/index.astro`, in a new section `api` with the label _API_. Its three cards take their names and lines from `readPackages()`.
- **The cards** are `src/cards/LinkCards.astro` with `src/styles/link-cards.styles.css`. Get started's _Next_ uses the same component, and its class `next-cards` is now `link-cards`.
- **The icons** are `widgets`, `extension` and `crop_square`, which the font already holds.
- **`navigationLinks`** is in the `typedoc.json` of core, box-quad and drag. The link is in every HTML file that Typedoc writes: 146 of core, 10 of box-quad and 79 of drag.
- **`docs-smoke`** finds the sections by their addresses under the base in the built `api/index.html`, stops when there are none, and fails a section whose page has no link to `/api/`. `/api/` itself comes from `sitemap.xml`.
- **`docs-api.ts`** is deleted, with its two calls. `api.mdx` links the component pages.

## One addition to the plan

**The index also gets the packages' names without their scope.** Pagefind indexes `@ydinjs/box-quad` as one word. Get started has _box-quad_ as a word of its own, so a search for it found Get started alone, and AL2 failed. The introduction now has the names in an attribute that Pagefind reads, `data-pagefind-index-attrs`. Nothing of it is drawn, but a search result's excerpt can show the names.

## Readings

- **The site's rows:** `api`, `output`, `home`, `chrome` and `search`. The first run had 217 of 218, with AL2 failing as above. After the addition, `api`, `output` and `search` pass, 24 of 24. `home` and `chrome` weren't run again, because the addition is two attributes of `/api/`'s introduction.
- **`docs-build` and `docs-smoke`:** 409 of 409 pages pass, with `api/core/` and `api/box-quad/` as the sections.
- **The root's `typecheck`** passes, read before the addition, and the site's own passes after it.

## Witnesses

Each alone. For the site's rows, a fresh build and `api.node.test.ts`.

| Mutation | What fails |
| --- | --- |
| core's card removed | AL1, the links |
| core's card leads to `/api/box-quad/` | AL1, the links |
| The page without its section | AL2 |
| The names without their scope not indexed | AL2 |
| The old pattern for the sections in `docs-smoke` | `docs-smoke` stops: the list links no section |
| `.docs/api/box-quad` removed | `docs-smoke`: `api/`, `api/box-quad/` and Storybook's _Reference/API_ |
| `navigationLinks` taken out of core's `typedoc.json`, and its pages built again | `docs-smoke`: `api/core/`, no link to `/api/` |

The directory was removed from the output in place of taking box-quad out of the recipe's project list, which leaves the same output.

## Owed and not read

- Firefox and WebKit, which CI runs.
- Typedoc's narrow layouts. The plan's [readings](checks/typedoc-links.txt) have them.

## After the feature proof

Written on 2026-12-25, for the [feature proof](../reviews/site-api-list-1/feature-proof-claude.md) of `1a0582f72`, with `main` at `6933cd4c3` merged. Both findings are repaired.

- **`reviewer-1`:** `api.mdx` sends a reader to the component pages for a playground, the variants, the tokens and the accessibility notes, and to Storybook's pages for the tables of each element's attributes, slots, CSS parts, CSS custom properties and events. Each of the 57 elements is named in a Storybook page, and each component's page there has the tables.
- **`reviewer-2`:** the comment in `api.styles.css` says that the word is wider than the heading's box, in Chromium and Firefox. In Chromium at 320px, _reference_ is 283px wide at the display size and 220px with the rule, and the box is 272px. Firefox's figure is the reviewer's. No row reads the rule, which is the architect's choice.
- **The description** that #1066 requires is the page's first sentence, `description={SUBJECT}`.

**Run on the merged source, in Chromium:** `docs-build`, `docs-smoke` with 409 of 409 pages, and the site's `api`, `descriptions`, `output`, `chrome` and `search`, 123 of 123 tests.
