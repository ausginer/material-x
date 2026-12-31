# Recheck of the kinds of component and of whose a value is (#960)

**Read at:** `751cfea78` on `repo/component-kinds-1`. The delta is that one commit since `380a305f3`, which changes `architecture.md` and `RD-226`.

**Verdict: accepted.** `reviewer-1` to `reviewer-3` of the [review](review-claude.md) are closed. The corrected questions give each of the 57 elements on `main` the kind that `RD-226` states. One new finding, `recheck-1`, is tier C: question 3 doesn't give `mx-fab-menu` its stated kind. The sentence is older than #960 and the element isn't on `main`, so I don't hold the merge for it.

## Scope

- **Read:** each changed line, with the five questions and the whole check of `RD-226`. The questions were asked again for the 57 elements, from their templates and from each place that gives an element of the shadow tree the host's name.
- **Read for the elements that aren't on `main`:** the lines on names, roles and categories of `RD-196` at `38b51dee6`, `RD-197` at `d934c9cbb`, `RD-218` at `eaf14b93c`, `RD-219` at `3e6891cd3`, `RD-221` at `da2615de8`, `RD-222` at `4f1648ee6` and `RD-225` at `77031288a`.
- **Not run:** no browser. Only Markdown changes, so the unit has no rows, mutations or baselines.
- **CI:** `verify`'s [run 51059579855](https://github.com/ausginer/material-x/actions/runs/51059579855) on `751cfea78`: success. It skips the engines.
- **Checks:** `oxfmt --check` and `git diff --check` pass on the two files.

## The findings of the review

- **`reviewer-1`, closed.** The `<dialog>` and the field of `mx-search-view` both have the host's name, and the `<dialog>` holds the field, so it gives the meaning and question 5 answers _native container_. The dialogs of the three modal pickers have the pickers' names, and their value no longer matters. `mx-input-chip` is answered by question 1, by its primary button, and question 5 makes it a native control, because the button can't hold the remove button.
- **`reviewer-2`, closed.** Question 1 names no kind, and question 5 alone chooses between the two, with the container that gives the same semantics. The new toggle of the finding is a native container, as the _Native control_ item says.
- **`reviewer-3`, closed.** `architecture.md` states `RD-228` property 4, and says whose the elements of a component and their order are.

## New finding

### recheck-1 — tier C — Question 3 doesn't make `mx-fab-menu` a host box

- **Statement:** `RD-226`'s check says that `mx-fab-menu` is a host box: the third condition of the composite _"keeps it a host box"_, and question 1 doesn't answer for it.
- **Observed:** both parts are true, and they only bring it to question 3, _"Do its semantics need a native element's behavior? If not, it is a host box."_ Its open part is an `auto` popover of its own shadow tree, whose top layer and closing it needs (`RD-196` property 4 and _Why_). A popover alone takes `mx-snackbar` and the two tooltips past question 3, and `RD-161` says of the tooltip that _"a host box needs no native element's behavior, and the tooltip needs the popover's"_. By the same reading the FAB menu passes it too. It isn't a wrapper, and its popover can't hold the `mx-fab` that it draws beside it, so question 5 answers _native control_.
- **Not affected:** the elements on `main`. The popover of `mx-select` is the nested `mx-menu`, and `mx-menu`'s is its own host.
- **Older than the correction:** question 3 is `main`'s question 2, word for word, and `RD-196` chose the host box under it. The review said that the third condition keeps the FAB menu a host box, and didn't ask question 3.
- **Why it is a problem:** the condition for this unit covers the decided elements too, and #883 states its category by these questions.
- **Required property:** the questions, as written, give `mx-fab-menu` the kind that its decision states, or the record says why question 3 is answered _no_ for it and _yes_ for `mx-snackbar`.
- **Route:** architect, here or in #883 before it merges.

## Checked, with no finding

- **Question 1 on `main`.** Each of the 25 elements that the table answers by it gives the host's name to its native element. In `mx-tabs`, the part `bar` has the host's name too, but it is a `<div>` with no behavior of its own. `mx-checkbox`, `mx-radio` and `mx-switch` keep the name on the host, and `mx-split-button` has no native element in its own shadow tree.
- **`mx-fab-menu` and question 1.** The page's name for the host goes to the FAB and to the close button (`RD-196` property 8). The close button is in the popover and the FAB beside it, so neither holds the other, as the architect says.
- **`mx-scroll-field`.** Its range and its text field have one name and neither holds the other, so questions 1 to 4 don't place it, and question 5 answers _native control_.
- **Question 5 and the slot `actions`.** The actions are the page's, so `mx-list-button-item` and `mx-list-link-item` stay native containers. The remove button of `mx-input-chip` is the component's own part.
- **The other decided elements.** The two sheets, the carousel's four elements and `mx-time-picker` get the kinds that their decisions state. `mx-docked-date-picker` does as long as its calendar isn't given the field's name, and `RD-218` gives it none.
- **The table** has each of the 57 elements once, with the kinds of the document's lists.
