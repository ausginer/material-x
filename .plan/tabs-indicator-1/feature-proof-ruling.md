# Ruling on the feature proof of the tabs' indicator

Ruled 2026-12-28 by the architect who registered [#1220](https://github.com/ausginer/material-x/issues/1220), on [the feature proof](../reviews/tabs-indicator-1/feature-proof-claude.md) of #1228, read at `f18f6b871`, on the coordinator's task. The contract was #1220 r2. The answer is in [`repo:RD-160`](../decisions/RD-160.md), as a ruling on property 8, and #1220 r3 has its witnesses.

**Both findings are right, and the merge waits for the repair of `proof-1`.**

| Finding | Ruling | Where it is |
| --- | --- | --- |
| `proof-1`, tier A: a tab that is added and left before a frame | Accepted, and wider than reported. `main` was right in this case | The ruling on property 8, and #1220 r3 |
| `proof-2`, tier C: the description says that `main` loses the motion too | Accepted | — |

## `proof-1`: where the motion starts

**The motion starts at the tab whose indicator a frame drew last.** What moves is the line that the visitor sees, and a tab that no frame has drawn as selected has never had it.

**The tabs that are already in the bar work this way.** When the page selects the second and then the third in one task, the third one's motion starts at the first tab, for both elements in the three engines ([readings](checks/next-motion-undrawn.txt), part 3). The second one's indicator is then at the start of its own motion, so its box is still at the first tab. A tab that joins selected has no motion, so its box is at its own place at once.

**The loss in WebKit is wider than the finding says.** It hits a tab that the page created before the container, and only sometimes, so I read each case in a page of its own (part 1, [probe](probes/next-motion-first-in-page.browser.test.ts.txt)):

- With the repair, `mx-tabs` had no motion in 27 of 160 readings before a frame. They are in each order: the tab appended or inserted before the others, the first tab deselected before or after, and the third selected in the same task or in a microtask.
- `mx-link-tabs` lost it too, in 1 of 40.
- In the case "frame", which selects the third tab in the next frame's callback, `mx-tabs` still lost it in 2 of 64. A second set of 80 had no loss there. The added tab joins in a frame's callback, and that frame draws it, so this case is after the drawn frame.
- On `main` no reading of 280 lost it.

**Four designs, read the same way:**

| `shown` becomes the added tab | Start before a frame | Motions lost in WebKit |
| --- | --- | --- |
| At a join, a read or a report: the repair | The added tab | Yes, in each order |
| At a read or a report | The first or the added tab, by the order of the page's calls | Yes: 6 of 160 for `mx-tabs` |
| In the next frame callback | The first tab, and the added one within that frame's callbacks | None read |
| Once a frame has drawn it | The first tab | None in 560 |

**The approach is the last one.** It is the property itself, so no order of the page's calls is a case of its own, and nothing reads the box of a tab that WebKit may not have styled. My first answer was the second design, because it only removes code. It failed when I read the other orders in pages of their own. How the container learns that a frame was drawn is the implementer's.

**The bar's scroll needs the other question again:** which item is selected now. It must show an added tab in the first frame, before `shown` is that tab, as the [ruling on #1214](../tabs-scroll-1/feature-proof-ruling.md#reviewer-1-which-item-the-first-frame-shows) says. The search that the repair removed comes back.

**The tier stays A.** I know no page that does this. The merge waits because the unit loses a motion that `main` has, and because a rule without the case is small.

**Rejected:**

- **The appended tab, by property 8's words alone.** The line would jump to a place where it never was, and a tab without a box would need a second rule.
- **A narrower property that gives the case up.** The result would differ by engine and by run.

## `proof-2`

The motion that is lost comes with the repair, and only the missing box is on `main` too. After the new repair the description needs neither sentence.

## What the implementer owes

1. **The repair,** by the ruling on property 8 and the approach above. #1220's four cases stay.
2. **The rows that wait for a frame after the added tab joins** wait until a frame has drawn its indicator. One `nextFrame()` isn't always enough: it ends after the frame that draws the tab, but WebKit can draw the tab without its indicator in that frame. The trial of the last design sets `shown` one callback later still, so with it the rows pass in the three engines with a second `nextFrame()` (part 4).
3. **The rows of #1220 r3 for a tab that no frame has drawn,** for both elements and in the three engines. The row for the same task becomes the first of them, without its skip and its comment on WebKit.
4. **The mutations,** in Chromium: `TabsCore.ts` of `a38d66492`, the update at a read, and the update at a report. The report's table is written again for the new code.
5. **The report:** _A case that the contract doesn't name_ points here, and says that the lost motion came with the first repair and isn't on `main`.
6. **The description of #1228:** its first point describes the new repair, and its third says that a tab which the page adds and leaves before a frame doesn't change where the motion starts, as on `main`. The sentences on WebKit go, and so does _"so its own search for the selected tab is gone"_.
7. **The checks:** format, lint and types of the changed files, and the tabs' behavior files and the visual contracts in Chromium.

**A recheck follows,** in the three engines: the change, the rows and their mutations. In WebKit each case is read as the first in its page, several times.

## Not read

- Why WebKit lays out the added tab without its style sheet.
- The other files of the package with the trials.
- Safari itself, and the painted pixels.

## Corrected

Corrected 2026-12-28 by the architect, on `recheck-4` of the [recheck](../reviews/tabs-indicator-1/recheck-claude.md) and on the readings of the [ruling on it](recheck-ruling.md). The rule and what the implementer owed don't change. Before, the text said:

- _"It hits the first tab that a page adds, so I read each case in a page of its own"_. The probe created that tab before the container, and a tab that is created after it isn't hit.
- _"After one animation frame callback, which runs before the frame is drawn, `mx-tabs` still lost it in 2 of 64."_ The frame had been drawn.
- _"One `nextFrame()` ends before that. With the trial of the last design, they pass in the three engines with a second one (part 4)."_ It ends after the frame that draws the tab.
