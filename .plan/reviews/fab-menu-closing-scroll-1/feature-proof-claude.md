# Feature proof: the FAB menu's scroll position while it closes and after an opening during closing (#1318, #1321)

By the reviewer, on the coordinator's task, 2026-12-30.

**Verdict: the properties of #1318 r1 hold in Chromium, Firefox and WebKit, and the 14 new rows show the repair of the closing.** Two findings are the architect's to rule on before the unit is accepted. Both are about `overflow-anchor: none`, the repair of the second cause: it changes more than the openings (`reviewer-1`, tier A), and no row shows it and the contract doesn't say so (`reviewer-2`, tier B).

**On the coordinator's question: the contract owes the statement, and not a row that reads the scroll position.** `reviewer-2` has the reason.

- **Read at** `279f69867`, against `f27467c38`. The changes of #1316 below that commit aren't read.
- **Contract:** [#1318](https://github.com/ausginer/material-x/issues/1318) r1, read with `.scripts/finding.sh`, and `repo:RD-196` properties 5 and 11.4, read at `279f69867`.
- **`verify`** passes on the head, in [run 52824493523](https://github.com/ausginer/material-x/actions/runs/52824493523). Its `firefox` and `webkit` jobs are skipped, so the two engines are read locally.
- **Baselines:** no proposal is owed. The fallbacks act only in a layout that isn't drawn, and scroll anchoring moves nothing in a picture that rests.

## What holds

The runs are in [checks/proof.txt](checks/proof.txt), by its part numbers.

| Reading | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The three affected files, unmutated (1) | 297 pass | 293 pass, 4 skipped | 293 pass, 4 skipped |
| The 14 new rows without the three fallbacks (2) | 14 pass | 14 pass | 14 fail |
| The 14 new rows without the fallbacks of the sides (3) | not run | not run | 2 fail |
| The rows on scrolling without the scroll to the end at an opening (5) | 16 of 32 fail | 16 of 32 fail | 16 of 32 fail |
| The rows on scrolling without `overflow-anchor: none` (4) | 32 pass | 32 pass | 32 pass |

- **The rows that pass in Chromium and Firefox without the fallbacks aren't a finding.** The contract says that the loss is WebKit's alone.
- **Property 1 holds for the closings that no row reads** (6): a press on an item, a press outside, `Shift+Tab` from the FAB, `Escape` with focus in an item, a dialog that opens, the size `medium`, a CSS `zoom` of 1.5, reduced motion, a right-to-left direction, and a FAB in the middle of the window. From the items' end and from between their ends, in the three engines, the position and the list's edges are the same in each frame read. The motion ran in its own time, and WebKit drew 5 to 16 frames of each closing.
- **The comment that went from `useOpenPart.ts`** loses no condition that still holds: the implementer's probe reads the box between the two popovers, and the position stays with the fallbacks. I read that in his record and didn't run it again.

## Findings

### reviewer-1

**Tier A. `overflow-anchor: none` turns scroll anchoring off for as long as the FAB menu is drawn, so in Firefox and WebKit the items now move when the page changes an item above them.**

- **Current behavior** (11). A FAB menu is open and rests, with its items between their ends, and the page changes the first item, which is out of view. The last item's top edge, with scroll anchoring and in the unit:

  | The change | Firefox, before | Firefox, the unit | WebKit, before | WebKit, the unit |
  | --- | --- | --- | --- | --- |
  | Its label goes on to more lines | 166 to 166 | 166 to 238 | 166 to 166 | 166 to 238 |
  | An item is added before it | 166 to 166 | 166 to 226 | moves | moves |
  | It is removed | 166 to 166 | 166 to 106 | moves | moves |

  With the items at their end, the longer label moves the last item by 72px, behind the close button, in WebKit too, where it stayed before. In Firefox it moved by 38px before and moves by 72px now. When the first item is removed there, the unit is the better one: the last item stays, and before it moved by 38px.

- **In Chromium nothing changes.** Its readings are the same with and without the declaration.
- **Why it is a problem.** A person can press an item that has just moved under the pointer. The cause that the declaration repairs is WebKit's and only during an opening, and the declaration acts in every engine and at every time. [`repo:RD-270`](../../decisions/RD-270.md) rejected the same declaration for the navigation rail, partly because _"it would turn the anchoring off for a rail whose items change"_. The unit's report, its comment in the style sheet and #1321 don't name the cost.
- **How far it reaches.** Only a page that changes the items while the FAB menu is open, in a window too short for them. That is rare, and no property of `RD-196` names it.
- **Required property.** The items that a person sees keep their place when the page changes an item out of view while the FAB menu is open, wherever they did before this unit. Or the contract accepts the change and says why.

### reviewer-2

**Tier B, on the contract. The witness that #1318 names for `RD-196` property 5 can't show the loss by scroll anchoring, and the contract doesn't say that this part of the property has no row.**

- **Current behavior.** Without `overflow-anchor: none`, each of the 32 rows on scrolling passes in the three engines (4), the new rows on an opening during closing included. The report says so, and the contract doesn't, because it knows one cause only.
- **The loss is real, and small and rare.** The implementer's probe, run again, loses the end in 16 of 80 openings, by 1 to 29px, and in none of 80 with the declaration (7). Without the probe's own reads in each frame it is 2 of 80, by 1px and by 18px (8). So a person can meet it.
- **A row that reads the position isn't owed, because I found none that would be sound.**
  - A motion that a script steps through never has the loss, in 40 openings, 30 of them with a layout forced in each frame (10).
  - In its own time, the share of lost openings goes with the machine's load. It is 16 of 80 in one run and 0 of 40 in a later one with the same reads and less load. A slower motion, a busy main thread or a forced layout gives 0 to 3 of 20 (9).
  - So a row that repeats the opening 20 times would take about 10 s or more, and could still pass without the repair on a quiet machine. A pass of it would prove nothing.
- **What a row could show** is the declaration itself, by its computed value. That row would fail when the declaration goes, and would say nothing of the position. Whether the repository wants it is the architect's call, and depends on the ruling on `reviewer-1`.
- **Why it is a problem.** The declaration can go in a later change with every row passing, and a reader of the contract would take the rows for the proof that every opening ends at the items' end.
- **Required property.** The contract names the second cause, and says which evidence stands for it: the implementer's probe, or a row.

## Mutations

- **Repeated in the three engines:** the fallbacks (property 1, and `RD-196` property 11.4), `overflow-anchor: none` and the scroll to the end (`RD-196` property 5).
- **Repeated in WebKit alone:** the fallbacks of the sides, because the loss is WebKit's.
- **Read from the implementer's record:** the other fallbacks that his probe compares, `0px` and `max-height: 100%`.

## Not run

- Safari itself, and touch. Every reading of WebKit is of Playwright's build.
- WebKit's source. That the layout without the anchor is the cause stays an inference, as the report says. The readings here agree with it.
- A full run of `verify` in Firefox and WebKit.
- A quiet machine. The load was 15 to 54 on 12 cores, and the counts of the lost openings depend on it.
