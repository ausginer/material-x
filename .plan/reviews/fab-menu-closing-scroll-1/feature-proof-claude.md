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

## Recheck of the repair for the motion alone

By the reviewer, on the coordinator's task, 2026-12-30. **Read at** `34f00d551`, against `8fb37c922`. **Subject:** the repair `1e3b00919` and its records, by the [ruling](../../fab-menu-closing-scroll-1/feature-proof-ruling.md). **Contract:** #1318 r2. The merge of #1316 isn't read.

**Verdict: properties 3 and 4 of #1318 r2 hold in Chromium, Firefox and WebKit, and `reviewer-1` and `reviewer-2` are repaired.** One new finding, `reviewer-3`, is tier C and doesn't hold the unit. `verify` passes on this head, in [run 52842469333](https://github.com/ausginer/material-x/actions/runs/52842469333), where Firefox and WebKit are skipped.

The runs are in parts 12 to 17 of [checks/proof.txt](checks/proof.txt).

| Reading | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The three affected files, unmutated (12) | 302 pass | 298 pass, 4 skipped | 298 pass, 4 skipped |
| The FAB menu's rows on reduced motion, in `reduced-motion.browser.test.ts` (12) | 14 pass | 14 pass | 14 pass |
| The 5 new rows without the declaration (13) | 3 fail | 3 fail | 3 fail |
| With the declaration at all times (13) | 2 fail | 2 fail | 2 fail |
| Without the transition that holds the value (13) | 2 fail | 2 fail | 2 fail |
| With a hold that ends 150ms too early (13) | 2 fail | 2 fail | 2 fail |
| Without the style's read before the state `open` (13) | 5 pass | 5 pass | 1 fails |

- **The implementer's claim on the read is right.** Without it, the row on an opening from a closed FAB menu fails in WebKit alone. The new comment beside the read names WebKit, so the difference between the engines isn't a finding.
- **The position, in WebKit** (14). With the unit's styles, 0 of 80 openings don't end at the items' end, and 0 of 20 closings change the position. With scroll anchoring always on, it is 6 of 80 and 1 of 20 in the same runs.
- **Changed items at rest** (14, 15). When the label of the first item goes on to more lines, the last item stays in Firefox and WebKit, with the items at their end and between their ends. In Chromium it moves by 72px, with and without the unit's styles, as the ruling says.
- **The other ways to close, in WebKit** (16). The 22 closings of part 6 keep the position and the list's edges in each frame read.
- **A closing that starts during an opening** (17) has `none` in each frame read and keeps the position, in the three engines. No row or earlier probe read it.
- **The time of the hold** (17). With six items the value is `auto` 13 to 17 ms after the last item has stopped. With one item it is 166 to 200 ms, by frames, where the styles give 150ms. Property 4 allows 0.2 s.
- **Reduced motion** (14, 17), in the three engines. An opening has `auto` from the first frame read, and a closing has `none`. The first item is at one place in all frames of each, so the items take their place at once and don't move after it. All 40 openings end at the items' end, and none of 20 closings changes the position, in each engine. That settles what the ruling and #1318 r2 name as not read.
- **The minified styles** keep the transition and `allow-discrete`, read by Lightning CSS on the two declarations alone.
- **The comments.** The `comments` agent read `useOpenPart.ts`, `main.styles.css` and `fab-menu.browser.test.ts`, the last one not whole. Its growth report: _"No JSDoc of an exported declaration or its member changed."_ It found no lost condition, and one point, which is `reviewer-3`.
- **Baselines:** no proposal is owed. The repair changes no value that is drawn at rest.

### reviewer-3

**Tier C. Two one-line JSDocs in the test file repeat the names of their helpers.**

- **Current behavior.** In `fab-menu.browser.test.ts`, _"Starts a closing of an open FAB menu."_ is on `startClosing` (line 1485), and _"Starts an opening while the closing is still drawn."_ is on `startOpeningDuringClosing` (line 1493). The third helper, `startOpening`, has none.
- **Why it is a problem.** `CONTRIBUTING.md`, _Comments and JSDoc_, asks to remove code narration. A reader does nothing differently because of either sentence.
- **Required property.** A comment on a helper says something that its name and its short body don't.
- **Its weight.** It can go with the next change of the file, and needs no recheck.

### Mutations of the recheck

- **Repeated in the three engines:** each row of the table. The two that the ruling asks for are the first two, and the implementer's other two are repeated because they turn on transitions and on the top layer. The hold that ends too early is the reviewer's own.
- **Not repeated:** the fallbacks and the scroll to the end, which the repair doesn't change. Parts 2 to 5 stand for them.

### Not run in the recheck

- Safari itself, and touch.
- The other ways to close in Chromium and Firefox after the repair. Part 6 read them before it.
- A full run of `verify` in Firefox and WebKit.
- A quiet machine: the load was 16 to 38 on 12 cores.

## Recheck after the merge of `main`

By the reviewer, on the coordinator's task, 2026-12-30. **Read at** `44634c233`, against `main` at `3e21ccba5`. **Subject:** the merge `3adf650f2` and the repair of `reviewer-3`, `44634c233`, by _The closure_ in the [ruling](../../fab-menu-closing-scroll-1/feature-proof-ruling.md).

**Verdict: the merge adds nothing to the unit, `reviewer-3` is repaired, and there is no new finding.**

- **The diff.** `3e21ccba5..3adf650f2` equals `6811d5632..ea6e98463`, but for the closure's own section in the ruling, which `552acc0a1` added after `ea6e98463`. Against `6811d5632..552acc0a1`, only one index line and three hunk headers differ, all of `fab-menu.browser.test.ts`.
- **The conflict.** The merge made again has one, on the comment in `useOpenPart.ts`, and its resolution is this unit's text.
- **`reviewer-3`.** `44634c233` removes the two sentences and nothing else.
- **The comments.** The `comments` agent read `3adf650f2..44634c233`, which changes `fab-menu.browser.test.ts` alone, and read that file not whole. No findings. Its growth report: _"No JSDoc of an exported declaration or its member changed."_
- **`verify`** passes on `44634c233`, in [run 52861478040](https://github.com/ausginer/material-x/actions/runs/52861478040), where Firefox and WebKit are skipped.
- **Not run:** any engine or mutation, as the ruling says. #1318 r3 isn't read, because the issue is still at revision 2.
