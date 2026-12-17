# A button's label stays on one line (#294)

**Implements #294 r3,** properties 1 to 6, from `origin/main` at `3b6e73927`. The finding needed no plan and no decision.

## What changed

- **The button's sheet,** `packages/material-x/src/button/styles/default/main.styles.css`: `white-space: nowrap` and `min-inline-size: min-content` on the `impl` part. The first keeps the label on one line. The second keeps the button as wide as its label where a column flex container or a grid track gives it a width. `overflow-wrap: normal` stays, for a page that sets `white-space: normal` on the part.
- **The list item's sheet,** `packages/material-x/src/list/styles/item/main.styles.css`: `min-inline-size: min-content` on `actions`, as `trail` has it. `trail` needed no change.
- **The documentation** that property 6 names. The JSDoc of the `actions` slot in the three list items said that the slot takes at most half of the item, so it changed too.

## The rows

In Chromium, every row of the two files passes. [mutations-chromium.txt](checks/mutations-chromium.txt) has the rows that fail under each mutation of the sheets, from [mutations.ts](probes/mutations.ts):

- Every new row that states the repair fails before it, except the two on `overflow-wrap` on the container and on the element, which hold today's rule.
- With `nowrap` alone, the column and the grid rows of the three single buttons fail, and the split button's don't, as property 2 says.
- With the button's sheet alone, the list item's `actions` rows fail.
- The two list rows that now hold a control of the page's own fail when `trail` loses its shrinking or its maximum.

## Cases that the finding doesn't name

- **The icon buttons share the button's sheet.** In a column flex container or a grid track narrower than the icon button, it was drawn as narrow as its padding, and now keeps its width. In a block container nothing changes. The [readings](checks/other-cases-chromium.txt) hold the five sizes before and after, from the [probe](probes/other-cases.ts.txt).
- **A control of the page's own in `actions` that can't get narrower,** such as one with a fixed width of more than half of the item, now makes the slot grow, as it already does in `trail`. The slot stayed at half of the item, and the control ran out of it.
- The same readings hold the link, switch and split buttons in `trail` and `actions`: each keeps its width at 1000, 300 and 120px, and runs out of the item only at 120px.

## Limits

Read in Chromium only. CI runs the rows in Firefox and WebKit.
