# A button's label stays on one line (#294)

**Implements #294 r4,** properties 1 to 7, and `repo:RD-146` property 6 as amended on 2026-12-17, from `origin/main` at `3b6e73927`. The finding needed no plan.

## What changed

- **The button's sheet,** `packages/material-x/src/button/styles/default/main.styles.css`: `white-space: nowrap` and `min-inline-size: min-content` on the `impl` part. The first keeps the label on one line. The second keeps the button as wide as its label where a column flex container or a grid track gives it a width. `overflow-wrap: normal` stays, for a page that sets `white-space: normal` on the part.
- **The list item's sheet,** `packages/material-x/src/list/styles/item/main.styles.css`: `min-inline-size: min-content` on `actions`, as `trail` has it. `trail` needed no change.
- **The documentation** that property 6 names. The JSDoc of the `actions` slot in the three list items says that the slot takes more than half of the item for a control that can't get narrower.

## The rows

In Chromium, every row of the three files passes, 567 in all. [mutations-chromium.txt](checks/mutations-chromium.txt) has the rows that fail under each mutation of the sheets, from [mutations.ts](probes/mutations.ts):

- Every new row that states the repair fails before it, except the two on `overflow-wrap` on the container and on the element, which hold today's rule.
- With `nowrap` alone, without the button's `min-inline-size`, the column and the grid rows of the three single buttons fail, and the split button's don't, as property 2 says. The six icon button rows fail too.
- With the button's sheet alone, without the slot's `min-inline-size`, the list item's `actions` rows fail: the six with a button of several words and the six with a control 200px wide.
- The two list rows that now hold a control of the page's own fail when `trail` loses its shrinking or its maximum.

## The two cases of r4

Revision 3 was implemented at `e13d23885`, and it changed two cases that the finding didn't name. The architect read both and accepted them in r4 (Amendment 4), and the sheets didn't change after that.

- **Property 7, the icon buttons.** They share the button's sheet. In a column flex container or a grid track narrower than the icon button, it was drawn as narrow as its padding, and now keeps its width. In a block container nothing changes. The rows are in `tests/button/icon-button-width.browser.test.ts`: each of the three icon buttons in both containers, 10px wide.
- **`repo:RD-146` property 6, a control of the page's own in `actions` that can't get narrower.** It now makes the slot grow, as it already does in `trail`. The slot stayed at half of the item, and the control ran out of it. The row is in `tests/list/list-item-overflow.spec.browser.test.ts`: a control 200px wide in a 300px item, in each of the three list items and both directions.
- **The readings:** [other-cases-chromium.txt](checks/other-cases-chromium.txt) holds the five sizes of `mx-icon-button` before and after, and the link, switch and split buttons in `trail` and `actions`, from the [probe](probes/other-cases.ts.txt). Each of those buttons keeps its width at 1000, 300 and 120px, and runs out of the item only at 120px. [ruling-cases-chromium.txt](checks/ruling-cases-chromium.txt) holds the architect's.

## Limits

Read in Chromium only. CI runs the rows in Firefox and WebKit.
