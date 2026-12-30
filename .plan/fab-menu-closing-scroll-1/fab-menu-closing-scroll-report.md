# The FAB menu's scroll position while it closes and after an opening during closing

The implementer's report for #1318 r1, from `f27467c38`, on `material-x/fab-menu-closing-scroll-1`. The runs are in [checks/witnesses.txt](checks/witnesses.txt), by its part numbers. All are of Playwright's WebKit, where nothing else is named.

## The cause

**WebKit lays the popover out once without its anchor when it enters or leaves the top layer.** The insets with `anchor()` have no value in that layout, so the popover is as high as the items. The list then has nothing to scroll, and WebKit sets its position to 0. The next layout has the anchor again, and the position stays 0.

This is inferred from the readings of part 3, and not read in WebKit's source:

- With `bottom: 16px` in place of the anchor, the position stays.
- With `max-height: 100%`, it goes to 216. That is the items' 476px less the window's 260px.
- A plain page keeps the position with `bottom: 16px` and loses it with `bottom: anchor(bottom)`. The architect's plain page had no anchor.

## The repair

**The three `anchor()` insets have the fallback `100%`.** It leaves the popover no height and no width in the layout without the anchor, so the list has at least as much to scroll there as before. In every other layout the anchor is there, and the fallback isn't used. No script sets the position, so no frame has a wrong one: it is the same in each frame that the rows read.

- **The sides need it too.** Without its trailing inset the popover is wider, so long labels take fewer lines and the items are less high. With the fallback for `bottom` alone, six long labels in a FAB menu 600px from the window's edge go from 540 to 356.
- **A comment in `useOpenPart` went.** It said that the read of the FAB's style comes after both popovers, because WebKit drops the list's position otherwise. With the fallbacks it doesn't (part 3).

## A second cause, found on the way

**WebKit's scroll anchoring moves the items during the opening.** It follows an item that grows and moves, and takes 1 to 30px from the position. It happened in 14 of 80 openings, after a closing that had ended as well as during one, and in none of 80 with `overflow-anchor: none` (part 4). The probe reads the boxes in each frame, which makes the loss more frequent. In a run that isn't kept, one of 36 first openings without this unit's fallbacks lost 5px too, so the fallbacks don't cause it. `repo:RD-196` property 5 has every opening end at the items' end, so the list now has `overflow-anchor: none`.

**No row shows this one.** It needs the motion's own time and comes in some openings only. In a run that isn't kept, 27 motions that a script stepped through never had it. The probe is the evidence.

## Witnesses

| Property | Row | Without the repair | With it |
| --- | --- | --- | --- |
| `RD-196` 5 and 11.4 | An opening during closing, from the items' end and from their start, in two sizes | 4 of 4 fail | 4 pass |
| #1318, 1 | A closing by a press and by `Escape`, from the items' end and between their ends, in two sizes | 8 of 8 fail | 8 pass |
| #1318, 1 | A closing with labels on several lines, in both directions | 2 of 2 fail | 2 pass |
| #1318, 2 | The whole file, WebKit and Chromium | – | passes in both |

The rows on closing stop the motion and step through it, one drawn frame for each 1/60 s, until the items have faded.

## Not run

- Firefox. The review runs it.
- The new rows in Chromium without the repair. The architect's readings show no loss there.
- A closing by a press on an item, by a press outside and by `Tab`, the size `medium`, a CSS `zoom` and reduced motion, for the scroll position.
- Safari itself, and touch.
