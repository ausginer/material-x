# Recheck of the correction of question 3 of the kinds of component (#965)

**Read at:** `d7730954c` on `repo/kinds-question-1`. The delta is that one commit since the [review](question-claude.md), which changes `architecture.md`, `RD-226` and `RD-81`.

**Verdict: accepted, once `verify` passes on `d7730954c`.** `question-1` to `question-4` are closed. The new text of question 3 gives each element that reaches it the kind that `RD-226` states. There is no new finding.

## Scope

- **Read:** each changed line, the five questions, the item _Host box_, and the whole of `RD-226`'s check.
- **Asked again:** question 3 alone, because no other question changed. The elements are the ones in the table below, those that aren't on `main` included. I read their templates, decisions and prototypes for the review, and no source has changed since.
- **Not run:** no browser. Only Markdown changes, so the unit has no rows, mutations or baselines.
- **CI:** `verify`'s [run 51073903960](https://github.com/ausginer/material-x/actions/runs/51073903960) on `d7730954c` was in progress when this was written.
- **Checks:** `oxfmt --check` and `git diff --check` pass on the four files of the branch. The new link to the review resolves.

## Question 3, asked again

| Element | What it draws itself, and the native element of its own shadow tree | Answer |
| --- | --- | --- |
| `mx-snackbar` | Its container, which is the popover. Closed, it draws nothing | _Yes_, then native container by question 5 |
| `mx-tooltip`, `mx-rich-tooltip` | Their container, which is the popover. Closed, only the page's element is there, and the question now says that a component doesn't draw it | _Yes_, then wrapper by question 4 |
| `mx-scroll-field` | The range or the text field, one of which is always drawn | _Yes_, then native control by question 5 |
| `mx-fab-menu` | Closed, its `mx-fab`, with no native element of its own. Open or closing, the popover and the close button | _No_, host box |
| `mx-carousel`, `mx-carousel-item` | No native element that their semantics need | _No_, host box |
| The 28 host boxes on `main` | As `mx-carousel`. `mx-checkbox`, `mx-radio`, `mx-switch` and `mx-top-app-bar` have a native element that gives them no semantics, and the record says why for each | _No_, host box |

The words _"draws anything itself"_ can't make a component without a need for a native element answer _yes_, so the components that only hold the page's elements, such as `mx-tab-panel` and `mx-chip-set`, stay host boxes.

## The findings of the review

- **`question-1`, closed.** The question says that what the page puts in the slots isn't drawn by the component, so a closed tooltip draws nothing and passes to question 4. The new example, a popover that opens from a button that the component draws while it is closed, fits the FAB menu and no wrapper. The item _Host box_ has _"itself"_ too.
- **`question-2`, closed.** The check names `mx-top-app-bar` and its popover, and says why its semantics don't need it: the popover holds nothing that the bar draws and gives it no role, name or focus. The popovers of the snackbar and the tooltips hold all that those components draw, so the reason doesn't reach them.
- **`question-3`, closed.** The check says that its reason is about the questions before the correction, and points to the item on question 3 for the rest.
- **`question-4`, closed.** `RD-226` lists the words of `RD-81` property 4 that it supersedes, and the note in `RD-81` names the same words and what replaces them.

Question 3 has the same words in the document and in the record, and the record says what the first form of the correction said.

## For the FAB menu's branch

`material-x/fab-menu-1` isn't part of this unit. At `449ba2965`, its plan's section _The third question of the kinds_ still gives the first form of the correction as the text to write, which is no longer the text here.
