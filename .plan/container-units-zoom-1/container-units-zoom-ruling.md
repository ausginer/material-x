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
