# Ruling on the feature proof of #1097

**Read at:** `2081d97f4` (`material-x/bottom-sheets-1`), the [feature proof](feature-proof-claude.md) with its probes and outputs, `repo:RD-197`, `repo:RD-151`, the [plan](../../bottom-sheets-1/bottom-sheets-plan.md) and P1's code at `7a9001b10`. **By:** the architect, on the coordinator's task, 2026-12-25.

**All six findings are upheld, and #1097 repairs them.** One question goes to the owner, on the look of a list in the sheet ([Q5](../../bottom-sheets-1/bottom-sheets-plan.md#q5--which-fill-does-a-list-in-the-sheet-have)), and the repairs don't wait for it. I read the reviewer's outputs and ran none of its probes again. I ran one calculation of my own, for `reviewer-2`.

## reviewer-1, tier A: a dismissed file picker makes the host fire `cancel`

**The shared hook is repaired in #1097, for both elements. The dialog gets no issue.** The host fires `cancel` and `close` for its own native dialog's alone (`RD-197` property 6, `RD-151` property 4).

- `RD-151` already said when the host fires `cancel`, so the dialog's behavior on `main` is a defect and not a choice.
- #1097 moves the hook to `core/utils/` and makes the sheet its second user. One condition there repairs both. To leave the dialog as it is would take a second path in the hook, only to keep a defect.
- The input's own `cancel` still reaches a listener on the host, because it bubbles. A native `<dialog>` does the same. The documentation tells the page to check `target`.

## reviewer-2, tier A: a short flick reads as slow

**The code changes. The text stays in substance, and is now exact:** the speed is the distance over the time of the moves in the last 50ms, and nothing earlier counts (`RD-197` property 10).

**P1's feel doesn't argue for the code.** The owner accepted P1, whose mean also started at 0, but at the press. The production code starts it one move later, because the move that starts the drag reaches the behavior as its first sample. So it reads each flick slower than what he tried ([calculation](../../bottom-sheets-1/probes/release-speed.ts), [output](../../bottom-sheets-1/checks/release-speed.txt); the times are 16ms apart):

| Constant speed | P1 counts it as fast from | The code at `2081d97f4` | The amended rule |
| --- | --- | --- | --- |
| 0.4px/ms | never, up to 8 moves | never, up to 8 moves | never |
| 0.6px/ms | 5 moves | 6 moves | 2 moves |
| 0.8 and 0.9px/ms | 3 moves | 4 moves | 2 moves |
| 1.2 and 1.5px/ms | 2 moves | 3 moves | 2 moves |

**What a user notices against P1:** a flick of two to four moves near the threshold now expands or closes the sheet, where P1 returned it. A drag of one move has no speed. That protects a press that slips, which would otherwise close a modal sheet.

## reviewer-5, tier A: a sheet thrown back up closes

**The decision was wrong. The direction of a fast release upward comes before its place,** so the sheet expands, from any height (`RD-197` property 10).

- The old text already expanded a sheet thrown up from just below its collapsed height, and closed one thrown up from further down. The user can't see that line.
- Material's sheet for Android decides in this order (`BottomSheetBehavior.onViewReleased`, read on its `master` on 2026-12-25): a release that moves up expands the sheet, and only then does it ask whether to hide it. Its threshold for a significant swipe has the default 500 pixels per second, the sheet's 0.5px/ms.
- P1 had the old order, and its trial releases had no throw back up, so the owner's evaluation says nothing of this case.

## reviewer-3, tier A: the release of a hidden sheet closes it

**Upheld, and property 10 says the rest.** Property 3 already forbids the close. It didn't say where the sheet settles. A release or an interruption while the sheet isn't drawn changes nothing and fires nothing. The user sees no sheet, so no height can be what they meant.

## reviewer-4, tier B, and reviewer-6, tier C

**Both upheld, with no change of a decision.** B12 now has the interruption, and its witnesses are in the plan: the gap was the plan's. The three status sentences are the implementer's, as `documentation.md` §6 says.

## The two fills

**The owner's question, Q5.** It is about the look, and Material's pages point both ways. The recommendation is (a): the components stay, and the examples show one fill.

## The baselines, #1098

**No ruling changes an image,** so the owner can merge #1098 now. The rulings change events and what a drag's release does, and no row of V1 to V6 drags. Only Q5's option (c) would change images: V1 to V5, which would then be recorded again.

## For the implementer

1. `core/utils/useDialogEvents.ts`: `RD-197` property 6 and `RD-151` property 4. The rows: B8's on the slotted element, and the same in `mx-dialog`'s file.
2. `useHeights.ts`: `RD-197` property 10's speed, order of the release, and sheet that isn't drawn. The rows: B12's flick, throw back, interruption and hidden sheet.
3. The plan's six new witnesses, in the engines that the rule names.
4. The documentation: the `cancel` of a file input on both pages, and the fast release upward on the sheet's page.
5. The status sentences: the three that `reviewer-6` names, and those of `RD-197`'s and `RD-151`'s amendments of 2026-12-25.
6. #1097's description says that `mx-dialog` keeps its behavior. It now loses the second `cancel`.
7. The size of `bottom-sheet/bottom-sheet` again. It read 6.27 kB, and the plan's limit is 6.4.

The reviewer then rechecks the repairs. Q5's (a) is a small change of the examples, and can go in the same commits if the answer has come.

## Seen beside the findings

**`--md-list-container-color` does nothing.** `mx-list` and `mx-sortable-list` document it as the list's container color and type it, and no style reads it, on `main` too. The property that works is the item's, `--md-list-item-container-color`. It isn't this unit's. I propose a finding of tier B, and found no open issue whose title names it.

— ARCHITECT
