# #632: a home landing whose gap's neighbor left the list is skipped with no report

The implementer's note for #632 r0, which implements `drag:DRD-75` property 2 and property 4's last sentence. Read at `origin/main` `ac309bf46`, decisions at the same commit. The repair stopped before its pull request because it grows three rows without the owner's approval (`drag:DRD-68` property 4). **The owner approved the growth on 2026-12-07,** and the unit was finished on `origin/main` `a73c67d11`, decisions at that commit (see _The owner's approval and the ceilings_).

## The change

For a rejection, a cancel and a drop on the item's own gap, `SortableOperation#landingTarget` in `packages/drag/src/sortable/operation.ts` returns nothing, and `settle` starts no landing, when `movePlaceholder` throws. It throws only `sortable/anchor-outside-container`, when the home gap's neighbor that it moves the placeholder against is outside the placeholder's list. That is the same neighbor, `after ?? before`, that `#returnPlaceholder` reads, so the return and the landing skip the same state. The accepted drop's path is unchanged. `movePlaceholder` still throws for `#follow` during the drag.

**Reading of property 2.** _"Whose gap has a neighbor that isn't in the list"_ is read as the neighbor that the landing moves the placeholder against, as the finding's _What happens_ and property 4 (_"whose gap's neighbor"_) say. A home gap that lost only its other neighbor still has its place, and the landing runs there.

`DRI-13`'s sentence in `packages/drag/.plan/contract.md` adds the home landing whose gap's neighbor has left the list (property 4's last sentence), with a change-record row.

## Rows

In `packages/drag/tests/landing.browser.test.ts`, six new rows, each with a 1000 ms landing, reading the outcome, no report and no animation on the item after the release:

- rejected, and `requestCancel()` while the verdict is pending, read `canceled`;
- each with the neighbor removed before the last item, removed after the first item, and moved to another list (the finding's _Not read_: a removed and a moved neighbor behave the same).

In `packages/drag/tests/displacement.browser.test.ts`, _"should report what a landing reports without displacement"_ expected `sortable/anchor-outside-container`, the behavior that property 2 withdraws. It now reads no report and no animation on the item.

## Witnesses

[`witnesses.sh`](witnesses.sh), run in Chromium from the repository's root; the transcript is [`checks/witnesses-chromium.txt`](checks/witnesses-chromium.txt). Each row runs in drag's source and consumer projects.

| `operation.ts` | #632 rows |
| --- | --- |
| this branch | 14 passed |
| as at `ac309bf46` (`main`) | 14 failed, each with `sortable/anchor-outside-container` reported |

After the owner's approval, the rows were run once in Firefox and once in WebKit with `main`'s `operation.ts`, on the merge of `a73c67d11` ([`checks/witnesses-firefox-webkit.txt`](checks/witnesses-firefox-webkit.txt)). All 14 fail in each engine, each reporting `sortable/anchor-outside-container`. CI runs the branch's rows in both engines on the head.

## Size (`drag:DRI-18`)

`aube exec just size` in `packages/drag`, Brotli bytes. _Form a_ is an explicit check of the neighbor before `movePlaceholder`, measured and not kept.

| Row | Ceiling on `main` | `main` (`ac309bf46`) | form a | this branch | against `main` |
| --- | --: | --: | --: | --: | --: |
| draggable alone (control 2189) | 2189 | 2189 | 2189 | 2189 | 0 |
| draggable + lift | 4054 | 4054 | 4054 | 4054 | 0 |
| example: resize handle | 3265 | 3265 | 3265 | 3265 | 0 |
| example: drop zone | 4694 | 4694 | 4694 | 4694 | 0 |
| example: canvas group | 3261 | 3261 | 3261 | 3261 | 0 |
| freeDrag | 5115 | 5115 | 5115 | 5115 | 0 |
| freeDrag + bounds + landing | 5583 | 5583 | 5583 | 5583 | 0 |
| sortable + y | 6822 | 6782 | 6800 | 6785 | +3 |
| sortable + xy | 6768 | 6727 | 6749 | 6733 | +6 |
| complete | 7678 | 7647 | 7667 | 7651 | +4 |

No row is over its ceiling on `main`, and the control holds. Three rows grow, by the `try`/`catch` and its branch. Under `drag:DRD-68` property 4 and `drag:DRD-76` property 2, a row that grows from a change the owner hasn't approved stops the unit, and no approval of these bytes was recorded then. With #637 merged first, whose ceilings are 6782, 6727 and 7647, all three rows would be over.

## Verification

In Chromium: drag's whole suite, 1290 passed in 70 files; material-x's `sortable-list.browser.test.ts`, 230 passed. fmt, lint-fix, fmt and lint are clean on the three changed TypeScript files, and `just typecheck` in drag is clean.

## The owner's approval and the ceilings

**The owner approved the growth on 2026-12-07,** relayed by the coordinator as `632-size` answer (a): +3 B on _sortable + y_, +6 B on _sortable + xy_ and +4 B on _complete_ against `main`. It is the smallest form measured; form a's explicit check of the neighbor cost +18, +22 and +20 B.

**The ceilings follow the reading (`drag:DRD-68` property 3).** `aube exec just size` in `packages/drag`, after the merge of `origin/main` at `a73c67d11` and a fresh build ([`checks/size-final.txt`](checks/size-final.txt)). `main`'s drag sources didn't change between `ac309bf46` and `a73c67d11`, and a reading with `main`'s `operation.ts` on the merged tree gave 6782, 6727 and 7647 again.

| Row | Ceiling was | `main` (`a73c67d11`) | Reading, the new ceiling | against `main` |
| --- | --: | --: | --: | --: |
| draggable alone (control 2189) | 2189 | 2189 | 2189 | 0 |
| draggable + lift | 4054 | 4054 | 4054 | 0 |
| example: resize handle | 3265 | 3265 | 3265 | 0 |
| example: drop zone | 4694 | 4694 | 4694 | 0 |
| example: canvas group | 3261 | 3261 | 3261 | 0 |
| freeDrag | 5115 | 5115 | 5115 | 0 |
| freeDrag + bounds + landing | 5583 | 5583 | 5583 | 0 |
| sortable + y | 6822 | 6782 | 6785 | +3 |
| sortable + xy | 6768 | 6727 | 6733 | +6 |
| complete | 7678 | 7647 | 7651 | +4 |

`bench/size/measure.ts` moves the three ceilings to their readings. The other seven rows and the control already equal their readings. `just size` exits 0, and the control doesn't move.

On the merged tree with the new ceilings, drag's whole suite passes in Chromium: 1290 passed in 70 files, the size rows included.

## #637 merged first

#637 (`drag:DRD-76`'s re-base) merged into `main` before this unit and moved the same three ceilings to `main`'s readings, 6782, 6727 and 7647. The merge of `origin/main` at `de4f4ed88` conflicts on those three lines of `bench/size/measure.ts` and takes `main`'s docblock, which now names `drag:DRD-76`. `main`'s drag sources, tests and bench didn't change since `a73c67d11` except for those ceilings.

**The ceilings stay at this unit's readings, 6785, 6733 and 7651.** The merged tree reads them again ([`checks/size-main-637.txt`](checks/size-main-637.txt)), so `drag:DRD-76` moves nothing: no ceiling is above its reading. The owner's approval covers the +3, +6 and +4 B over `main`'s ceilings, and with `main`'s `operation.ts` the merged tree reads 6782, 6727 and 7647, the ceilings `main` has. `just size` exits 0, the control holds at 2189, and drag's whole suite passes in Chromium: 1290 passed in 70 files.

## Main's single landing move and the `try` form

`main` at `ffaf4325a` (`landing-own-place-1`) folds the two landing moves of `#landingTarget` into one `movePlaceholder` call, and moves the three ceilings to its readings, 6772, 6719 and 7637. The merge of `ffaf4325a` wraps that call in this unit's `try`. `DRI-13` in `contract.md` keeps `main`'s sentence with this unit's clause, and both change-record rows. The merge of `origin/main` at `1a39fad2c` follows it, and `main` changes no file under `packages/drag/src` between the two.

**The form is the one the owner chose:** the `getBoundingClientRect` return is inside the `try`, after `movePlaceholder`, and the `catch` is empty. That form alone fails oxlint's `consistent-return` on `#landingTarget`. On the owner's answer of 2026-12-08, a `return undefined;` follows the `try`; lint passes, and every row reads the same bytes as without it.

**The owner approved +5, +3 and +4 B** on _sortable + y_, _sortable + xy_ and _complete_ (Brotli) against `main`, relayed by the coordinator on 2026-12-08. The ceilings move to the readings (`drag:DRD-68` property 3 with `drag:DRD-76`). `aube exec just size` in `packages/drag` on the merge of `1a39fad2c` ([`checks/size-1a39fad2c.txt`](checks/size-1a39fad2c.txt)), with `main`'s `operation.ts` for the `main` column:

| Row | `main` (`1a39fad2c`) and its ceiling | Reading, the new ceiling | against `main` |
| --- | --: | --: | --: |
| draggable alone (control 2189) | 2189 | 2189 | 0 |
| draggable + lift | 4054 | 4054 | 0 |
| example: resize handle | 3265 | 3265 | 0 |
| example: drop zone | 4694 | 4694 | 0 |
| example: canvas group | 3261 | 3261 | 0 |
| freeDrag | 5115 | 5115 | 0 |
| freeDrag + bounds + landing | 5583 | 5583 | 0 |
| sortable + y | 6772 | 6777 | +5 |
| sortable + xy | 6719 | 6722 | +3 |
| complete | 7637 | 7641 | +4 |

`just size` exits 0, and the control doesn't move.

**Verification on the merged tree, in Chromium.** Drag's whole suite passes, 1306 in 70 files, the size rows included, with the empty `catch` before the trailing `return` was added. With it, `landing.browser.test.ts` passes again in drag's source and consumer projects, 112 tests. fmt and lint are clean on `operation.ts` and `bench/size/measure.ts`, and `just typecheck` in drag is clean. Firefox and WebKit run in CI on the head.
