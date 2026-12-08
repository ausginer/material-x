# A landing with no place to land is skipped with no report (#620, #200 r1 under `drag:DRD-75`): recheck

**Files were read at:** `49439fe4f`, the head of `drag/landing-item-left-1`, detached in slot `e`, clean, after the packages were built. The branch's last source change is `7436af2fd`, after the merge of `main` at `356799acc` (`e2d6b224b`). **Diff reviewed:** `e2d6b224b..7436af2fd`, which changes `packages/drag/src/sortable/operation.ts` and `packages/drag/tests/landing.browser.test.ts`. The records are `c2531a83f`, which holds `DRD-75` and `DRI-13`, and `49439fe4f`, which holds the implementer's [report](../../../packages/drag/.plan/landing-item-left-1/report.md) and witnesses.

**Governing records:** #200 r1, read with `.scripts/finding.ts 200 r1`, and `drag:DRD-75` properties 1, 3 and 4's first sentence. Decisions are at `c2531a83f`. The round rechecked is the [feature proof](feature-proof-claude.md) of `f276a8d57`.

**Lens:** recheck of `reviewer-1` and `reviewer-2` against #200 r1, in three engines, and of nothing broken by the merge. Nothing is repaired, and no record is amended. The evidence is [`checks/recheck-runs.txt`](checks/recheck-runs.txt), [`checks/recheck-ci.txt`](checks/recheck-ci.txt) and [`probes/recheck.sh`](probes/recheck.sh), which reruns the feature proof's [probe](probes/reviewer-landing-probe.browser.test.ts).

**Verdict: accepted at `49439fe4f`.**

- **`reviewer-1` is resolved.** An item that the consumer moves to another list while the placeholder is gone lands nothing and reports nothing in Chromium, Firefox and WebKit. So does a lost placeholder while the item stays.
- **`reviewer-2` is resolved.** The row for a moved item reads while a landing would still run, and it fails without the parent check in each engine.
- **The witnesses are #200 r1's,** and each fails under its named mutation in each engine.
- **`DRI-13` carries `DRD-75` property 4's first sentence, word for word.**
- **Nothing is broken by the merge.** `verify` run 47914424259 passes on the head in full mode, and drag's whole suite passes in Chromium.
- **No finding.** The re-base question about the ceilings is answered in [Size](#size) as a reading of `DRD-68`, and it is routed.

## `reviewer-1`: resolved

**`DRD-75` property 1:** _"A landing runs only when the item is connected and is in the list that holds the placeholder. In every other case the landing is skipped and nothing is reported … or no list holds the placeholder, whatever the item."_

- **The mechanism.** `#landingTarget` returns nothing unless `item.isConnected` and `item.parentNode === placeholder.parentNode`. A connected item always has a parent, so a placeholder without one fails the comparison. The throw of `sortable/landing-placeholder-lost` is gone. No state is stored, as `DRD-75` asks.
- **The rows.**
  - The item moved to another container with the placeholder removed, accepted and then rejected.
  - The placeholder removed while the item stays, accepted and then rejected. These rows also read that no landing runs on the item.

  All four pass in each engine, and each fails at `f276a8d57` (r0) in each engine.

- **The feature proof's probe at the head:** all 8 lines in each engine read `faults=[]`. The cases are an item moved to another list, an item removed, an item moved into a nested wrapper, and a lost placeholder with the item in place, each accepted and rejected. The lines read 24 of 24 across the three engines. At `f276a8d57`, the moved-and-lost and the lost-with-the-item-in-place cases reported `sortable/landing-placeholder-lost`.
- **`DRD-75` property 3** keeps _"should report a landing that cannot run, and let the outcome stand"_. It passes at the head and under every mutation, as the implementer reads.

## `reviewer-2`: resolved

- **The row** _"should skip the landing with no report when the commit moves the item to another container"_ now composes a 1000 ms landing. It reads `getAnimations()` on the item one frame after the release, while such a landing would still run. The feature proof read it at 150 ms, past a 100 ms landing.
- **m3,** the parent check removed so that only a disconnected item skips, fails five rows in each engine: that row and the four new ones. The feature proof's m3 failed none. The feature proof's one-frame probe read 2 animations on the moved item under m3. This row now reads the same thing.

## Mutations

**Repeated in the three engines.** The counts are drag's failing rows, two projects each. material-x's `sortable-list.browser.test.ts` passes under each mutation in each engine: 230 in Chromium, and 216 with 14 skipped in Firefox and WebKit.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| base: `operation.ts` at `614c22266` | 18: the nine #200 rows | 18, the same rows | 18, the same rows |
| r0: `operation.ts` at `f276a8d57` | 8: the four new rows | 8, the same rows | 8, the same rows |
| m3: the parent check removed | 10: the moved-item row and the four new rows | 10, the same rows | 10, the same rows |

This matches the implementer's Chromium record. No mutation is caught in one engine and missed in another.

## The merge

- **What the merge brought.** `e2d6b224b` merged `main` at `356799acc` with no conflict. In these paths it brought only #607's list changes to material-x: `sortable-list.ts`, `useSortable.ts`, `utils.ts`, `ListItemCore.ts` and two rows of `sortable-list.browser.test.ts`. The material-x file passes with them in each engine, now with 230 rows.
- **Chromium, unmutated, at the head:** drag's whole suite, `Test Files 70 passed (70)`, `Tests 1278 passed (1278)`.
- **`verify` run 47914424259** on `49439fe4f`, event `pull_request`, concluded **success**. `scope` chose full mode because it couldn't find the last fully verified commit, after an API error. [Transcript](checks/recheck-ci.txt).
  - **`chromium`** (job 146960930066): `Test Files 312 passed (312)`, with drag's `landing` (42), `frameworks` (9), `size.node` (21, 10 skipped), and material-x's `sortable-list.browser` (230).
  - **`firefox`** (job 146960930147): `Test Files 217 passed | 1 skipped (218)`.
  - **`webkit`** (job 146960930059): `Test Files 216 passed | 2 skipped (218)`.

## Size

**The implementer's reading** (`aube exec just size` in `packages/drag`, Brotli):

- The three sortable rows shrink against `main`: `sortable + y` 6822 → 6782 (−40), `sortable + xy` 6768 → 6727 (−41), `complete` 7678 → 7647 (−31).
- The other rows and the control (2189) don't change.
- Every row is within its ceiling. CI's `size.node.test.ts` passes.

**Whether `DRD-68` property 3 calls for a re-base.** Property 3 reads: _"A unit that lands a change the owner approved re-measures every row after its last change, and moves each ceiling, and the control, to its reading."_

- **Read literally,** it moves the three ceilings down to 6782, 6727 and 7647 if #200 is _"a change the owner approved."_ Property 5 adds that _"over its ceiling"_ still fails until a unit re-bases, so a ceiling left above the code leaves later growth unseen up to the gap.
- **The record doesn't settle the condition.** `DRD-75` was decided by the architect, and its status names no owner approval. The one earlier finding repair in drag's source history, `2b193971e` (`DRF-58`, #327), left `bench/size/measure.ts` unchanged. Every ceiling move in that file's history (#235, #265, #387) raised ceilings for feature work.

So the question is whether a finding's repair under an architect's decision counts as owner-approved for property 3. That is the architect's to answer, and this review routes it without a finding. It doesn't block: the code is within every ceiling, and the control holds.
