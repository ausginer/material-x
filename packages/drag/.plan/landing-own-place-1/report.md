# The landing of an item that left the collection lands at its own place (#276): the report

**Implemented 2026-12-08 by the implementer, on `drag/landing-own-place-1`,** on the coordinator's task for #276 r1 (`drag:DRF-56`), decisions at `de4f4ed88`, from `origin/main` at `de4f4ed88`. The direction is `drag:DRD-72` property 2: an item that left the collection and stays in its list goes back to its own place. `drag:DRD-75` property 1 still governs an item that left its list. The unit changes no decision.

## What changed

`#landingTarget` in `src/sortable/operation.ts` moved the placeholder to `#home` for every landing but an accepted one. For an item that isn't in the collection at the last pull, `homeInsertion` gives `index: -1`, with `after` set to the collection's first item. So the placeholder went to the gap before the first row, the landing measured it there, and the visual was drawn that far from where it was dropped. `#returnPlaceholder` already treats `#home.index < 0` as the item's own place.

`#landingTarget` now moves the placeholder to the same gap that `#returnPlaceholder` uses: the item's own place, `{ index: 0, before: null, after: item }`, for an accepted drop and for an item with no home gap, and `#home` otherwise. The accepted branch used to be `item.before(placeholder)` unless the placeholder was already there. It now goes through `movePlaceholder`, which does the same: it returns when the placeholder is already before the item, and the item is in the placeholder's list, so the anchor check can't throw.

**The contract.** DRI-13 now says that an item that left the collection and stays in its list has no home gap and lands at its own place, where it stands. The change record has the row.

## Rows

`tests/landing.browser.test.ts`, the new block _sortable landing of an item that left the collection and stays in its list (#276)_. There are 8 rows: `y()` and `xy()`, each with and without a `displacement`, each for `r1` dragged down past two rows and `r3` dragged up past one. They follow the architect's probe. During the drag, the consumer drops the item from `items()`, leaves it in the list, and calls `invalidate()`. Each row checks three things:

- The first drawn frame after the cancel draws the visual where it was before the cancel.
- The log is `start`, `end:canceled`, and no fault is reported.
- With every animation finished, the rows are at 0, 40, 80, 120 and 160, the item at its own place among them.

Each row runs in drag's `browser` and `consumer` projects.

Property 2 is held by the existing rows. They cover an accepted drop at its new place, the home landing of a rejection, a cancel and a drop on the own gap, and #200's rows for an item that left its list. All of them pass unchanged.

## Witnesses

[`witnesses.sh`](witnesses.sh) builds the package and runs the #276 rows, with `operation.ts` as at the base `de4f4ed88` (`main`) or as committed. [`checks/witnesses.txt`](checks/witnesses.txt):

| Engine   | Base (`de4f4ed88`) | Repair  |
| -------- | ------------------ | ------- |
| Chromium | 16 of 16 fail      | 16 pass |
| Firefox  | 16 of 16 fail      | 16 pass |
| WebKit   | 16 of 16 fail      | 16 pass |

At the base, the first frame draws `r1` at 170 instead of 130, and `r3` at 170 instead of 50, as the architect's probe read. The probe is committed as [`probes/drf56-probe.browser.test.ts.txt`](probes/drf56-probe.browser.test.ts.txt), and its transcript at `de4f4ed88` as [`checks/drf56-transcript.txt`](checks/drf56-transcript.txt).

## Other checks

- Drag's whole suite in Chromium, at the repair: 70 files, 1294 tests passed.
- `just fmt`, `just lint-fix` and `just lint` on `operation.ts`, `landing.browser.test.ts` and `measure.ts` found nothing, and `just typecheck` passes. Lint doesn't apply to the Markdown files, which are formatted with `oxfmt`.

## Size (`drag:DRI-18`)

`aube exec just size` in `packages/drag`, Brotli bytes ([`checks/size.txt`](checks/size.txt)). Only three rows move:

| Row           | Ceiling on `main` | Base | Repair, the new ceiling | Change |
| ------------- | ----------------: | ---: | ----------------------: | -----: |
| sortable + y  |              6782 | 6782 |                    6772 |    −10 |
| sortable + xy |              6727 | 6727 |                    6719 |     −8 |
| complete      |              7647 | 7647 |                    7637 |    −10 |

No row grows, and the control holds at 2189. Under `drag:DRD-76`, the three ceilings above their readings move down to them. The other seven rows already equal their readings. `just size` exits 0.

Two other forms were measured and discarded:

- A guard on the home branch alone, `&& this.#home.index >= 0`, grew the rows by +9, +6 and +7 B.
- A private method that both `#returnPlaceholder` and `#landingTarget` called gave +19, −5 and −4 B.

The committed form repeats `#returnPlaceholder`'s expression inline.

## Open

- #639 (`drag/home-landing-neighbour-1`, `drag:DRD-75` property 2) wraps the home branch's `movePlaceholder` in a `try`. Whichever merges second merges `main` first. After this unit, the `try` would wrap the one `movePlaceholder` call. The destination gap can't throw there, because the item is in the placeholder's list. The size rows of the second to merge are measured again after that merge.

## Not read

Safari.
