# Container units under a CSS zoom (#1236): the ruling on the feature proof

**Ruled 2026-12-28 by the architect,** at `6f8b91f1b`, on the coordinator's task, on the [feature proof](../reviews/container-units-zoom-1/feature-proof-claude.md) of `f9bd44c25`. The decision is [`repo:RD-274`](../decisions/RD-274.md), and the contract is #1236 r1.

**Both elements are repaired, by another form without the tall box.** A box of a known width and no height measures WebKit's error, and the sheets divide by it. The form was built as an experiment and read with the reviewer's probes ([form](probes/ruling-form.txt), [readings](checks/ruling.txt)). It is no production code.

## The findings

| Finding | Answer |
| --- | --- |
| `reviewer-1`, the columns | Accepted. A two-column block is as high as on `main`, in the three engines. #1236 property 4 |
| `reviewer-2`, the label's text | Accepted. The eight carousels of the reviewer's probe are the same as on `main`, with subpixel text on. #1236 property 3 stands, and no image changes |
| `reviewer-3`, the height in a label's content | Accepted: a label's content reads the page's own container for the height, as on `main`. #1236 property 5 |
| `reviewer-4`, CP6 | Accepted. The row stays as it is. The new box has no height, and the row counts only a box with both. The row itself wasn't run |
| `reviewer-5`, the comment on `.host` | It falls away: `.host` is again the nearest container for both slots, so `main`'s comment is right |
| `reviewer-6`, a known size that is too small | The gap is accepted. A small width moves an end by about a pixel under a `zoom`, which is under the rows' tolerance and which nobody sees. The sheet's comment says why the width isn't smaller |

**WebKit's grid of `auto 1fr`,** which the review names under _What holds_, is an exception of property 3 now.

## A page's own container around a carousel

**The reviewer is right that the fault is the browser's, and the documentation gets a sentence.** In WebKit a rule for an element inside the slotted one reads the page's container, and a rule for the slotted element itself reads the item. So a page has a way that is right in the three engines, and `carousel.mdx` names it: #1236 property 6. The promise in the slot's JSDoc stays.

## The implementer's task

1. Replace the tall box by `repo:RD-274`'s form in both sheets, the four templates and the two modules that register properties. The names are the implementer's.
2. Write the witnesses of #1236 properties 4 and 5, and the text of property 6. Keep the rows on the `zoom`, and the one on the scroll around an indicator.
3. Repeat the mutations that still apply. New ones: a ruler with a height of 1000px fails property 4's row, a ruler that is a container of both axes with a height, inside `.host`, fails property 5's, and a division left out fails the rows on the `zoom` in WebKit alone.
4. Correct the report and the pull request's description. Both describe the tall box, and the description says that a page's rule on the height reads it.

**Not verified:** the suites, CP6 and the visual rows on the new form, the serialized form on the site before the upgrade, and the time of a frame.

## The recheck

**Ruled 2026-12-29 by the architect,** at `d680b9492`, on the coordinator's task, on the [recheck](../reviews/container-units-zoom-1/recheck-claude.md) of `338f10d58`. The contract is #1236 r2, and `repo:RD-274` is amended. The [readings](checks/ruling-2.txt) are in the three engines.

| Finding | Answer |
| --- | --- |
| `recheck-1`, an indicator that scrolls itself | Accepted, and the sheet is repaired. #1236 property 7 |
| `recheck-2`, the rule and the clips | Accepted. The rule and property 1 change, and the clips stay |
| `recheck-3`, WebKit's grid | Accepted. #1236 property 3 and the decision name each column, and call it a repair and no cost |

**`recheck-1`: a start margin of minus the ruler's width.** The ruler then lies on the host's start side, where a box doesn't scroll. The parts don't move, because they are positioned by the host. With the margin, the host of 30px has nothing to scroll, in both directions, and the indicator's 61 rows pass. The case is rare, but a tab stop on an element without a use for it is a real fault, and one declaration costs less than a sentence that excuses it. The carousel's items don't have the fault, also at 30px, so their sheet doesn't change.

**`recheck-2`: the rule was stricter than its reason.** Its reason is that no length may have WebKit's error, and the divided unit has none. The indicator needs the divided width for its caps and its gap, and a percentage in the clips beside it would be a second measure of the same box, which differs by up to 0.3px at 1000px under a `zoom`. So a sheet that needs the divided width may use it everywhere, and a sheet that doesn't need it takes percentages.

**`recheck-3`: from left to right, `main` gives an indicator the grid's whole width at first, in each column that the reviewer tried.** The new form gives it its column's width, as the other engines do.

### The implementer's task

1. In the indicator's sheet, give `.ruler` a start margin of minus its width. The sheet's comment says why. Change neither the clips nor the carousel.
2. Write the row of #1236 property 7, in both directions. Its witness is the sheet without the margin.
3. Correct the pull request's description: in WebKit, an indicator in a grid has its column's width from the first layout, where `main` gives it the grid's whole width until the grid's width changes. Name the new row, and the size if it changes.
4. Correct the report's sentences on the grid, and add the row and its mutation. Add _"**Implemented** by #1240"_ to the amendment's status in `repo:RD-274`.

### The recheck that is owed

**One, limited to the new declaration and its row,** because engines differ in what a scroll container counts. It reads the diff of the sheet and of the test file, runs the indicator's rows and the new row's mutation in the three engines, compares the indicator at `zoom: 1` with `338f10d58`, and reads the description. It owes nothing on the carousel, the `zoom` or the rule's text beyond this.

**Not verified:** the site's rows and the visual rows with the margin, and Safari itself.
