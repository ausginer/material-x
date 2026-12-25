# A forwarded slot that nothing fills is empty (#1108)

Contract: #1108, revision 1. Base: `788327334`.

## The repair

[`hasSlottedContent`](../../packages/material-x/src/core/utils/hasSlottedContent.ts) reads a slot's flattened assigned nodes. Four places ask it in place of `assignedNodes()` or `assignedElements()`: the marks of `useHasSlottedPolyfill`, the interactive list item's test for a press on the space around its actions, the text fields' references to their label and supporting text, and the select's.

The flattened read also returns a slot's own fallback content, which property 1 leaves out. No slot of the package has any, so the function's documentation states that as its precondition and no code checks it.

The select's references are still its slot's assigned elements, so a forwarded slot with content is referred to as before.

## How a component hears a forwarded slot change

Nothing is added. A `slotchange` bubbles from the wrapper's slot to the component's slot that it is assigned to, through each wrapper, and a change of the forwarded slot's fallback content dispatches one too. The listeners that the components have on their own slots hear every change that the [readings](checks/slotchange.txt) list, in Chromium, Firefox and WebKit alike ([probe](probes/slotchange.browser.test.ts.txt)). So there is no new observer (`repo:RD-207` property 5).

## Rows

All are in [`forwarded-slots.browser.test.ts`](../../packages/material-x/tests/forwarded-slots.browser.test.ts).

| Property | Elements | What the rows read |
| --- | --- | --- |
| 1 | the 22 elements that mark their slots | an empty forwarded slot sets no `has-<slot>` state |
| 1 | the two text fields and the select, filled and outlined | the field's height and the value's line with an empty forwarded `label`, `lead` or `support` are those of a field without it |
| 1 | the two interactive list items | with an empty forwarded `actions`, a press on the item's own padding fires its `click` |
| 1, 3 | the two text fields and the select | the reference to the label and the supporting text, before content, with it and after it |
| 2 | the 22 elements | forwarded slots with content set each state |
| 2 | the two text fields and the select | the value's line and the control's name, with an element and with fallback text alone |
| 2 | the two interactive list items | with content in a forwarded `actions`, the same press fires no `click` |
| 3 | the two text fields and the select | the value's line while a label is added and removed, through one wrapper and through two, and while the forwarded slot gets and loses fallback text |

The rows of the control's name read Chromium's accessibility tree and run in Chromium only.

## Mutations

In Chromium, of 95 rows:

| Mutation                               | Rows that fail |
| -------------------------------------- | -------------- |
| all reads unflattened                  | 56             |
| text not counted                       | 9              |
| marks only: ignores bubbled slotchange | 9              |
| list read unflattened                  | 2              |
| field label unflattened                | 2              |
| field support unflattened              | 4              |
| select label unflattened               | 1              |
| select support unflattened             | 1              |

## Left out

The issue leaves these two reads out, and the repair doesn't change them. Read in Chromium after the repair:

- An `mx-slider` with an `aria-label` and an empty forwarded `label` keeps the name from its `aria-label`.
- An `mx-rich-tooltip` with an empty forwarded `supporting-text` gives its anchor a description that refers to the empty slot. Without the forwarded slot, the anchor gets no reference.

## Size

Brotli bytes, from `just size`'s rows at the base and after the repair. The other rows don't change.

| Row                        | Base  | After | Change |
| -------------------------- | ----- | ----- | ------ |
| chip/assist-chip           | 4915  | 4924  | +9     |
| chip/filter-chip           | 5445  | 5462  | +17    |
| chip/input-chip            | 5978  | 5998  | +20    |
| chip/suggestion-chip       | 4916  | 4927  | +11    |
| dialog/dialog              | 3787  | 3779  | -8     |
| menu/menu                  | 4862  | 4863  | +1     |
| menu/menu-item             | 2342  | 2353  | +11    |
| navigation/navigation-rail | 2860  | 2863  | +3     |
| list/list-item             | 3500  | 3535  | +35    |
| list/list-button-item      | 8060  | 8078  | +18    |
| list/list-link-item        | 8291  | 8321  | +30    |
| search/search-bar          | 3868  | 3882  | +14    |
| search/search-view         | 5611  | 5606  | -5     |
| select/option              | 2633  | 2651  | +18    |
| select/select              | 10096 | 10071 | -25    |
| snackbar/snackbar          | 2698  | 2709  | +11    |
| switch/switch              | 7059  | 7102  | +43    |
| tabs/tab                   | 5062  | 5074  | +12    |
| tabs/link-tab              | 5127  | 5125  | -2     |
| text-field/text-field      | 12339 | 12259 | -80    |
| tooltip/rich-tooltip       | 3825  | 3839  | +14    |
| top-app-bar/top-app-bar    | 1884  | 1903  | +19    |
| complete                   | 57823 | 57922 | +99    |
