# The rail collapsed on every page (#586, #578, `repo:RD-141`): feature proof

**Files were read at:** `2a759ae16` (`repo/site-rail-collapsed-1`, slot `g`, detached, clean). **Diff reviewed:** `e6274724c..2a759ae16`, which is `543d21f17`, the implementation, and `2a759ae16`, `RD-141`'s status sentence.

**Governing records:** [`repo:RD-141`](../../decisions/RD-141.md); the [site plan](../../site-1/site-plan.md)'s G3 and G5 and their witnesses as amended on 2026-12-06; [`repo:RD-105`](../../decisions/RD-105.md) property 3 for the FAB's `extended`. The implementer's [report](../../site-1/s1-report.md), §_The rail collapsed on every page_, and its [witnesses](../../site-1/checks/rd141-witnesses.txt).

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The unit changes `Page.astro`, `chrome.ts`, `site.ts` and `chrome.styles.css`, which every page and every row file uses, and the chrome row file. So the affected files are the site's five test files. Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/).

**Verdict: no finding.** The implementation meets `RD-141` and the amended G3 and G5. Each of the five mutations fails its row in each of the three engines. The FAB's `extended="closed"` is within the record (§[The FAB's `extended`](#the-fabs-extended)), so it needs no ruling from the architect. **It isn't accepted yet:** `verify` run 47707185401 on `2a759ae16` failed. Its `chromium` job fails one test outside the affected files, which also fails on `main` (§[CI](#ci)). Nothing is accepted until `verify` passes on the head.

## Scope

**Covered.**

- Each source and test change in `e6274724c..2a759ae16`, against `RD-141` properties 1 to 4 and the plan's G1, G3 and G5.
- What remains of the expanded rail. In `packages/site`, no source or test names `data-expandable`, `rail-expansion`, `COLLAPSED_RAIL_SECTIONS`, `expanded` or a 220px width. No script writes the rail's or the FAB's attributes. The one `extended` is the HTML's, in `Page.astro`. `RD-108` and `RD-139` name their supersession by `RD-141`, on `main`.
- **Unmutated, Chromium, slot `g`:** the site's five files, `Test Files 5 passed (5)`, `Tests 103 passed (103)`. The site's `lint`, `typecheck` and `fmt-check` exit 0.
- **Five mutations in Chromium, Firefox and WebKit,** one engine at a time ([`feature-proof-mutations.txt`](checks/feature-proof-mutations.txt), [runner](checks/feature-proof-mutations.sh), [below](#mutations)).
- **CI:** `verify` run 47707185401 on `2a759ae16`, its `chromium`, `firefox` and `webkit` jobs.

**Not covered.**

- Visual rows, which are CI's.
- [`RD-142`](../../decisions/RD-142.md) (#576), the collapsed rail's one-word labels wrapping mid-word. It is a separate `mx-navigation-item` unit, out of this task's scope.
- The S1 report's earlier sections, which describe `rail-expansion.ts` as S1 built it. A record is append-only, and they are true on their date.

## The FAB's `extended`

**Question.** G3 asks for the rail's FAB _"not extended"_, and `RD-141` property 1 says the _Get started_ FAB is _"never extended"_. The implementation writes `extended="closed"` in the HTML. With no `extended` attribute, `mx-link-fab` draws its label and is 110px wide, and fails G3 and G5. The implementer reads _"not extended"_ as _"drawn closed"_.

**Reading: within the record.**

- `mx-fab` and `mx-link-fab` take `extended` as `"open"` or `"closed"` (`packages/material-x/src/fab/fab-like.ts:11`). `"closed"` draws only the icon. The label's grid column is 0px wide, and the label is transparent (`styles/extended/main.styles.css`). With no attribute, the default slot's label is drawn beside the icon.
- G1 requires the FAB's label text in the HTML (`chrome.node.test.ts:98`), so the default slot isn't empty. A FAB with no `extended` and a label is drawn with its label, which is what Material calls an extended FAB. So _"not extended"_ can't mean the attribute's absence.
- `RD-105` property 3 assigns the FAB's `extended` to the page, together with the rail's `expanded`. `mx-navigation-rail`'s own usage puts `extended="closed"` on the FAB of a collapsed rail (`packages/material-x/src/navigation/navigation-rail.mdx:26`).
- `RD-141` property 3 puts the rail's state in each page's HTML, and `Page.astro` writes the attribute there. G3 checks what _"not extended"_ means to a reader, a 56px FAB. With the attribute removed, the FAB is 110px wide in each engine, and the G3-fab-closed mutation fails G3 at every rail width and G5 at 700px and 1280px.

`extended="closed"` sets the FAB's `:state(extended)` as well as its closed drawing. No record and no row reads that state, so it doesn't change the reading.

## Mutations

Each mutation is applied to `packages/site/src`, the chrome file is run filtered to the row, and the source is restored. Each fails the same tests in the three engines.

| Mutation | Why it runs in the three engines | Fails in Chromium, Firefox and WebKit |
| --- | --- | --- |
| G3-expanded: a script expands the rail and opens the FAB on Components at `(width >= 840px)` (the plan's new witness) | `RD-141` property 1's mechanism. Media queries and custom element timing | G3, `/components/` at 840px and 1280px, scripts on |
| G3-fab-closed: `extended="closed"` removed from `Page.astro` | the FAB's closed state, which the reading above turns on. Custom element timing, layout | G3, `/` and `/components/` at 600, 839, 840 and 1280px, scripts on. G5, 700px and 1280px |
| G5-rail-width: the undefined rail's width set to `auto` | G5's reserved width. Layout | G5, 700px and 1280px |
| G5-fab: the undefined FAB's reserved box removed | G5's reserved FAB box. Layout | G5, 700px and 1280px |
| G3-media: `@media (width < 600px)` becomes `@media (width < 1px)` (S1's G3 witness) | the G3 test is rewritten, and media queries differ between engines | G3, `/` and `/components/` at 599px, scripts on and off |

**From the implementer's Chromium record:** none. The implementer's four mutations are the first four above, and the reviewer repeated each in the three engines. Their Chromium results match the implementer's.

**No mutation is caught in one engine and missed in another.** No mutation survived, and none was called equivalent.

## CI

`verify` run 47707185401, on `2a759ae16`, event `pull_request`, concluded **failure**.

- **`firefox`** (job 146264550886) and **`webkit`** (job 146264550860) succeed. In each, the site's files pass: `chrome.node.test.ts` (76), `scheme.node.test.ts` (7), `search.node.test.ts` (13) and `output.node.test.ts` (2). `gates.node.test.ts` runs only in Chromium.
- **`chromium`** (job 146264550843) fails one test: `packages/material-x/tests/button/split-button.visual.browser.test.ts`, _"should match the sizes, closed and open"_, with 5 pixels (ratio 0.01) different from the reference. The unit changes nothing in `packages/material-x`. The same test fails in `verify` run 47687226457 on `main` at `78e43f05b`. In this job, the site's five files pass, `gates.node.test.ts` (5) included.

The failure isn't this unit's, and it isn't a finding of this review. It still blocks acceptance, because the gate reads `verify` on the head.
