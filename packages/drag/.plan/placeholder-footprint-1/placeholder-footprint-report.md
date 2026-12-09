# The placeholder takes the visual's margins — report

**Implemented 2026-12-07 by the implementer,** on `drag/placeholder-footprint-1`, for #289 r1 (`drag:DRF-57`) under `drag:DRD-74`, decisions at `bf6626dbb`. The branch merges `origin/main` at `5a751bd06`. The implementation is `b3652b777`.

## The change

- **`sortable/behavior.ts`, `activate`.** Before `Lifter.acquire` writes the visual's inline geometry, it reads `getComputedStyle(state.visual).margin`. Nothing is written between that read and the lift's own read of the same style.
- **`sortable/placement.ts`, `createPlaceholder`.** It writes the margins inline on the placeholder after the factory has returned, between `box-sizing` and the size, an order that compresses best ([below](#after-merging-main-at-ffaf4325a-and-1a39fad2c)). So the default placeholder and a factory's both have the visual's margins, over any margin the factory's element has inline (`DRD-74` property 1). No option changes them (property 3).
- **The shorthand.** One read of the computed `margin` shorthand carries the four computed margins. Chromium, Firefox and WebKit serialize it: the factory row reads the four longhands back in each engine. Four longhand reads, the decision's trial form, cost 55, 52 and 53 B of Brotli on the three sortable rows. The shorthand costs 8, 19 and 18 B.

## Texts amended

- `packages/drag/.plan/contract.md`:
  - `DRI-14`'s **Geometry** paragraph: a collapsing block column meets `y()`'s term with the library's placeholder.
  - `DRI-15`: the placeholder's margins, when they're read and written, and what they replace and outrank.
  - `DRI-22`'s _Limit: the placeholder's footprint_: `DRD-74` property 2's limit and its remedy, with the margin instruction removed.
  - A row in the change record.
- `packages/drag/README.md`, the item _Row animations and the placeholder_.
- `y()`'s JSDoc and the module comment in `sortable/y.ts`.
- `PlaceholderFactory`'s and `createPlaceholder`'s JSDoc, and the module comment, in `sortable/placement.ts`.
- The three sortable ceilings in `bench/size/measure.ts`.

## Rows

New, `packages/drag/tests/placeholder-footprint.browser.test.ts`. Every row runs with `displacement` composed, rows animated for an hour, and no `[data-drag-placeholder]` rule:

- **Witnesses 1 and 2.** Four lists:
  - a block column with `margin-bottom: 8px`;
  - a block column with `margin: 8px 0`;
  - a wrapping `xy()` list with `margin: 4px`;
  - a block column whose visual is a child with `margin: 8px 0`, in an item with no footprint.

  In each list, four cases: a key move committed at once, the first frames of a pointer lift, a committed pointer drop, and `Escape` at rest. Each case expects no row's center to move 1 px or more between two frames.

- **Witness 3.** A `placeholder` factory returns an element with an inline `margin: 30px`, in a list whose rows have `margin: 3px 5px 8px 2px`. The placeholder's four inline margins read `3px 5px 8px 2px` while the row is lifted.
- **Witness 4.** In the block column with `margin: 8px 0`, a pointer drop is checked by the equivalence oracle and records no mismatch.

Changed:

- **`tests/y-geometry.browser.test.ts`.** The agreement row for a collapsing column installs no `[data-drag-placeholder]` rule. The instrument's negative row now drags a row with no margins among rows whose margins collapse, so the placeholder's margins differ from the rows'.
- **`tests/equivalence-check.browser.test.ts`.** The placeholder's `margin-left` rule takes `!important`, as `DRI-15` now requires. The collapsing-column row drags a row with no margins.

## Witnesses

Script: [`witnesses.sh`](witnesses.sh). Transcript: [`checks/witnesses.txt`](checks/witnesses.txt), the three files in the source project, in each engine.

| Source | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `b3652b777` | 34 passed | 34 passed | 34 passed |
| `behavior.ts` and `placement.ts` as at `5a751bd06` | 14 failed | 14 failed | 14 failed |
| margins written only on the default placeholder | the factory row fails | the factory row fails | the factory row fails |

Before the repair, each of the four lists fails, as does the factory row, the oracle row and the y-geometry agreement row. In each list, these cases fail:

- **`margin-bottom: 8px`:** all four.
- **`margin: 8px 0`:** the drop and `Escape`.
- **`xy()` with `margin: 4px`:** the key move, the lift and `Escape`.
- **The child visual:** the drop and `Escape`.

These match the plan's readings, where the bare lists jump only in some cases. The cases that pass before the repair are guards in that list, not witnesses.

## Size (`drag:DRI-18`, `DRD-74` property 5)

Brotli bytes from `aube exec just size` in `packages/drag` ([`checks/size.txt`](checks/size.txt)):

| Row | `main` (`5a751bd06`), the old ceiling | `b3652b777`, the new ceiling | Change |
| --- | --: | --: | --: |
| sortable + y | 6822 | 6830 | +8 |
| sortable + xy | 6768 | 6787 | +19 |
| complete | 7678 | 7696 | +18 |

The other seven rows and the control (2189) don't move. Every rise is under 60 B, and nothing rises outside `sortable`'s compositions, so the ceilings move to the readings.

### After merging `main` at `ecf24990b`

`main` brought #620 (`DRD-75`), which shrank the three rows, and #637 (`DRD-76`), which moved their ceilings down to 6782, 6727 and 7647. On the merged tree ([`checks/size-merge.txt`](checks/size-merge.txt)):

| Row | `main` (`ecf24990b`), its ceiling | Merged tree, the new ceiling | Change |
| --- | --: | --: | --: |
| sortable + y | 6782 | 6795 | +13 |
| sortable + xy | 6727 | 6746 | +19 |
| complete | 7647 | 7664 | +17 |

- **`sortable + y` grows 13 B against `main`,** more than the +8 approved against the old base. The merge stopped there, and the owner then approved +13 B (6795) on 2026-12-08.
- **`xy` and `complete`** stay within the earlier approval.
- **The ceilings move to these readings** under `DRD-68` property 3. The other seven rows and the control (2189) don't move.

### After merging `main` at `ffaf4325a` and `1a39fad2c`

`main` brought #642 (#276), which changes `#landingTarget` in `sortable/operation.ts` and moved the three ceilings to 6772, 6719 and 7637. The merge (`037ec7bd4`) keeps both #642's change and this unit's. On the merged tree as it was, the three rows read 6788, 6752 and 7655: +16, +33 and +18 B against `main`, over the owner's approval of +13, +19 and +17. Nothing was pushed, and the owner asked for a trimming attempt first.

**The trim** changes only where the margin goes, not what is read or written ([`checks/size-trim-trials.txt`](checks/size-trim-trials.txt)):

- `createPlaceholder` takes `margin` last, after the factory, and `activate` passes it last (`01a6d3260`);
- `createPlaceholder` writes the margin right after `box-sizing`, before the width and the height.

Reading the margin as `getComputedStyle(…).margin` instead of destructuring measures smaller still, but lint's `prefer-destructuring` autofix turns it back. `Object.assign` over the four writes measures larger.

The branch then merges `main` at `1a39fad2c`, which changes nothing in drag's source. On the merged tree ([`checks/size-trim.txt`](checks/size-trim.txt)):

| Row | `main` (`1a39fad2c`), its ceiling | Merged tree, the new ceiling | Change | Approved |
| --- | --: | --: | --: | --: |
| sortable + y | 6772 | 6785 | +13 | +13 |
| sortable + xy | 6719 | 6736 | +17 | +19 |
| complete | 7637 | 7653 | +16 | +17 |

Each row is within the owner's approval, so the ceilings move to these readings under `DRD-68` property 3. The other seven rows and the control (2189) don't move.

## Verification

- **Chromium:** drag's whole suite passes, 72 files and 1302 tests, the size rows included. After the merge of `main` at `ecf24990b`, it passes with 72 files and 1314 tests. material-x's list files pass too, 312 tests. After the trim and the merge of `main` at `1a39fad2c`, it passes with 72 files and 1330 tests, the size rows included.
- **Firefox and WebKit, after the trim:** drag's browser and shipped projects pass, 68 files with 1276 tests passed and 22 skipped.
- **Firefox and WebKit:** the three files above.
- **Static checks:** fmt, lint and typecheck are clean in drag.

CI runs the rest in Firefox and WebKit.

## Not in this unit

- `DRD-74` property 2's limit, a visual that isn't the item, has no row, as #289 says. The plan's readings are its evidence.
- #620 also changes drag's sortable. It landed first, and this branch merged it with `main` at `ecf24990b`.
