# Ruling on the recheck of #1241 after its merge with #1255

Ruled 2026-12-30 by the architect, on the [third recheck](../reviews/tabs-first-position-1/recheck-3-claude.md) of #1241, read at `c274e84ae`, on the coordinator's task. The code is that of `2f3dd097c`. I read the recheck's readings and mutations and didn't repeat them.

| Finding | Ruling | Where it is |
| --- | --- | --- |
| `recheck-1`, tier B: no row needs the motion of tabs that a page's own element passes on | Accepted. A row is owed in #1281's repair, and it doesn't hold this merge | [#1281](https://github.com/ausginer/material-x/issues/1281) revision 1 |
| `recheck-2`, tier C: the property of the new row has no contract | Accepted. The property holds, for another reason than the report's. The row and the code stay | [`repo:RD-160`](../decisions/RD-160.md)'s ruling of 2026-12-30, and [#1233](https://github.com/ausginer/material-x/issues/1233) revision 2 |

**An implementer owes nothing before the merge.**

## `recheck-1`: the row goes with #1281

**The gap is real.** #1218's two rows of the `slot` attribute read that there is no motion, and without `flatten` they pass for tabs that never have one.

**It doesn't hold #1241:**

- **#1241 doesn't cause it.** The line and the gap came to `main` with #1255. The earlier lines without a row, `recheck-1` of the [second ruling](recheck-ruling.md), were this unit's own, and that is why their rows were owed before the merge.
- **The source is right,** and the recheck read it in the three engines.
- **#1281 is the next change of the same condition,** and its repair starts after this merge. A row now would cost one more change and one more proof in the three engines, for the same protection.

**The row is the plain case,** in which no tab leaves. #1281's row with a drawn tab in the second bar probably fails with the same mutation. But its repair can give that case code of its own, and the plain case would then have no row again.

## `recheck-2`: when a drawn tab stops counting

**The rule is what the container's slot has when the container reads it,** and not whether a frame had a line. It follows from two texts that were there:

- **`RD-160`'s second ruling of 2026-12-28** names a bar whose drawn item the page removed as one without a drawn item. Nothing in it gives that state back to an item that returns.
- **[`RD-126`](../decisions/RD-126.md) properties 3 and 4:** a container's children are what its slot has once a task's moves are done, and an item that left loses what the container had of it. An item that comes back later joins as a new one.

It tells the three cases of the recheck apart:

| The page, with the first tab drawn | Has the container read its slot without the tab? | The next motion |
| --- | --- | --- |
| Removes the tab, and after a frame puts it back unselected | Yes | None |
| Removes the tab and puts it back unselected, in one task | No | Starts at the first tab |
| Only deselects the tab | No | Starts at the first tab |

**For the visitor:** in the first case the bar was drawn without the tab, and the tab that came back was never seen selected. A line that slides from it is what #1233 repairs. In the other two, the tab is where the line was last.

**Rejected:**

- **A frame without a line ends the drawn tab.** A page that deselects in one task and selects in a later one would lose the motion, against the first ruling of 2026-12-28.
- **The property isn't one to hold, and the row and its line go.** A tab that nobody saw selected since it came back could then start a motion, and the container would keep a removed element until the next frame that draws a selected tab.

**One case has no motion although no frame was drawn without the tab:** the page puts the tab back after the container's read and before the next frame. The indicator is in its right place, so the rule needs no exception for it.

## The closure

With this ruling, #1233 revision 2, #1234 revision 3 and #1274 revision 0 are accepted for closure, each in a comment on its issue. The new witness of #1233 is a row that exists, and the recheck proved it with its mutation in the three engines.

## Not read

- The joined code with the commits that `main` has had since `cef71505a`. They change no file of the tabs, and git merges them without a conflict.
- Safari itself, and the painted pixels.
