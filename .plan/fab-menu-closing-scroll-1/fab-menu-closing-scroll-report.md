# The FAB menu's scroll position while it closes and after an opening during closing

The implementer's report for #1318 r2, on `material-x/fab-menu-closing-scroll-1`. The repair of the first cause is from `f27467c38`, and that of the second one from `8fb37c922`, after the [ruling](feature-proof-ruling.md) on the feature proof. The runs are in [checks/witnesses.txt](checks/witnesses.txt), by its part numbers. All are of Playwright's WebKit, where nothing else is named.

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

**WebKit's scroll anchoring moves the items during an opening, and during a closing from between their ends.** It follows an item that grows and moves. In an opening it takes 1 to 30px from the position. It happened in 14 of 80 openings, after a closing that had ended as well as during one, and in none of 80 with `overflow-anchor: none` (part 4). The probe reads the boxes in each frame, which makes the loss more frequent. In a run that isn't kept, one of 36 first openings without this unit's fallbacks lost 5px too, so the fallbacks don't cause it. In a closing it changed the position in 6 of the architect's 10, by 6 to 14px, and in 3 of 10 in my run (part 8).

**Scroll anchoring is off while the motion moves the items, and only then.** The styles of a closing FAB menu have `overflow-anchor: none`. An opening starts from that value, and a transition of the list without a duration holds it until the last item has stopped. At rest the value is `auto`, so in Firefox and WebKit the items in view keep their place when the label of the first one, out of view, goes on to more lines (part 8).

- **It is a transition and not an animation.** `useOpenPart` listens to `animationstart` on the popover, which a transition doesn't fire. So the script stays as it is.
- **The transition needs no `@starting-style`.** The script reads the FAB's style after it shows both popovers and before it sets the state `open`, and the list then has the closing value. Without that read, the row on an opening fails in WebKit, and passes in Chromium and Firefox (part 6). A comment beside the read says so.
- **Under reduced motion** the build gives the transition no delay, so an opening has `auto` from its first frame. The items don't move there, and the position stays at the end in the three engines, in one opening and one opening during closing in each (part 8).

**No row shows the loss itself.** It comes in some motions only, so a row that reads the position could pass without the repair. The new rows read the computed value in the frames of the three motions and at rest, and the probes stand for the position.

## Witnesses

| Property | Row | Without the repair | With it |
| --- | --- | --- | --- |
| `RD-196` 5 and 11.4 | An opening during closing, from the items' end and from their start, in two sizes | 4 of 4 fail | 4 pass |
| #1318, 1 | A closing by a press and by `Escape`, from the items' end and between their ends, in two sizes | 8 of 8 fail | 8 pass |
| #1318, 1 | A closing with labels on several lines, in both directions | 2 of 2 fail | 2 pass |
| #1318, 3 | `overflow-anchor` is `none` in each frame of an opening, a closing and an opening during closing | 3 of 3 fail | 3 pass |
| #1318, 4 | `overflow-anchor` is `auto` when an opening and an opening during closing have ended | 2 of 2 fail with the value at all times | 2 pass |
| #1318, 2 | The whole file, WebKit and Chromium | – | passes in both |

The rows on closing stop the motion and step through it, one drawn frame for each 1/60 s, until the items have faded.

## Not run

- The whole file in Firefox with the repair of the second cause. The five new rows and the probe ran there, and the recheck runs the file.
- A closing by a press on an item, by a press outside and by `Tab`, the size `medium` and a CSS `zoom`, for the scroll position. The [feature proof](../reviews/fab-menu-closing-scroll-1/feature-proof-claude.md) read them, before the repair of the second cause changed.
- Safari itself, and touch.
