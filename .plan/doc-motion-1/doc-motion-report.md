# The document-level reduced-motion multiplier — report

**The implementation of [`repo:RD-153`](../decisions/RD-153.md), following the [plan](doc-motion-plan.md), for #671 r1, with decisions read at `7416d7088`.** Written by the implementer on 2026-12-10, on `material-x/doc-motion-1` after `origin/main` at `d235efdb1` (#660) was merged into it. The implementation is `a1ba997a7`. The plan's premises held after the merge: `useCore.ts` had #660's change sheet and #401's listener, and the host sheet had `RD-149`'s layered declaration and `RD-148` property 1's media rule.

**Updated on 2026-12-10 for #692's feature proof, against #671 r2 with decisions read at `abcd310ae`:** the _Size_ section is measured again, and the rows for `RD-153` property 2 that #671's Amendment 2 asks for are added, with their mutations.

## What changed

- `src/core/styles/document/` holds the document sheet: `@media (prefers-reduced-motion: reduce) { :root { --_motion: 0 } }`, compiled from `document.css.ts`. When `useCore.ts` is evaluated, it calls `document.adoptedStyleSheets.push()` with that sheet. The listener, the change sheet and its counter are gone, and `useCore` adopts the component's sheets and the host sheet.
- The host sheet has only its `hidden` rule.
- The loading indicator's and both progress indicators' reduced-motion rules use `@container style(--_motion: 0)`.
- The comments of `vite-custom-element-assets`' `css.ts` and `motion.ts`, and of `ripple.ts`, now name the document sheet. `transform.ts` didn't name the host sheet, so it is unchanged.
- `.agents/docs/accessibility.md`, _Reduced motion_, and a new section of `packages/material-x/README.md`, _Reduced motion and the document's sheets_. The indicators' `.mdx` pages name the preference and not a mechanism, so they are unchanged.

## Rows

- `tests/reduced-motion-document.browser.test.ts`, #671's property 1, is new. It has 40 rows for that property: `mx-fab`'s `--_motion`, the loading indicator's `::before` animations, the circular indicator's `g` animation and the wavy linear indicator's `.indicator` animations. For each element there are five moments: a new element in the page's listener, the kept element connected again in the listener, a new element in a microtask that the listener queues, a new element after the change, and the kept element connected again after the change. Each element and moment is read for the change to `reduce` and for the change back.
- The same file has two more rows, #671 r2's witness for `RD-153` property 2 (#671's Amendment 2). Before any material-x module is evaluated, the file's page adopts a sheet of its own, by assignment, that sets `--page-mark` on the root. The rows draw the four kinds. One reads that `document.adoptedStyleSheets` holds the page's earlier sheets, the same objects in the same order, followed by exactly one sheet. The other reads `--page-mark` on the root as the page's value.
- `tests/reduced-motion.browser.test.ts`: `RD-149`'s ancestor row is replaced by the nested-tree row. It reads `--_motion` as `0` on the hosts of `mx-split-button`, its `mx-connected-button-group` and its inner `mx-button`, and `0s` for the inner button's border radius. The split button stands in for #671's example, `mx-radio`'s `mx-icon`, because `mx-icon` has no multiplied duration. #660's two rows keep what they read. Their comments name `RD-153` property 1.
- `tests/reduced-motion.node.test.ts` reads the built package and the sources. In the built package, the document sheet's rule is the one declaration of the multiplier, and each multiplier and each of the three style queries names the same renamed property. In the sources, only the document sheet has a `prefers-reduced-motion` rule. Only it and the three indicators' sheets name `--_motion`.
- `tests/private-properties.browser.test.ts` has one `FROM_DOCUMENT` exception for every element, `--_motion`, beside `INHERITED`.
- `tests/browser.ts`: `setReducedMotion`'s comment no longer names `useCore`'s listener.

## Verification

All three engines are Playwright's, on this machine, on 2026-12-10.

| Run | Result |
| --- | --- |
| `reduced-motion-document.browser.test.ts`, with the repair, Chromium, WebKit and Firefox | 120 of 120 pass |
| The same file without the repair (`src` as at `c9c9cb236`, the merge) | 32 fail, all in WebKit and Firefox, and none in Chromium |
| `reduced-motion`, `select/select-motion` and `private-properties` browser files, WebKit and Firefox | 276 of 276 pass |
| `browser` and `node` projects, Chromium | 98 files, 4150 pass, 13 skipped |
| `spec` project, Chromium | 39 files, 3250 pass, 1 skipped |
| `just typecheck` in `packages/material-x`; `just lint` on the changed `.ts` files of both packages | clean |

Without the repair, WebKit failed 24 rows: each element in both directions for a new element in the listener and for one in the microtask, and 8 rows of a kept element connected again. Firefox failed 8 rows, all of a kept element connected again. That agrees with the probe. Vitest truncates the titles, so the transcript doesn't show which of the two kept-element moments the 8 rows are.

**The production build keeps the style queries.** `just build` writes `@media (prefers-reduced-motion:reduce){:root{--mx-mt:0}}` to `core/styles/document/document.css.js`. It writes `@container style(--mx-mt:0)` to each indicator's sheet and `var(--mx-mt,1)` to each multiplier. Lightning CSS accepts the query.

No visual row emulates the preference, and none changes.

**`RD-153` property 2's rows** ([`checks/push-mutations.txt`](checks/push-mutations.txt), mutations by [`checks/push-mutate.sh`](checks/push-mutate.sh)), Playwright's three engines, slot b, at `abcd310ae` with the rows:

| `useCore.ts` | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| As it is | 42 of 42 pass | 42 of 42 pass | 42 of 42 pass in 5 of 6 runs |
| `push` replaced by `document.adoptedStyleSheets = [documentStyles]` | both rows fail | both rows fail | both rows fail |
| The module-level `push` moved into `useCore`, once for each element | the sheets' row fails | the sheets' row fails | the sheets' row fails |

No other row fails under either mutation. In WebKit's first run, one of property 1's rows failed: _should follow reduce for a new element in the page's listener_, for a kind that the truncated title doesn't show. It didn't fail again in five more runs with the new rows. Three runs of the file without them passed. I can't tell whether the page's sheet has anything to do with it.

## Size

Brotli bytes, read with the root's `just size-reading` in a fresh worktree, which builds every measured package before it reads ([`checks/size.txt`](checks/size.txt)). _Before_ is the merge `c9c9cb236`, which is `main` after #660, and _after_ is `abcd310ae`, whose material-x sources are `a1ba997a7`'s. CI's `measurements` run on #692 and the feature proof read the same figures.

| Row             | Before | After | Change |
| --------------- | -----: | ----: | -----: |
| `complete`      |  46827 | 46795 |    −32 |
| `button/button` |   5926 |  5838 |    −88 |

**This table used to give `complete` as 46872 → 46769, −103 B, which was wrong** (#692 `reviewer-1`). The implementer's slot had a `@ydinjs/drag` build from before drag's sources last changed, in `b09ec0236`. `complete` bundles drag through the sortable list, and material-x's `just build` and `size-limit` don't build drag. So both of those readings weighed the stale drag. With drag built again, the slot reads 46795 at the head. `button/button` reads the same either way.

No row of the 43 grows. The listener, the counter, the function, the change sheet that each element adopted and the host sheet's layer and media rule are removed. A module-level `push` and a sheet of one rule are added.

## Not read

- Safari on macOS and iOS, and a real change of the system setting.
- A page that assigns `document.adoptedStyleSheets`.
