# Review of the correction of question 3 of the kinds of component (#965)

**Read at:** `52bb7a6a9` on `repo/kinds-question-1`, against `main` at `4cae95967`. The delta is `architecture.md` §Components and `RD-226`.

**Verdict: accepted.** `recheck-1` of the [recheck](recheck-claude.md) is closed: the questions give `mx-fab-menu` the host box that its decision states. They give the 57 elements on `main`, and the decided elements that aren't there, the kinds that `RD-226` states. Four new findings are tier C. None changes a kind, and I don't hold the merge for any of them.

## Scope

- **Read:** each changed line, the five questions, the items of the five kinds, the whole of `RD-226`, and the parts of `RD-81`, `RD-159` and `RD-161` that state the kinds.
- **Asked again:** question 3, for each element that reaches it, from the templates at `52bb7a6a9`. The change touches no other question, so for the elements that questions 1 and 2 answer I rely on the [recheck](recheck-claude.md).
- **Elements that aren't on `main`:** `RD-196` at `449ba2965`, `RD-197` at `d934c9cbb`, `RD-218` at `eaf14b93c`, `RD-219` at `3e6891cd3`, `RD-221` at `da2615de8`, `RD-222` at `4f1648ee6` and `RD-225` at `77031288a`, by their lines on kinds, dialogs and popovers. Also the prototype templates of `mx-fab-menu` and `mx-scroll-field`.
- **Not run:** no browser. Only Markdown changes, so the unit has no rows, mutations or baselines.
- **CI:** `verify`'s [run 51072747332](https://github.com/ausginer/material-x/actions/runs/51072747332) on `52bb7a6a9`: success. It skips the engines.
- **Checks:** `oxfmt --check` and `git diff --check` pass on the two files. The one new link resolves.

## What must hold

- **The kinds.** The new question can only turn a _yes_ into a _no_, so a host box stays one. The elements that the old question let pass are the five of the new table, and each gets the kind in it:
  - `mx-snackbar`, `mx-tooltip` and `mx-rich-tooltip` draw nothing of their own without their popover.
  - `mx-scroll-field` always draws its range or its text field.
  - `mx-fab-menu` draws only its `mx-fab` when it is closed.
- **Other elements that the correction could reach:** I found none. The sheets, the modal pickers and `mx-docked-date-picker` are answered by question 1, and `mx-time-picker` by question 2. `mx-menu` is itself the popover, and the popover of `mx-select` is its nested `mx-menu`. The words _of its own shadow tree_ now say why neither counts. `mx-top-app-bar` isn't reached either, but see `question-2`.
- **The document and the record.** Question 3 has the same words in both. The record keeps the old question, the old first sentence of _Host box_ and the replaced words on `mx-fab-menu`. The document's list of 28 host boxes is the table's.
- **The clarity.** The question can be answered without the finding, with the exception in `question-1`.

## Findings

### question-1 — tier C — Question 3's example also describes a tooltip

- **Statement:** a component is a host box _"also when it needs one in some of its states, such as a popover for a part that opens"_.
- **Observed:** `mx-tooltip`'s popover is a part that opens, and the tooltip needs it only while it is open. When it is closed, its host is still a box with the page's element in it. A reader who counts that element as drawn, or who starts from the example, answers _host box_ and never reaches question 4. The intended answer depends on _"draws"_ meaning what the component itself draws. `RD-226`'s table says that the wrapped element is the page's, and the document doesn't.
- **Why it is a problem:** each wrapper has a slot for the page's element and a surface that can be closed, so the example fits the whole kind that question 4 is there to find. A new component's author reads the document and not the table.
- **Required property:** from the document alone, question 3 lets a wrapper pass and stops the FAB menu.

### question-2 — tier C — The record doesn't say why `mx-top-app-bar` is answered _no_

- **Statement:** _"The components that the old question let pass are these"_, and the table has five. For the host boxes, the record explains only the native `<button>` of `mx-checkbox`, `mx-radio` and `mx-switch`.
- **Observed:** `mx-top-app-bar` has a `<div class="scroll-start" popover="manual">` in its own shadow tree and shows it each time it connects. The top layer places it, and the public state `scrolled` is read from it (`RD-132` properties 2 and 3). By `RD-159` property 3, such a `<div>` is a native element. So the bar uses a native element's behavior whenever it draws anything, and the condition that the correction adds doesn't exclude it. Only the word _"semantics"_ does.
- **Not a change of kind:** its host is its box (`RD-54` property 1). The element is an invisible pixel that measures the scroll, and the old question read the same way. The earlier review and recheck didn't name it either.
- **Why it is a problem:** it is the one element on `main` whose answer rests on that word and isn't explained. With _yes_, question 5 would make it a native control, as it did the FAB menu.
- **Required property:** the record says why question 3 is answered _no_ for `mx-top-app-bar`.

### question-3 — tier C — `RD-226`'s check still says that questions 3 to 5 are the old 2 to 4

- **Statement:** _"What can change at all"_ says that the new order can give another answer _"only to a component with a focus stop in a material-x component of its own shadow tree"_, because _"questions 3 to 5 are the old 2 to 4"_.
- **Observed:** since this correction, question 3 isn't the old 2. A component with no such focus stop, which needs a native element only in some of its states, now gets another answer than before. No element that exists or is decided is one, so the check's result stands.
- **Why it is a problem:** the sentence is the reason that the check gives for its scope, and the correction's own paragraph contradicts it.
- **Required property:** the check's reason is true of the corrected questions, or says that it is about the questions before the correction.

### question-4 — tier C — `RD-81` property 4 still says that a host box needs no native element's behavior

- **Statement:** `RD-81` property 4: _"**Host box** (`HC-3`): no native element's behavior is needed."_
- **Observed:** the correction widens the kind to a component that needs one in some of its states. The list of what `RD-226` supersedes names `RD-81` property 5 and the order of the questions, and so does the note in `RD-81`. Neither names property 4, which therefore reads as in force. `RD-196` property 2 cites it for the FAB menu, the component that it no longer describes.
- **Why it is a problem:** [`documentation.md` §6](../../../.agents/docs/documentation.md) has a superseded entry name its supersession. Here two decisions in force give the kind two definitions.
- **Required property:** a reader of `RD-81` property 4 learns that `RD-226` widened it.

**Route for the four:** architect. All are in the text of the document or the record, and no component owes code.
