# Ruling on the feature proof of the tabs' indicator and the bar's first position

Ruled 2026-12-29 by the architect, on the [feature proof](../reviews/tabs-first-position-1/feature-proof-claude.md) of #1241, read at `6262be76c`, on the coordinator's task. The [readings](checks/feature-proof-ruling.txt) are at that commit and at `f22b69630`, in Playwright's three engines, with a [probe](probes/feature-proof-ruling.browser.test.ts.txt).

| Finding | Ruling | Where it is |
| --- | --- | --- |
| `proof-1`, tier A: a visitor's place is left | Accepted. Repaired in this unit | [`repo:RD-270`](../decisions/RD-270.md)'s ruling of 2026-12-29, and [#1234](https://github.com/ausginer/material-x/issues/1234) |
| `proof-2`, tier A: the content gets shorter | Accepted. Repaired in this unit, by the same change | The same two |
| `proof-3`, tier B: a row that fails at random in WebKit | Accepted. The row is repaired, and #1234's condition was wrong | #1234 |
| `proof-4`, tier B: no row needs the line on `latest` | Accepted. A row is owed | #1234 |
| `proof-5`, tier A: a selection in the page's own resize observer | The property is narrowed. The code stays | [`repo:RD-160`](../decisions/RD-160.md)'s ruling of 2026-12-29, and [#1233](https://github.com/ausginer/material-x/issues/1233) |

## `proof-1` and `proof-2`: one cause

**The bar moves before its first frame.** It scrolls when the page selects a tab, and has to tell its own place from the visitor's in the frame. `proof-1` is a place that it takes for its own without having moved. `proof-2` is its own place after the browser has changed it.

**The approach: before its first frame, the bar doesn't move.** In that frame it decides once, from three facts: whether the page selected the tab that is selected now, whether the bar is at its start, and where the tab is. Then no place is the bar's own, and neither finding has a case.

- **The upgrade is the same.** The bar has the visitor's place back in that frame, and then the same decision applies.
- **The unit's cases 2 and 3 need no code of their own.** The bar never goes to a tab that the page left, and no smooth scroll starts before the frame.

**I tried it with a few lines** in `useBarScroll.ts` and `TabsCore.ts`:

- Each case of the two findings is right, for both elements, in both directions and in the three engines.
- The 165 rows of the tabs' two behavior files pass in Chromium. Firefox and WebKit pass each row that they run.
- When the page makes the first selection in its own resize observer, the tab is in view in the frame that is drawn, as at the head.

**One case more is right with it.** The visitor has scrolled the bar, and the page selects a tab out of view, leaves it and appends a selected one. The visitor's place stays. The head goes to the appended tab, and `f22b69630` to the one that the page left.

**What it costs:**

- A script that reads the bar's position between its selection and the first frame reads the old one. No property promises it the new one.
- When the page selects a tab that has no sheet yet, and the visitor scrolls the bar before the tab has it, the bar shows the tab. That is a frame in WebKit, and property 1 comes first.

**Rejected: a repair of each finding alone.** The bar would take a place for its own only when it moved, and would compare it with the end of its content. The first loses a tab that the page selects before it has its sheet, so that needs a case too. The second would depend on each engine's rounding, and wouldn't cover a content that gets shorter and then longer again before the frame, the probe's "two steps". I tried neither.

## `proof-3`: the tab's sheet in WebKit

**#1234 said that a tab which the page creates after the container isn't hit. That is wrong.** The reviewer read it in 12 of 320 frames, and I read it in 19 of 72, for a tab that joins in a task of its own. `RD-270` names no such condition, so it stands, and #1234 is corrected.

**The component is right there:** the bar waits for the sheet, and the tab is in view in the frame that has it. A row that reads one frame can't require more.

## `proof-4`: the row

It selects a tab, removes it while it is selected, and appends a selected one. With the approach and without the line, the appended tab stays out of view, and none of the 165 rows fails. So the row is still needed.

## `proof-5`: when a frame has drawn a tab

**A tab counts once the container has read its indicator in a frame's layout.** The page's own resize observer runs in the same frame, after that. A selection there can start a motion at a tab that the frame then doesn't show.

**The container can't tell the two apart without losing a motion that is right.** Nothing tells it that a frame has been painted:

- **If it waits for the next frame's callback,** a selection in a task between the two frames has no motion, although the visitor saw the tab.
- **If it waits for a task,** the page's own task can come first, with the same loss.

Each loses a motion that the visitor should see, for a case in which I know no page. I tried neither. The line ends in its right place, and `f22b69630` has the same motion. So the property gives it up by name.

**The tier stays A,** because a visitor could see it.

## The report's five cases

Each is right by the decisions, as the feature proof says. #1233 now names cases 1, 4 and 5, and #1234 cases 2 and 3.

## What the implementer owes

1. **The repair of `proof-1` and `proof-2`,** by `RD-270`'s ruling of 2026-12-29 and the approach above. The code is the implementer's to design, and an argument against the approach is welcome.
2. **The rows of #1234** that don't exist yet, for each of the two elements, and the repair of the row of `proof-3`. Check the other rows that read the first frame of a tab which the page has just added, by the same property.
3. **The mutations,** in Chromium: each of the report's table that still applies, at the new head, and the line of `proof-4`. The new rows on `f22b69630` and on `6262be76c` fail or pass as #1234 says. The mutations of code that is gone leave the table.
4. **The report:** how the bar takes its first position, the new rows and totals, the mutations and the size. The cases point here.
5. **The description of #1241:** the bar doesn't move before the first frame that draws the selected tab, and a place where the visitor scrolled it stays unless the page has selected the tab that is selected then.
6. **The status sentence** of `RD-270`'s ruling of 2026-12-29.
7. **The checks:** format, lint, types and the legacy scan of the changed files, and the tabs' behavior files and the shared files that use the tabs, in Chromium. `verify` passes on the new head.

**No change of `TabsCore.ts` for `proof-5`.**

**A recheck follows,** in the three engines: the change of the bar, the new rows and their mutations, the reviewer's cases "visitor", "shorter" and "scrolled by the visitor", and #1174's rows of the site. In WebKit the row of `proof-3` runs often enough to meet a frame without the sheet. The proof of #1233 stands while the code of the indicator doesn't change.

## A frame that doesn't come

Ruled 2026-12-29 by another architect, on the implementer's question at `2f711e512`, on the coordinator's task. In one task, a page selects a tab of a drawn bar, leaves it and appends a selected one, and nothing asks for a frame after that. WebKit sometimes draws the appended tab without its sheet and then draws no other frame. The bar waits at its start, with the selected tab out of view: in 26 of 120 readings, and in 192 of 250 of another run ([readings](checks/idle-page.txt)).

**The bar asks for no frame,** by [`RD-270`](../decisions/RD-270.md)'s second ruling of 2026-12-29. The code doesn't change.

- **The decision holds.** The first frame is the one that draws the tab with its sheet, and it hasn't come. When it comes, it shows the tab, in each of these readings.
- **It isn't worse than `f22b69630`,** which never shows the tab after these steps, in 250 of 250.
- **#1234's main case doesn't have it:** the page created the tab before the container, and it joins in a frame's callback. I read 20 pages that ask for no frame ([readings](checks/idle-first-in-page.txt), [probe](probes/idle-first-in-page.browser.test.ts.txt)). WebKit left the sheet out in 14, and drew the next frame without being asked. The bar showed the tab in all 20, and with the tabs' source of `f22b69630` it stayed cut off in 18.
- **The step alone isn't enough.** In 60 more pages the tab also joins in a frame's callback, and the page created it after the container, or selects and leaves another tab first, or both. WebKit left the sheet out in 32, and the bar showed the tab in all 60.
- **Without the tab that the page selects and leaves,** the implementer read it in none of 400.

**Rejected: the bar asks for frames while the selected tab has no sheet.** The implementer would take this, because the bar draws no scrollbar and the selected tab is out of sight. One request showed 48 of 49 such tabs. Asking until the sheet is there needs an end for a hidden tab, which never has a box. No row would fail each time without that code, and the missing frame was read only in Playwright's headless WebKit.

**The rows** ask for frames until the selected tab has its sheet, and #1234 says so. No row is owed for this case.

**Not read:** Safari itself, a page that isn't in an iframe, the painted pixels, and whether other elements are drawn without their sheet in the same way.

## Not read

- Safari itself, and the painted pixels.
- The other files that use the tabs with the trial, and the site's rows.
- A page that selects in its own resize observer a tab deeper than the ones that the probe observes.
- Why WebKit lays the tab out without its sheet.
- **A tab beside the selected one that gets its sheet after it.** The reviewer read that the selected tab then ends cut off, when a probe takes the sheet away. WebKit wasn't seen to do it by itself, so nothing is owed, and `RD-270` names it as not covered.
