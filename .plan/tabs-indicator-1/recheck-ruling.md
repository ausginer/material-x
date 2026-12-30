# Ruling on the recheck of the tabs' indicator

Ruled 2026-12-28 by the architect of [#1220](https://github.com/ausginer/material-x/issues/1220), on the [recheck](../reviews/tabs-indicator-1/recheck-claude.md) of #1228, read at `232be1f6a`, on the coordinator's task. The [readings](checks/recheck-ruling.txt) are at that commit, in Playwright's three engines unless a line names one.

| Finding | Ruling | Where it is |
| --- | --- | --- |
| `recheck-1`, tier A: no drawn tab is left in the bar | Accepted. It isn't this unit's | [`repo:RD-160`](../decisions/RD-160.md)'s second ruling of 2026-12-28, and [#1233](https://github.com/ausginer/material-x/issues/1233) |
| `recheck-2`, tier B: no row needs the scroll's search | Accepted. A row is owed in this unit | #1220 |
| `recheck-3`, tier A: the first position from a tab without its sheet | Accepted, with a narrower condition. It isn't this unit's | [`repo:RD-270`](../decisions/RD-270.md)'s ruling on it, and [#1234](https://github.com/ausginer/material-x/issues/1234) |
| `recheck-4`, tier C: two sentences of the first ruling | Accepted. Corrected | [The ruling](feature-proof-ruling.md#corrected), and the header of [its readings](checks/next-motion-undrawn.txt) |

## `recheck-1`: no drawn tab is left in the bar

**The new tab's indicator is drawn in its place, without a motion.** `RD-160` property 8 already ends with this for the first selection, and a selection that no frame drew isn't one that the visitor saw. Nothing in the bar is a true place to start from.

**One more case has the defect:** in a drawn container without a selected tab, the page selects the first and then the third in one task. The motion starts at the first, for both elements in the three engines.

**A prerendered container is the exception.** The visitor can have seen the line of the markup's selected tab before the upgrade. Now the motion starts there, also when the page selects another tab in the task of the upgrade, and that stays.

**It is an issue of its own, and not this unit's:**

- `main` has it, #1220 doesn't name it, and #1228 doesn't make it worse.
- I tried a repair in `TabsCore.ts`. It meets the recheck's cases, but it loses the motion of a prerendered container, so the exception needs code of its own.
- With it, 13 of the 141 rows fail in Chromium. Their fixture lets them select a tab before a frame has drawn the first one. With one more frame in it they pass, so the fixture changes too. That is a unit with its own proof, and not a last repair of this one.

**The first ruling said more than #1228 does.** It now names its condition, that the former tab is in the bar, and its status covers only that.

**Rejected:**

- **The behavior as it is, with the ruling narrowed to it.** A page that mounts its tabs with a default selection, and corrects it from its address before the first frame, would show a line that slides from a tab where nobody saw it.
- **The place of the removed tab,** when the page removes the drawn one. The other tabs have moved by then, so that place is another tab's.

## `recheck-2`: the scroll's search

**A row is owed, for each of the two elements.** `RD-270` property 2 requires the search, the first repair removed it, and nothing failed. A trial of the row passes at the head and on `main` in the three engines. Without the search it fails for both elements in WebKit, in two runs of two, and passes in Chromium and Firefox. #1220 has the row's text.

**The tab joins in a task of its own there,** and not in a frame's callback, where `recheck-3` would make the row fail at random.

## `recheck-3`: a first position from a tab without its sheet

**The condition is narrower than the finding says.** The tab joins in a frame's callback, and the page created it before the container:

| The selected tab was created  | WebKit, pages in which it stays cut off |
| ----------------------------- | --------------------------------------: |
| Before the container          |                                37 of 64 |
| After the container was drawn |                                 0 of 64 |

- **It doesn't matter** whether the bar was scrollable before, or whether another tab was selected.
- **A new bar with a selected tab** isn't hit, in 40 pages at the head and 40 on `main`.
- **On `main`** the reviewer's case is cut off in 18 of 20 pages, and at the head in 20 of 20.

**`RD-270` doesn't say what must happen.** The first frame does show the tab as it is drawn there, and property 4 then forbids another scroll. So the decision has a ruling: a frame that draws the selected tab without its sheet isn't the first frame.

**The witness doesn't need WebKit's chance.** A row that takes the tab's adopted sheets away for one frame reads the defect in the three engines, each time.

**A trial of a few lines meets it.** The bar waits while the selected tab has a box and its indicator has none. In WebKit 41 of 64 pages drew the tab without its sheet, and none stayed cut off. The tabs' three behavior files pass with it in WebKit and Chromium.

## What the implementer owes before the closure

1. **The row of `recheck-2`,** by #1220's text.
2. **The report:**
   - the row, and the new totals;
   - the mutation without the search, in the three engines, now with its failing rows in WebKit;
   - the reason under the table. The order of the observers explains Chromium alone, and in WebKit the search is what shows the tab;
   - _"WebKit leaves only the first tab that a page adds without its sheet"_ also says that the page created the tab before the container;
   - the last paragraph on the ruling's probe says that the ruling is corrected.
3. **The description of #1228:** the row, and one sentence that a bar without a drawn tab is #1233's.
4. **The checks:** format, lint and types of the changed files, and the tabs' three behavior files in the three engines. `verify` passes on the new head.

**No production file changes.** If one does, the recheck of the three engines is owed again.

**A short recheck follows,** of the new row alone: it passes in the three engines, and fails in WebKit without the search. The proof of the recheck stands for the rest.

## Not read

- Safari itself, and the painted pixels.
- Why WebKit lays the tab out without its sheet, and in which order each engine calls the observers.
- What a frame draws of a prerendered container before its upgrade. The probe's markup has no sheet, and reads the motion after the upgrade.
- The trial for `recheck-1` in Firefox and WebKit, and the other files that use the tabs with either trial.
