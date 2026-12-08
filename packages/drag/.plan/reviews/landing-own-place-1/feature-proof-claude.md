# #642, the landing of an item that left the collection lands at its own place: feature proof

**Files read at `457ed60e4`**, the head of `drag/landing-own-place-1` and of #642, from `origin`, in slot f. Diff reviewed: `origin/main...457ed60e4`, all of it. #642 merges cleanly with `main` at the time of reading. `main` is 6 commits ahead, and none of them is in `packages/drag`.

Written by the reviewer on 2026-12-08.

**Governing records:**

- #276 r1 (`drag:DRF-56`), decisions at `de4f4ed88`.
- The decisions that the body names, read at `de4f4ed88`: [`drag:DRD-72`](../../decisions/DRD-72.md) property 2 and [`drag:DRD-75`](../../decisions/DRD-75.md) property 1. Also [`drag:DRD-76`](../../decisions/DRD-76.md), for the size ceilings that the prompt names.
- The implementer's [report](../../landing-own-place-1/report.md), with his [witnesses](../../landing-own-place-1/checks/witnesses.txt) and [size readings](../../landing-own-place-1/checks/size.txt).

**Verdict: accepted at `457ed60e4`.** There is no finding.

- **`verify` run [48143204133](https://github.com/ausginer/material-x/actions/runs/48143204133) passed on the head** ([CI](checks/ci.txt)). In the `chromium`, `firefox` and `webkit` jobs, each of drag's browser and consumer files passes, `landing.browser.test.ts` among them. `measurements` and `static` pass.
- **No baselines proposal is owed.** The unit changes no visual row, and #642 carries no `record-baselines` label.
- **#639** changes the same home branch of `#landingTarget`. Whichever of the two merges second merges `main` first, as the report says. This review doesn't read that merge.

## Scope

- **Read:**
  - `#landingTarget`, `#returnPlaceholder`, `settle` and `rebase` in `src/sortable/operation.ts`, with `homeInsertion` and `movePlaceholder`.
  - `Lifter`'s `land`, and where it starts the landing.
  - The 8 new rows in `tests/landing.browser.test.ts`, and the architect's probe that they follow.
  - The `DRI-13` change and its change-record row.
  - The three ceilings in `bench/size/measure.ts`, and the implementer's size readings.
  - `verify`'s engine jobs on the head.
- **Ran,** in slot f, one engine at a time with nothing else running ([transcript](checks/mutations.txt), [script](probes/mutate.py)):
  - drag's whole suite unmutated in Chromium: 70 files, with 1294 tests passed;
  - four mutations in the three engines, on the 12 browser files that compose a sortable landing, in the `browser` and `consumer` projects.
- **Not read:**
  - Safari, as #276 says.
  - `just size`. CI's `measurements` job passed, and the implementer's readings were read and not repeated.
  - A visual difference between an in-collection item's home gap and its own place (see _Limits_).

## Properties

### Property 1, an item that isn't in the collection at the last pull and is in its list lands at its own place

- **Mechanism.** `rebase` sets `#home` from the new snapshot. For an item that isn't in that snapshot, `homeInsertion` gives `index: -1`. `#landingTarget` now moves the placeholder to `{ index: 0, before: null, after: item }` when the recovery is the destination or `#home.index < 0`, and to `#home` otherwise. That is the gap `#returnPlaceholder` already chose. So the placeholder is before the item, and the landing measures it there.
  - With a displacement, `#returnPlaceholder` has already moved the placeholder there, and `movePlaceholder` returns at once.
  - The accepted branch now goes through `movePlaceholder`. Its guard, `placeholderAt`, is the old `placeholder.nextElementSibling !== item`. Its anchor check can't throw, because the early return has checked that the item is in the placeholder's list.
- **Rows.** There are 8: `y()` and `xy()`, each with a displacement and without, each for `r1` dragged down and `r3` dragged up. Each runs in the `browser` and `consumer` projects. During the drag, the consumer drops the item from `items()`, leaves it in the list, and calls `invalidate()`. Each row reads:
  - the visual's top right after `invalidate()`, against its top before it;
  - the log, `start` and `end:canceled`, with no fault;
  - each row's top once every animation has finished.
- **The read after the cancel.** The landing starts in the lift's disposer, at the release, in the same task as `invalidate()`. So the row reads the frame that is drawn next. With a 100 s linear flight, the first frame's progress is far below the row's 0.5 px tolerance. The architect's probe reads it the same way.
- **Witness.** With `operation.ts` as at the base `de4f4ed88` (mutation BASE), each of the 16 runs of a row fails in the three engines, and no other row of the 12 files fails. This repeats the implementer's witnesses.

### Property 2, the other landings don't change

- **An item in the collection.** The home branch is unchanged when `#home.index >= 0`. An accepted drop takes the same gap as before.
- **An item that left its list** is skipped by the unchanged early return, before the new code, so `drag:DRD-75` property 1 still applies.
- **Mutations.** Each is caught in the three engines:
  - DEST, an accepted drop landing at the home gap: 4 rows of accepted landings fail, among them _"should land an accepted drop at its new slot"_.
  - NOLIST, the item's list not compared: #200's 5 rows fail.
  - OWNALL, every landing at the item's own place: one row fails, _"should report what a landing reports without displacement"_. Its rejection removes the home gap's anchor and expects `sortable/anchor-outside-container`.
- **The existing rows** pass unchanged, in Chromium locally and in each engine in CI.

## The contract and the size

- **`DRI-13`** now says that an item that left the collection and stays in its list has no home gap and lands at its own place. The change record has the row, with `DRD-72` property 2, `DRF-56` and #276. That is what property 1 changes, and nothing more.
- **Size, under `drag:DRD-76` property 1.** No row grows. The three sortable rows read 10, 8 and 10 B under the base, which equals main's ceilings. Their ceilings move down to the readings: 6772, 6719 and 7637. The report gives each reading against the unit's input. The move comes from this unit's change, so no landed change is named. `measure.ts`'s `budget` docblock already states the rule (property 5).

## Mutations

All four were repeated in the three engines.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| BASE: `operation.ts` as at `de4f4ed88` (property 1) | the 8 new rows fail, in both projects | the same | the same |
| OWNALL: every landing at the item's own place (property 2, an item in the collection) | 1 row fails, in both projects | the same | the same |
| DEST: an accepted drop at the home gap (property 2, an accepted drop) | 4 rows fail, in both projects | the same | the same |
| NOLIST: an item outside the placeholder's list not skipped (property 2, `drag:DRD-75` property 1) | #200's 5 rows fail, in both projects | the same | the same |

- **Why three engines:** BASE removes property 1's mechanism, and each mutation changes where a landing is measured and starts. That is layout and animation, which engines implement differently.
- **From the implementer's record:** BASE in the three engines, on the #276 rows, with the same result. He records no other mutation.

## Limits

- **OWNALL is caught only through a fault report.** For an item in the collection whose DOM place the consumer hasn't changed, the home gap and its own place are drawn at the same place, so a home landing that went to its own place would look the same. No row reads a home landing where they differ and the anchor stays in the list. Property 2 asks that those landings don't change, and the unit doesn't change them. This is a limit of the evidence and not a finding.
- The rows have five rows in one list, and read `r1` and `r3`. An absent first or last row isn't read.
