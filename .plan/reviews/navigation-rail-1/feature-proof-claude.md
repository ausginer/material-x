# PR #525 — feature proof of `mx-navigation-rail`, collapsed and expanded (`repo:RD-105`, #521)

**Files read at:** `7dfd4fb90`, the head of PR #525 (`material-x/navigation-rail-1`), from `origin`, checked out detached in slot h. The branch starts at `138bb965a` on `main`. It didn't change during the review.

**Subject:**

- [`repo:RD-105`](../../decisions/RD-105.md), the decision, on [`repo:RD-99`](../../decisions/RD-99.md);
- [the plan](../../navigation-rail-1/navigation-rail-plan.md), with its required properties R1 to R17 and its visual rows V1 to V4;
- [the implementer's report](../../navigation-rail-1/navigation-rail-report.md), its deviations and its `checks/`;
- the change from `138bb965a` to `7dfd4fb90`: 48 files;
- the four baselines that PR #526 proposes into the branch, at `02b153d7e`, and the owner's observation on them.

The browsers are Playwright's Chromium, Firefox and WebKit, headless, on Linux.

**Verdict: findings.** The rail meets RD-105 in the three engines for its surface, its landmark, its layout by context, its header, its items, its keyboard order and its transition. `verify` fails on the head: Firefox fails two R15 rows, and the element is correct there (reviewer-1). Three findings concern the rows, one concerns the element, two need the architect, and one is a nit:

- reviewer-1 (B): R15's tenth row and its row back fail in Firefox, in CI and locally, while the rail does transition;
- reviewer-2 (B): R15's reduced-motion row passes without the reduced-motion rule in Firefox;
- reviewer-3 (A): a rail whose page inline size is past `.maximum` becomes that wide when it collapses, before it shrinks;
- reviewer-4 (B): R16's row passes when the rail can't be scrolled by its user;
- reviewer-5 (A, for the architect): an expanded item's large badge covers its label (the owner's observation on #526);
- reviewer-6 (B, for the architect): the menu's `menu_open` icon isn't mirrored right to left, in V3 and in the documented handler;
- reviewer-7 (B): the documentation's placement snippet moves the page's content at once, while the rail's width transitions;
- reviewer-8 (C): one line of the item's JSDoc is 105 characters long.

## `verify`

Run [47432223718](https://github.com/ausginer/material-x/actions/runs/47432223718) on `7dfd4fb90` (`pull_request`). `7dfd4fb90` changes only `RD-105.md`, but every job ran.

- passed: `scope`, `static`, `system-deps` (3), `docs`, `measurements` and **`webkit`**: 6596 passed, 7 expected fail, 315 skipped;
- skipped: `records` and `deploy`;
- **`chromium` failed:** 4 failed, 8231 passed, 16 skipped. The 4 failures are V1 to V4: no reference screenshot exists yet. The `baselines` run 47432172520 proposed them as PR #526, which isn't merged. Every other row passed, and the bar's four visual rows passed against their existing baselines, which R17 asks.
- **`firefox` failed:** 2 failed, 6614 passed, 1 expected fail, 301 skipped. The task prompt says that Firefox passed. It didn't: `navigation-rail.browser.test.ts` failed _should be between the two widths at a tenth of the transition, with horizontal items_ and _should run the transition back when expanded is removed_, each with `TypeError: can't access property "pause", transition is undefined` (reviewer-1).
- **The affected files in CI's `firefox` and `webkit` jobs:** in each engine, `navigation-rail.spec.browser.test.ts` (119), `navigation-rail-reduced-motion.browser.test.ts`, `navigation-item.browser.test.ts`, `navigation-item-reduced-motion.browser.test.ts`, `navigation-bar.browser.test.ts`, `navigation-bar.spec.browser.test.ts`, `traits-baseline.browser.test.ts` and `preflight-restore.browser.test.ts` passed. `navigation-rail.browser.test.ts` passed in WebKit and failed reviewer-1's 2 rows in Firefox. `axe.browser.test.ts` runs in Chromium only.
- **`verify` failed** on the head, so nothing is accepted until a run on a later head passes.

## Readings

1. **The affected files, unmutated, in Chromium** ([transcript](checks/unmutated.txt)): `tests/navigation/` (7 files, the visual file aside), `axe.browser.test.ts`, `traits-baseline.browser.test.ts`, `preflight-restore.browser.test.ts`, and the four node files `support/visual-contracts.node.test.ts`, `package-entries.node.test.ts`, `manifest-exports.node.test.ts` and `preflight-restore.node.test.ts`: 14 files, 466 of 466 passed. The visual file runs in CI only.

   `navigation-rail.browser.test.ts` also ran three times alone in Firefox. Each run failed reviewer-1's two rows, as CI did.

2. **Mutations, repeated in the three engines.** [`mutate.py`](mutate.py) applied each mutation to `packages/material-x/src`, ran the rail's spec, browser and reduced-motion files, `navigation-item.browser.test.ts` and the [R15 probe](r15-probe.browser.test.ts) in one engine, and restored the file with `git checkout` ([transcript](checks/mutations.txt)). The probe is R15's tenth row and row back with the rail's style read before `expanded` changes. In Firefox, reviewer-1's two rows fail without a mutation. The table leaves them out of the Firefox cells and counts the probe's rows in their place.

   | Mutation | Property | Chromium | Firefox | WebKit |
   | --- | --- | --- | --- | --- |
   | W1: the rail renders no package (`main.css.ts`) | R1–R9 | 111: the record's 109, and the probe's 2 | the same 111 | the same 111 |
   | W2: the context delivers the provider's `layout` attribute | R11 | 16: R11's 3, R5's 12, R8's expanded row | the same 16 | the same 16 |
   | W3: `align-items: start` on the expanded default slot | R5, R7 | 10: R5's widths, R7's 4 rows past the indicator, and the 2 clicks | the same 10 | the same 10 |
   | W4: the inset at 16px | R5, R3 | 16: R5's 8 and R3's 8 FAB rows | the same 16 | the same 16 |
   | W5: the transition removed | R15 | 5: the timing row, the tenth row, the row back and the probe's 2 | 3: the timing row and the probe's 2 | the same 5 as Chromium |
   | W6: `expressive.fast-spatial` | R15 | 1: the timing row | the same 1 | the same 1 |
   | W7: `useCore` without `role` in `NavigationCore` | R13 | 2: the mechanism row and Chromium's tree row | 1: the mechanism row. The tree row is skipped by its condition. Reading 3 covers it | the same as Firefox |
   | W8: the FAB's level not set by the rail | R10 | 1 | the same 1 | the same 1 |
   | M9: the FAB's slot before the menu's | R14, R3 | 6: R14's 2 Tab rows and R3's 4 menu-and-FAB rows | the same 6 | the same 6 |
   | M10: the reduced-motion rule removed | R15 | 1: the reduced-motion row | **none** (reviewer-2) | the same 1 as Chromium |
   | M11: `white-space: nowrap` on the label | R8 | 2: both wrap rows | the same 2 | the same 2 |
   | M12: the badge's offset on `left` | R9 | 2: the small badge's RTL rows | the same 2 | the same 2 |
   | M13: `overflow-y: visible` | R16 | none. Equivalent: beside `overflow-x: hidden`, `visible` computes to `auto` | none | none |
   | M13b: `overflow-y: hidden` | R16 | **none** (reviewer-4) | **none** | **none** |
   | M14: the expanded selected weight from `label-medium` | R6 | none. Equivalent: both `emphasized.label-medium.weight` and `.label-large.weight` are `md.ref.typeface.weight-bold`, `wght` 600 (`styles/typography`) | none | none |
   | M15: an item that no container answers keeps its last layout | — | none | none | none |
   | M16: `max-inline-size` removed | R2 | 1: the 480px row | the same 1 | the same 1 |

   **Read from the implementer's Chromium record:** none. The record's eight witnesses were each repeated, as W1 to W8, with the same failing rows in Chromium, plus the probe's.

   **Mutation results that differ between engines:** M10 survives in Firefox (reviewer-2). W5 fails 3 rows in Firefox and 5 elsewhere only because two of the 5 already fail in Firefox. W7's tree row is skipped outside Chromium by its stated condition. Elsewhere, the engines fail the same rows.

   **The survivors with no finding.** M13 and M14 are equivalent, as the table says. So the plan's R6 clause _It fails with `label-medium`'s weight in the expanded rail_ can't fail with the store's present values, and R6's weight rows still discriminate the selected weight from the unselected one. M15 removes the item's fallback for an item that no container answers. No property of RD-99 or RD-105 names that case, so no row is owed.

3. **R13 in each engine's own accessibility tree** ([probe](r13-engine-trees.ts), [readings](checks/r13-engine-trees.txt)). The probe is the bar's [`p11-engine-trees.ts`](../navigation-1/p11-engine-trees.ts), adapted: it bundles the built `badge`, `icon-button`, `fab`, `icon` and `navigation` entries into a page with one rail, a menu button, a FAB and four items, two with badges. It reads Chromium's tree through CDP, WebKit's through the inspector and Firefox's through Marionette.
   - **At the head, collapsed and expanded,** the rail's node is `navigation`, named `Main`, in each engine, and its host has no `role` attribute. Each item's link is `link`, with RD-99's name.
   - **With W7 built,** the rail is `generic` in Chromium and Firefox, and `group` in WebKit. So the reading discriminates in each engine.

4. **The width's transition in each engine** ([probe](width-probe.browser.test.ts), [readings](checks/width-probe.txt)). Setting or removing `expanded` starts one `CSSTransition`, which each engine names `width`, of 500ms with `cubic-bezier(0.38, 1.21, 0.22, 1)`. Sampled one frame and 100ms after the toggle, the width was 109 and 188 in Chromium and in Firefox, and 109 and 186 in WebKit. Firefox starts it only once the rail's style has been computed since it was inserted (reviewer-1).

5. **The four proposed baselines** (#526, `02b153d7e`), read as images. V1, V2 and V4 draw what RD-105 property 6 gives: the header at 44, 104 and 200, the icons on the 48px column in both rails, and the expanded indicator hugging its content. V3 draws reviewer-5's collision and reviewer-6's icon. In V3 the badge's text `999+` renders as `+999`. That is the Unicode bidirectional algorithm's ordering of a trailing `+` in a right-to-left paragraph, and belongs to `mx-badge` and the page's text. This review makes no finding on it.

## Findings

### reviewer-1 (B): R15's tenth row and its row back fail in Firefox, while the rail does transition

- **Current behaviour:** `createRail()` appends the rail, awaits the context and one frame, and returns. The two rows then toggle `expanded` and read `widthTransition(rail)` at once. In Firefox, the rail has had no style computed since its insertion, so no transition starts, `widthTransition()` returns `undefined`, and the rows throw on `transition.pause()`.
- **Why it is a problem:** `verify` fails on the head, and the two rows give no evidence of R15 in Firefox. The rail itself is correct there.
- **Evidence:** CI's `firefox` job, and 3 of 3 local runs of the file in Firefox. The [width probe](checks/width-probe.txt): right after `createRail()`, no transition starts in Firefox in either direction. With one more frame, or with `getComputedStyle(rail).inlineSize` read first, it starts in each direction. Chromium and WebKit start it in each case. With the style read first, the [R15 probe](r15-probe.browser.test.ts)'s two rows pass in the three engines and fail under W5 in each. The bar's review found the same behaviour of Firefox for the item's indicator ([`navigation-1` reviewer-1](../navigation-1/feature-proof-claude.md)).
- **Required property:** R15's rows run and discriminate in the three engines, with the rail in the state that a page's rail is in when its user activates the menu.

### reviewer-2 (B): R15's reduced-motion row passes without the reduced-motion rule in Firefox

- **Current behaviour:** `navigation-rail-reduced-motion.browser.test.ts` toggles `expanded` right after `createRail()`, and asserts that no transition runs and that the width is already the expanded one. In Firefox no transition starts in that state, with or without the rule (reviewer-1).
- **Why it is a problem:** the row passes in Firefox without the property's mechanism, so it proves nothing about reduced motion there.
- **Evidence:** M10 fails the row in Chromium and WebKit and fails no row in Firefox ([mutations](checks/mutations.txt)). The bar's reduced-motion row had the same weakness ([`navigation-1` reviewer-3](../navigation-1/feature-proof-claude.md)).
- **Required property:** the reduced-motion row fails without the rule in each engine.

### reviewer-3 (A): a rail whose page inline size is past `.maximum` becomes that wide when it collapses

- **Current behaviour:** `:host([expanded])` gives `max-inline-size: var(--_container-width-maximum)`. A page's `inline-size: 480px` on `mx-navigation-rail[expanded]` draws a 360px rail, which R2's row checks. When `expanded` is removed, the maximum stops applying at once, and the transition of `inline-size` starts from the page's 480px. So the rail grows from 360 to 480 and then shrinks to 96.
- **Why it is a problem:** RD-105 property 5: expanded, the rail is _never wider than `.maximum`_. A page's content that follows the rail's width (property 5's last sentence) jumps outward by 120px at the start of each collapse. R2 supports the page's 480px, and no row reads the width while the rail collapses from it.
- **Evidence:** the [width probe](checks/width-probe.txt), the rail's width on each of eight frames after `expanded` is removed, with the page's 480px:
  - Chromium: 360, then 480 439 398 356 314 272 232 195;
  - Firefox: 360, then 480 479 438 398 355 312 272 231;
  - WebKit: 360, then 460 418 378 338 298 258 220 186.
- **Required property:** while the rail collapses from a page's inline size past `.maximum`, its width doesn't exceed `.maximum`.

### reviewer-4 (B): R16's row passes when the rail can't be scrolled by its user

- **Current behaviour:** the row checks that the rail is 400px tall, that its `scrollHeight` exceeds its `clientHeight`, and that setting `scrollTop` from script moves the items. A box with `overflow-y: hidden` satisfies all three: script scrolls it, and its user can't.
- **Why it is a problem:** RD-105 property 11: _the rail scrolls_ content taller than itself, so that its user reaches every item. The row passes without that.
- **Evidence:** M13b, `overflow-y: hidden` in the rail's sheet, fails no row in any engine ([mutations](checks/mutations.txt)). M13, `visible`, is equivalent, as reading 2 says.
- **Required property:** R16's row fails when the rail's content can't be scrolled by user input.

### reviewer-5 (A, for the architect): an expanded item's large badge covers its label

The owner's observation on #526.

- **Current behaviour:** RD-105 property 7, its _Rejected_ list and the plan's R9 put the badge at the icon's top trailing corner in both rails. The item does that. In the expanded rail, a large badge's bottom leading corner is 12px inward from the icon's trailing edge (`badge.large.offset.inline`), and the label starts `item.horizontal.icon-label-space` (`space100`) after that edge. So a large badge wider than 20px reaches into the label. The maximum-count badge is 34dp wide (`components/badges`, _Measurements_), and covers 14px of the label's start. V3's baseline draws `999+` over the end of _Settings_. The `3` of V2 is 16px wide and doesn't reach the label.
- **Why it is a problem:** `components/badges`, _Guidelines_: _Don't_: _"Don't let the badge get cut off or collide with another element"_. _Do_: _"Use a large badge to show count information when visual collisions aren't an issue, such as in a navigation rail"_, over `guidelines-16`, _"Large badge to the right of a navigation rail item"_. That figure draws an expanded rail with `999+` after the label _Photos_. `components/navigation-rail`, _Badges_: _"In expanded nav rails, the badge should be placed next to the label text."_ The rail page's figures that RD-105 follows, `specs-3` and `guidelines-23`, draw the expanded badge on the icon, and `guidelines-23` draws its `123` over the label. The plan's readings weigh the rail page's text against the rail page's figures. They don't cite the badges page's _Do_ and _Don't_.
- **Evidence:** V3's proposed baseline, `navigation-rail-expanded-rtl-chromium-linux.png` in #526. The figures `components/badges/guidelines-16.png` and `components/navigation-rail/guidelines-23.png` and `specs-3.png` in the spec cache. The large offsets are in `src/navigation/styles/item/tokens.ts`.
- **Routing:** the item does what RD-105 property 7 requires, so this isn't the implementer's defect. Whether the expanded badge stays on the icon, or moves next to the label, is a decision for the architect. Merging #526 would record V3 as it is.

### reviewer-6 (B, for the architect): the menu's `menu_open` icon isn't mirrored right to left

- **Current behaviour:** V3's fixture and the documentation's handler snippet set the menu button's icon to `menu_open` while the rail is expanded. V3's baseline draws the same glyph as V2, with its arrow pointing left. In a right-to-left page the rail sits on the right and collapses towards the right. `mx-icon` mirrors no glyph, and neither the rail's page nor its stories say how a page mirrors this one.
- **Why it is a problem:** `foundations/layout/bidirectionality-rtl`, _Icons & symbols_: _"In RTL languages, directional UI icons, like back and forward, should be mirrored."_ The rail's anatomy figure `specs-3` draws the expanded menu's arrow pointing towards the rail's inline start, the way it collapses. A page that follows the documentation gets an arrow that points away from the collapse in a right-to-left page.
- **Evidence:** V2 and V3 in #526. `src/navigation/navigation-rail.mdx`'s `toggleSnippet`, and `navigation-rail.stories.tsx` line 68. **Verdict: plausible.** The spec copy doesn't list `menu_open` among the directional icons. This review didn't establish whether Material Symbols marks it for mirroring.
- **Routing:** RD-105 property 3 gives the icon to the page. Whether the documentation, the fixture or the rail owns the mirroring is the architect's call.

### reviewer-7 (B): the documentation's placement snippet moves the page's content at once, while the rail's width transitions

- **Current behaviour:** `placementSnippet` fixes the rail to the leading edge, and gives `main` a `margin-inline-start` of 96px, and 220px through `mx-navigation-rail[expanded] ~ main`. The margin changes as soon as `expanded` does, while the rail's width takes 500ms. So on expanding, the content leaves a gap that the rail fills, and on collapsing, the rail covers the content until it has shrunk.
- **Why it is a problem:** RD-105 property 5: _"The page's content beside the rail follows its width, since the width is the rail's real one."_ A page that copies the snippet doesn't get that, and the 220px doesn't follow `widerSnippet`'s 300px.
- **Evidence:** `src/navigation/navigation-rail.mdx`, `placementSnippet` and `widerSnippet`. Read, not rendered.
- **Required property:** the documented placement keeps the page's content beside the rail's actual width, as property 5 says.

### reviewer-8 (C): one line of the item's JSDoc is 105 characters long

`src/navigation/navigation-item.ts` line 49, _lays it out and gives it its colours. It needs `href`, a label and an icon. Enter follows the link and_, is 105 characters long, where the comment's other lines wrap at 80. The comment's text reaches the custom elements manifest unchanged, so nothing that a consumer reads changes.

## Scope and limits

- **Covered:** RD-105's eleven properties against the source; R1 to R17 through the rows, the eight witnesses and eight mutations of this review's in the three engines; R13 in each engine's own tree; the transition in each engine; V1 to V4 as proposed in #526, read as images; the documentation page's snippets, read.
- **Not covered:** the visual rows' runs, which are CI's; the stories rendered in Storybook; N4's modal rail; the size reading, which the report gives and this review didn't repeat.
- **Scratch:** the probes ran from `tests/navigation/` under `zz-` names and were removed after. The build at the package's root was rebuilt from the head after W7's tree reading.
