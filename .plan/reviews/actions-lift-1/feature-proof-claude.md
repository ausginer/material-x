# PR #725, #723 r1's lifted item with actions: feature proof

**Files were read at:** `79c834b86`, the head of `material-x/actions-lift-1` and of PR #725, in slot e. **Diff reviewed:** `49256110c...79c834b86` (base `material-x/spring-list-press-1`, #721), all of it. Slot e was used read-only. Each mutation was reverted after its run, and `git status` was clean before this record was written.

**Governing record:** #723 r1, its required property 1 and its witness. Also `repo:RD-164` property 5, whose row the unit changes, and `repo:RD-60` property 4.

**Lens:** feature proof. Every claim comes from my own reading or from a run I made, except where it says it was read from the implementer's record.

**Verdict:** the unit meets #723 r1's property 1 in the three engines, and the fallbacks are correct and needed. **No findings.** `verify` passes on the head, and the affected files pass in CI's Firefox and WebKit jobs.

## Scope

- **Read:**
  - The diff: the sheet `packages/material-x/src/list/styles/item/interactive-box.styles.css`, the two new rows in `tests/list/sortable-list.browser.test.ts`, and the changed `repo:RD-164` row in `tests/list/list-item-press.spec.browser.test.ts`.
  - The host's `--_level` transition in `list/styles/item/main.styles.css`, the inner control's corner transitions in the same sheet, and the drag pair's source in `list/styles/sortable/tokens.ts` and `useSortable.ts`.
  - The new rows' helpers (`createList`, `createItem`, `createHandle`, `lift`, `handleOf`, `isDragged`) and `mountItem` in `list-item-press.fixtures.ts`.
  - `.plan/actions-lift-1/report.md` and its `checks/`.
  - Every visual test file, for a sortable list or an item with actions.
- **Ran:** the affected files unmutated in Chromium, four mutations in Chromium, Firefox and WebKit, one engine at a time ([checks/](checks/)). `verify` on the head was read from CI.
- **Not run:** the visual rows, which are CI's. No probe of my own: the mutations answered each question.
- **Not read:** an item lifted by touch, and `mx-list-item` with an element in `actions`. Property 1 names neither: it names the two interactive items and a pointer, and a static item has no rule that sets `transition` (`static-box.styles.css` has none).

## Property 1

**An item with an element in `actions`, lifted by a pointer, raises `--_level` through a running transition on the host, with the landing's duration and easing.**

- **The mechanism.** `:host:has(.actions:has-slotted)` outranks `:host` in the main sheet, so its `transition` replaced the host's `--_level` transition. Its list now starts with `--_level var(--_drag-duration, 0s) var(--_drag-easing, ease)`, followed by the two corner transitions unchanged.
- **The witness.** One row for each of `mx-list-button-item` and `mx-list-link-item`, beside _"should raise its elevation through a running transition"_. Each item has its handle in `actions` and is lifted by a press on the handle and a 12px move, with the token landing. The row reads the host's own `getAnimations()`, finds the `CSSTransition` of `--_level`, and compares its duration with `expressive.slow-spatial.duration` and its easing with `expressive.slow-spatial`. These are what `sortable/tokens.ts` gives `drag.duration` and `drag.easing`. Each row passes in Chromium on the head ([chromium](checks/chromium.txt)).
- **It fails without the mechanism, in each engine.** M1 removes the `--_level` entry, which gives `49256110c`'s sheet. Both rows fail in Chromium, Firefox and WebKit, with no `--_level` transition on the host ([mutations](checks/mutations.txt)). The failure at `f59553231`'s sheet is read from the implementer's [`witness.txt`](../../actions-lift-1/checks/witness.txt), where that sheet was swapped into `49256110c`'s tree. Its rule differs from `49256110c`'s only in the corner's transition, and neither lists `--_level`.
- **The duration and easing are read in each engine.** M3 replaces the drag easing with `ease`, and M4 replaces the drag duration with the corner's. Both rows fail under each mutation in the three engines: M4 reads 348 against 568. So the row's easing reading, which takes whichever of the effect's timing and the first keyframe isn't `linear`, discriminates in each engine.
- **The corners' transitions stay as they are.** `repo:RD-164` property 5's row, _"should transition the corner at rest and pressed on the fast spatial row, and not the corner"_, now drops any `--_level` entry and still requires exactly the two corner transitions, each with the corner's duration and easing. A `border-radius` transition, which property 5 forbids, would still fail it. This is what #723 r1 asks of that row.

## The fallbacks

**They are correct, and the unit needs them.**

- **Only a sortable list sets the drag pair.** `--_drag-duration` and `--_drag-easing` come from `sortable/tokens.ts` through the sortable list's sheet. In an `mx-list` they are unset, so without fallbacks the whole `transition` declaration is invalid at computed-value time and the host gets `transition: all 0s ease`.
- **M2 removes the fallbacks.** In each engine, four `repo:RD-164` rows fail, all of them for an item with actions, which these rows mount in an `mx-list`. They read `[['all', '0s', 'ease']]` in place of the two corner transitions, and _"should mix the selection's transition at rest with the press…"_ finds no corner transition at rest ([mutations](checks/mutations.txt)). The implementer saw this in Chromium only. It holds in Firefox and WebKit too.
- **The fallback values change nothing in an `mx-list`.** `0s` gives the same `--_level` behavior as the main sheet's declaration there, which is invalid in an `mx-list` and so has a 0s duration too. `ease` has no effect at 0s. In a sortable list the pair is set, so the fallbacks are never used there.
- **The main sheet keeps no fallback.** In an `mx-list` its declaration lists only `--_level`, so becoming invalid loses nothing, as the report says.

## Mutations

All four were run in Chromium, Firefox and WebKit ([script](checks/mutations.sh.txt), [output](checks/mutations.txt)). Each one fails its rows in each engine, so no mutation is caught in one engine and missed in another.

| Id | Mutation of the `--_level` entry | Rows | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- | --- |
| M1 | removed (`49256110c`'s sheet) | the two witness rows | 2 failed | 2 failed | 2 failed |
| M2 | no fallbacks on the drag pair | `list-item-press.spec.browser.test.ts` | 4 failed | 4 failed | 4 failed |
| M3 | `ease` in place of `var(--_drag-easing, ease)` | the two witness rows | 2 failed | 2 failed | 2 failed |
| M4 | `var(--_corner-duration)` in place of the drag duration | the two witness rows | 2 failed | 2 failed | 2 failed |

M1 removes property 1's mechanism. M2, M3 and M4 test animation timing, which engines implement differently, and M2 is the one the implementer ran only in Chromium.

**Read from the implementer's record:** the witness at `f59553231`'s sheet in the three engines ([`witness.txt`](../../actions-lift-1/checks/witness.txt)).

## Engines

- **Chromium, locally, unmutated:** `tests/list/` and the other files that test the changed sheet (`tests/reduced-motion.browser.test.ts`, `tests/private-properties.browser.test.ts`, `tests/core/elevation.spec.browser.test.ts`, `tests/forced-colors/forced-colors.spec.browser.test.ts`). 18 files, 1491 rows passed ([chromium](checks/chromium.txt)).
- **Firefox and WebKit, from CI:** `verify`'s run 48914016299 on the head, merged into `49256110c`, passes ([CI](checks/ci.txt)). The affected files pass in its `firefox` and `webkit` jobs. In WebKit, `forced-colors.spec.browser.test.ts` is skipped as a whole, by its own engine condition. The 14 rows skipped in `sortable-list.browser.test.ts` don't include the two new rows: they ran, and failed, in Firefox and WebKit under each mutation.

## Baselines

**No proposal is recorded, and the unit owes none.** The pull request has no `record-baselines` label. The unit doesn't change what a visual row draws. The only visual row with a sortable list (`forced-colors.visual.browser.test.ts`) lifts an `mx-list-item` without `actions`, with `--_drag-duration: 0s`. In an `mx-list`, the new entry has a 0s duration, and at rest `--_level` doesn't change. So there was nothing for the `baselines` pass to inspect.

## Observations

- **The report names #723 r0.** The review reads r1. Amendment 1 changed only the last sentence of _Why it is a problem_, so the required property and the witness that the report answers are the same at r0 and r1.
- **The witness doesn't read whether `--_level` rises.** It reads that a `--_level` transition runs on the host at the lift, with the landing's timing. The sibling row without `actions` reads the same thing, less strictly. The lift is the only change of `--_level` at that moment, so a running transition there is the rise.

## Next

#723 r1 is tier A, so it needs the architect's closure acceptance. Nothing in this review blocks it.
