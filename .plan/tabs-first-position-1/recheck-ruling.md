# Ruling on the recheck of the tabs' indicator and the bar's first position

Ruled 2026-12-29 by the architect, on the [recheck](../reviews/tabs-first-position-1/recheck-claude.md) of #1241, read at `22d49fb15`, on the coordinator's task. The code is that of `f431a1c98`. I read the recheck's readings and mutations and didn't repeat them. My one run is on the older row.

| Finding | Ruling | Where it is |
| --- | --- | --- |
| `recheck-1`, tier B: three lines that no row needs | Accepted. Three rows are owed before the merge, for each element. The code stays | [`repo:RD-270`](../decisions/RD-270.md)'s third ruling of 2026-12-29, and [#1234](https://github.com/ausginer/material-x/issues/1234) revision 3 |
| `recheck-2`, tier C: a comment in `TabsCore.ts` | Accepted. Repaired in this unit | Below |
| The older row that failed once in WebKit | A finding, tier B, and not one that this unit causes. Repaired in this unit | [#1274](https://github.com/ausginer/material-x/issues/1274) |

## `recheck-1`: the rows are owed

**Each line does something that a visitor sees,** in the three engines and for both elements, and no row fails without it. For the two calls of `start()` this unit is the cause: rows needed them at `f22b69630`. It is the same defect as `proof-4`, which got its row.

**First I asked whether the two calls could go,** because each only keeps a hidden tab from moving the bar when it is shown. The records didn't settle it: `RD-270`'s ruling of 2026-12-28 calls the first frame the one that _draws_ the selected item, and a hidden item isn't drawn. Without the calls, the bar would wait for that item and go to it. That is less code, and the selected tab would be in view.

**The calls stay, and a hidden item doesn't postpone the first frame,** for these reasons:

- **The visitor's place.** The page selects a hidden tab, the visitor scrolls the bar, and the page shows the tab much later. Without the first call, the bar would leave the visitor's place then, because the page selected that tab. I conclude this from the source and didn't run it.
- **One rule before and after the first frame.** After it, a hidden tab that is shown moves nothing, by property 4 and its rows. A page can't tell whether the bar has had its first frame.
- **It is what `f22b69630` does,** and the proved code does too.

`RD-270` now says so.

**The third line,** `kept = 0`, has no such question. Without it, the bar takes the visitor back to an older place of theirs, against property 3.

## `recheck-2`: the comment

The JSDoc of `useTabsBehavior` says that any selection of the page before the first frame moves the bar. **It must name the item that is selected in that frame:** the bar starts where the visitor scrolled it, unless the page selected that item.

## The older row

**It is a finding,** because the merge queue runs the row in WebKit, and a late frame fails it with the component right. That is tier B, an unsound instrument. The recheck is right that this unit doesn't cause it.

**A second row has the same defect.** With each frame's request 500ms late, two rows of the file's 72 fail in WebKit ([run](checks/recheck-ruling-late-frames.txt)). The other is _should move it again when the page selects another tab during the motion_.

**It didn't hold the merge by itself:** neither row failed in the last 200 runs of the queue. I take the repair into this unit because an implementer and a recheck are owed anyway, the unit already changed both rows, and a unit of its own would cost more than the repair.

**A way that I expect to work:** the row takes the motion in the task of the selection, where the recheck found it in 1200 readings of 1200. I didn't try it on the rows.

## #1255

**The two pull requests are joined by one property:** a motion starts only at the item whose indicator a frame drew last, and only while the container still holds that item. The first half is this unit's `drawn`, and the second is #1255's check, which is #1218's property 4. The text of either side alone loses the other half.

- **Whichever merges second** makes that change, and keeps the rows of both. #1255's two rows fail without it.
- **It was tried:** the [feature proof of #1255](https://github.com/ausginer/material-x/blob/material-x/release-update-1/.plan/reviews/release-update-1/feature-proof-claude.md) joined the two in Chromium, and all 189 rows of the three files passed.
- **The joined condition is a change of source,** so it gets a short recheck in the three engines. If #1241 is second and #1255 has merged by then, the recheck below covers it.

Nothing is owed for it in #1241 while #1255 hasn't merged.

## What the implementer owes

1. **The three rows of #1234 revision 3,** for each of the two elements, in the group _the first frame of a scrollable_. The recheck's [probe](../reviews/tabs-first-position-1/probes/recheck-survivors.browser.test.ts.txt) has the steps.
2. **Their mutations,** in Chromium: each of the three, alone, fails its row for both elements.
3. **The two rows of #1274,** with its two witnesses. The first one runs in WebKit, because only WebKit shows it.
4. **The comment of `recheck-2`.** No other line of `packages/material-x/src/` changes.
5. **The report:** the new rows and totals, the three mutations, and the two repaired rows.
6. **The description of #1241:** `Closes #1274`, and the count of the rows if it names one.
7. **The checks:** format, lint and types of the changed files, and the tabs' three behavior files in Chromium. `verify` passes on the new head.

**A short recheck follows,** in the three engines: the three new rows with their mutations, the two rows of #1274 with its witnesses, and the comment. The rest of the proof stands, while no code of the tabs changes but that comment.

## Not read

- The recheck's own runs, which I read and didn't repeat.
- The two rows of #1274 in Firefox with late frames, and the rows of other components that read a motion one frame after they start it.
- Safari itself, and the painted pixels.
