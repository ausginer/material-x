# The answers to #1244's feature proof

The architect's answers of 2026-12-29 to the [feature proof](../reviews/bottom-sheet-scroll-1/feature-proof-claude.md) of `31c3ea436`, on the branch at `5e7433995`. The decision is [`repo:RD-273`](../decisions/RD-273.md) as amended on that day, and the contract is #1230, whose body has the witnesses.

| Finding | Answer |
| --- | --- |
| `proof-1`, tier A | Accepted. The decision's approach was wrong, and the code followed it. Property 2 and the approach are amended |
| `proof-2`, tier A | Accepted: the control has to be in view, and not only the element around it. Property 2 says so. A closed shadow tree is the one case given up, by property 6 |
| `proof-3`, tier C | Accepted. The rows of the button far below now read its place at the edge of the view |
| `proof-4`, tier C | Accepted. With that place, the button's rows show their mutations in every engine. #1230 names the engine for the two witnesses that one engine alone shows |

## Why one rule answers both A findings

In both, the sheet scrolls to the slotted element, and the person needs the control in it. I read three ways in the three engines ([probe](probes/ruling-in-view.browser.test.ts.txt), [readings](checks/ruling-in-view.txt)):

| First element that takes focus, below the view | The slotted element alone (the head) | The control alone | Each one, from the slotted element inward |
| --- | --- | --- | --- |
| `mx-button`, `mx-split-button`, `mx-filter-chip`, `mx-fab`, `mx-search-bar` | Out of view in Chromium and Firefox. In the middle of the view in WebKit | In view | In view |
| A tall element of the page with a `<button>`, an `mx-button` or an `<input>` 900px down | Out of view | In view | In view |
| `mx-text-field` | Wholly in view | The lowest 16px are cut off | Wholly in view |
| A tall element of the page with a closed tree | Out of view | Out of view | Out of view |

- **The page stays at its place** in each of these cases, in the three engines, also with a selection in the field.
- **A closed tree** is out of the sheet's reach. An element that scrolls to its own control when it gets the focus keeps it in view, and the sheet's scroll doesn't undo that. Before this unit the browser showed such a control, so this is a loss. I know no element that has it.
- **In WebKit, `preventScroll` alone puts the button in the middle of the view,** and the repair puts it at the edge. A row that reads the edge therefore fails there too.

## What the implementer owes

1. **The source,** by `RD-273` properties 2 and 5. The form is yours. The comment on `focusDialog` says what is scrolled to and why the slotted element isn't enough.
2. **The rows of #1230** for property 2, each with its mutations. The two rows of the button far below change: they have an `mx-button` and read its place. Two rows are new, for a tall element of the page and for a text field. The rows of the other properties stay.
3. **The documentation,** by property 6, in `bottom-sheet.mdx` and `side-sheet.mdx`, after the bullets on what an opening focuses.
4. **The [report](bottom-sheet-scroll-report.md),** its section _The repair_ with the new mutations, and the pull request's description.
5. **The status sentence of `RD-273`'s amendment,** and the checks of a unit's end.

No image is expected to change.

**The recheck** reads the changed rows with their mutations in the three engines, the three behavior files, and the review's [probe](../reviews/bottom-sheet-scroll-1/probes/into-view.browser.test.ts.txt). In that probe every case is in view, in every engine, and the page never scrolls.

**It returns to the architect** when a row that is green at `31c3ea436` fails for another reason than its changed text, or when an opening scrolls the page.
