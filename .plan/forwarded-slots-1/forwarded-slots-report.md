# A forwarded slot that nothing fills is empty (#1108)

Contract: #1108, revision 2. Base of the first repair: `788327334`. The second repair, after the [ruling](forwarded-slots-ruling.md) on the feature proof, is on the merge of `main` at `9c69b0142`.

## The repair

[`hasSlottedContent`](../../packages/material-x/src/core/utils/hasSlottedContent.ts) reads a slot's flattened assigned nodes. Four places ask it in place of `assignedNodes()` or `assignedElements()`: the marks of `useHasSlottedPolyfill`, the interactive list item's test for a press on the space around its actions, the text fields' references to their label and supporting text, and the select's.

The flattened read also returns a slot's own fallback content, which property 1 leaves out. No slot of the package has any, so the function's documentation states that as its precondition and no code checks it.

The select's references are still its slot's assigned elements, so a forwarded slot with content is referred to as before.

## How a component follows a forwarded slot

**A forwarded slot that gets content or loses it is heard.** A `slotchange` bubbles from the wrapper's slot to the component's slot that it is assigned to, through each wrapper, and a change of the forwarded slot's fallback content dispatches one too. The listeners that the components have on their own slots hear these changes in Chromium, Firefox and WebKit alike ([readings](checks/slotchange.txt), [probe](probes/slotchange.browser.test.ts.txt)). That probe builds and inserts each element in one task.

**The insertion of a forwarded slot into a shadow tree isn't heard.** Outside a shadow tree the slot is an ordinary element and counts as content. The insertion changes the answer and dispatches no `slotchange`. So an element that was built in an earlier task than its insertion kept the room for an empty forwarded slot.

**The components read their slots again on each connection.** An insertion of the component with its forwarded slots connects it, so `useHasSlottedPolyfill` marks every slot then, and `useTextFieldARIA` writes the input's reference to the label. The text fields' description and the select's references were read at the connection before, and the list item reads its slot at the press. There is no new observer (`repo:RD-207` property 5).

The review's React probe and the ruling's connection probe, run again in Chromium, show no room for an empty forwarded slot, in a transition, after `moveBefore()`, or in a wrapper that connects later ([readings](checks/built-before.txt)).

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
| 1 | `mx-text-field` | a forwarded `label` with white space alone sets `has-label` |
| 4 | the 22 elements that mark their slots | built with empty forwarded slots in an earlier task than the insertion, no `has-<slot>` state |
| 4 | the two text fields and the select | the same with an empty `label`, built outside the document and in it: the value's line is at 16px to 40px |
| 4 | the two text fields | the same: the input has no `aria-labelledby` |
| 4 | `mx-text-field` | the same with a label in the wrapper: the line is at 24px to 48px, and the input has its `aria-labelledby` |

The rows of the control's name read Chromium's accessibility tree and run in Chromium only.

## Mutations

In Chromium, of 130 rows:

| Mutation                                      | Rows that fail |
| --------------------------------------------- | -------------- |
| no read at the connection, as at `13804a476`  | 32             |
| marks not read at the connection              | 28             |
| field label not read at the connection        | 4              |
| marks read at the first connection only       | 3              |
| field label read at the first connection only | 2              |
| white space not counted                       | 1              |
| all reads unflattened                         | 88             |
| text not counted                              | 10             |
| marks only: ignores bubbled slotchange        | 9              |
| list read unflattened                         | 2              |
| field label unflattened                       | 6              |
| field support unflattened                     | 4              |
| select label unflattened                      | 1              |
| select support unflattened                    | 1              |

The rows that fail without the read at the connection are the 22 for the marks, the six for the line and the four for `aria-labelledby`. The two rows with a label in the wrapper pass there too, as the contract says.

## Left out

The issue leaves these two reads out, and the repair doesn't change them. #1139 has the slider's, and #1142 the tooltip's. Read in Chromium after the repair:

- An `mx-slider` with an `aria-label` and an empty forwarded `label` keeps the name from its `aria-label`.
- An `mx-rich-tooltip` with an empty forwarded `supporting-text` gives its anchor a description that refers to the empty slot. Without the forwarded slot, the anchor gets no reference.

## Size

Brotli bytes, from `just size`'s rows on the merge of `main` at `9c69b0142`: with `main`'s source, with the first repair, and with both. The other rows don't change.

| Row | `main` | First repair | Both | Change from `main` |
| --- | --- | --- | --- | --- |
| chip/assist-chip | 4915 | 4924 | 4931 | +16 |
| chip/filter-chip | 5445 | 5462 | 5470 | +25 |
| chip/input-chip | 5978 | 5998 | 5998 | +20 |
| chip/suggestion-chip | 4916 | 4927 | 4946 | +30 |
| dialog/dialog | 3787 | 3779 | 3809 | +22 |
| menu/menu | 4862 | 4863 | 4876 | +14 |
| menu/menu-item | 2342 | 2353 | 2368 | +26 |
| navigation/navigation-rail | 2860 | 2863 | 2884 | +24 |
| list/list-item | 3500 | 3535 | 3529 | +29 |
| list/list-button-item | 8060 | 8078 | 8085 | +25 |
| list/list-link-item | 8291 | 8321 | 8317 | +26 |
| search/search-bar | 3868 | 3882 | 3892 | +24 |
| search/search-view | 5611 | 5606 | 5631 | +20 |
| select/option | 2633 | 2651 | 2680 | +47 |
| select/select | 10096 | 10071 | 10082 | -14 |
| snackbar/snackbar | 2698 | 2709 | 2741 | +43 |
| switch/switch | 7059 | 7102 | 7094 | +35 |
| tabs/tab | 5062 | 5074 | 5111 | +49 |
| tabs/link-tab | 5127 | 5125 | 5150 | +23 |
| text-field/multiline-text-field | 5832 | 5832 | 5850 | +18 |
| text-field/text-field | 12339 | 12259 | 12304 | -35 |
| tooltip/rich-tooltip | 3825 | 3839 | 3867 | +42 |
| top-app-bar/top-app-bar | 1884 | 1903 | 1916 | +32 |
| complete | 57957 | 58107 | 58016 | +59 |
