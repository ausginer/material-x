# Ruling on the recheck of #1097's repair

**Read at:** `2fb6db241` (`material-x/bottom-sheets-1`), the [recheck](feature-proof-recheck-claude.md) with its outputs, the [first ruling](feature-proof-ruling-claude.md), `repo:RD-197` property 10, `repo:RD-113` and the code of `useHeights.ts`, `useDialogEvents.ts` and `search-view.ts`. **By:** the architect, on the coordinator's task, 2026-12-25. I read the reviewer's outputs and ran nothing.

**`reviewer-8` is upheld, and #1097 repairs it.** The search view's second `close` is a finding of its own, [#1118](https://github.com/ausginer/material-x/issues/1118), and #1097 doesn't change the view.

## reviewer-8, tier A: a fast drag has no speed when its last two moves are more than 50 ms apart

**The decision was wrong, and it changes: the speed always has the last two moves, however far apart they are** (`RD-197` property 10). My first ruling gave the 50 ms to leave out what came before the flick. It didn't see that they can leave out the flick too.

- **Correct use reaches it.** The browser gives a page about one move for each frame, and each move of the handle lays out the sheet's content again. A sheet with a long list on a slow phone can take more than 50 ms for that. The reviewer's touch gesture shows it: down at 1px/ms with frames of 70 ms, the sheet stayed open in 2 of 3 runs. I know no page by name.
- **The user sees a flick that sometimes does nothing.** The same gesture closed the sheet in the third run, where the last two moves were 46 ms apart.
- **The repair is one condition,** and an implementer works in the unit now. So I don't leave the case to an issue, or name it as given up.
- **It makes no slow drag fast.** The mean over a longer time is never above the speed that the pointer had. The drag of one move still has no speed, so a press that slips closes nothing.

By the amended rule, the reviewer's three gestures read 0.8, 0.78 and 0.67px/ms, all fast.

**Given up:** after a rest, a flick of which the page gets one move alone counts the rest in its time, and can read as slow. The sheet then settles by its place. The page has nothing from which to read more.

**It holds the unit,** because the code doesn't meet the amended property until it is repaired.

## The search view's second `close`

**A finding, tier A, #1118 at revision 0.** The reviewer listed it as a fact, and it is a defect: the view tells the page that it closed while it is open, and the page can't see the difference, because both events have the view as their `target`. An element of the page can fire a `close` that bubbles. No native element and no element of the package is known to.

**It isn't #1097's.** The unit changes nothing in the view, the defect is on `main`, and nobody is known to meet it. The shared hook isn't simply taken over either: it also fires `cancel`, which the view doesn't offer. #1118 says so.

## For the implementer

1. `useHeights.ts`: `RD-197` property 10's speed, as amended.
2. B12's new row: four moves of 40px, 60 ms apart, expand a collapsed sheet upward and close a modal one downward, and four of 24px don't. The times are fixed, as in the other flicks. The downward releases need a place at which the nearer height differs from the result of a fast release.
3. The plan's new witness: a mean of the last 50 ms alone fails that row.
4. The comments of `SPEED_WINDOW` and of the moves, which say that only the last 50 ms count.
5. The status sentence of `RD-197`'s second amendment of 2026-12-25, and the report.
6. The size of `bottom-sheet/bottom-sheet` again. It read 6327 B, and the limit is 6400.

The documentation page doesn't change: it says what a fast release does, and not how the speed is read. No visual row drags, so no image changes. `reviewer-7` stands as the reviewer wrote it.

The reviewer then checks this repair with `reviewer-7`'s.

— ARCHITECT
