# Review of the kinds of component and of whose a value is (#960)

**Read at:** `18c787814` on `repo/component-kinds-1`, whose base is `main` at `7f2ec12f4`. **Contract:** [`repo:RD-226`](../../decisions/RD-226.md), [`repo:RD-228`](../../decisions/RD-228.md) and the three points that the owner approved, as the coordinator's task states them.

**Verdict: not accepted yet, for `reviewer-1`.** By its own words, the new first question doesn't give `mx-search-view` or the modal pickers the kind that `RD-226` says it gives them. `reviewer-2` and `reviewer-3` don't hold the merge. Both claims that the architect asked to have checked are true, and the rule on values holds for all 57 elements.

## Scope

- **Read:** the whole diff. For all 57 elements, each template, and in the source each write of `value`, `checked`, `selected`, `open`, `expanded` and `indeterminate`, each attribute write, each event that is fired, and the host's role.
- **Read for the elements that aren't on `main`:** `RD-196` at `38b51dee6`, and in `RD-218` at `eaf14b93c` and `RD-219` at `3e6891cd3` the lines on the modal pickers, their value and their categories. The other decisions that the two tables name weren't checked against them.
- **Not run:** no browser. Only Markdown changes, so the unit has no rows, no mutations and no baselines proposal, and no engine was run or read.
- **CI:** `verify`'s [run 51057770285](https://github.com/ausginer/material-x/actions/runs/51057770285) passed on the head. It ran `scope` and `records`, and skipped the engines.
- **Checks:** `oxfmt --check` and `git diff --check` pass. A scratch script resolved the 54 relative links of the five changed files, with their anchors.

## Findings

### reviewer-1 — tier C — Question 1's test doesn't give `mx-search-view` and the modal pickers the kind that the decision gives them

- **Statement:** `architecture.md`, question 1, and `RD-226` property 1: a native element gives the meaning _"when the component's name is that element's, and so is its value or its activation if it has one"_. `RD-226`'s table answers `mx-search-view` by question 1, as a native container. Its property 1 says that a `<dialog>` gives the meaning of `mx-modal-time-picker`, `mx-modal-date-picker` and `mx-modal-date-range-picker`.
- **Observed, `mx-search-view`:** it has a value, the text, which `RD-228` lists. The value is the `<input>`'s and not the `<dialog>`'s, so the `<dialog>` fails the test. The `<input>` passes it: the host's `aria-label`, its `aria-labelledby` and `placeholder` name the field as well as the dialog. An `<input>` can't hold the component's parts, so question 1 answers _native control_.
- **Observed, the modal pickers:** each has a `value`, a time or dates (`RD-219` properties 3 and 4, and `RD-228`'s table). A `<dialog>` has only a `returnValue`, which `RD-219` property 11 keeps apart from the value, and which `RD-218` leaves out. So question 1 doesn't answer for them. `RD-226` says that they draw our buttons, and no focus stop of theirs is known to be the page's, so question 2 then answers _composite_. That is the result that question 1 was put first to prevent.
- **Evidence:** `packages/material-x/src/search/search-view.ts`, the two `useARIA` calls, the `placeholder` callback and the `value` accessor; `search-view.tpl.html`.
- **Why it is a problem:** the owner's condition is that no element changes its kind by the new order. The intended kinds are clear and no list changes, but whoever places a component by the text gets another answer for one element on `main` and three decided ones. The test in property 1 is the architect's and not the owner's.
- **Required property:** question 1, as written in both files, gives each component that `RD-226` answers by it the kind that `RD-226` states.
- **Also:** by the same words, question 1 answers for `mx-input-chip`, which the table answers by question 5. Its name and its activation are its primary button's. The kind is the same, a native control.
- **Route:** architect.

### reviewer-2 — tier C — Question 1 leaves out the container that can give the same semantics

- **Statement:** question 1 ends _"a native container if that element can hold its parts, and otherwise a native control"_. Question 5 asks the same of _"the native element, or a container that gives the same semantics"_, and the _Native control_ item says that such a container, _"such as a `<button>` with a role, takes precedence"_.
- **Observed:** a new toggle whose name, value and activation an `<input type="checkbox">` would give is a native control by question 1, and never reaches question 5. By the _Native control_ item it is a native container, as `mx-switch-button` is with its `<button role="switch">`. The old order had the container's alternative in the one question that chose between the two kinds.
- **Not affected:** the elements on `main`, whose native element is already chosen.
- **Why it is a problem:** two sentences of the section give a new component different kinds.
- **Required property:** questions 1 and 5 and the _Native control_ item give one answer for a component whose semantics a container can give.
- **Route:** architect.

### reviewer-3 — tier C — `architecture.md` doesn't say what a new component does with the rule on values

- **Statement:** `RD-228` property 4: a new component's record says which point applies, and _"a component whose state the rule doesn't cover, or that departs from it, stops for the owner"_. _What the rule doesn't cover_ names the elements that a component holds and their order, with `mx-input-chip`'s `remove` and `mx-sortable-list`'s `reorder`.
- **Observed:** `architecture.md` has neither. Its only _"stops for the owner"_ is about the categories. Of what the rule doesn't cover, it names only the platform's state.
- **Why it is a problem:** the task says that the document says what the two decisions say. A unit that reads only the document doesn't learn that a departure is the owner's to decide.
- **Required property:** the document states property 4, or refers to it as what a new component's record owes.
- **Route:** architect.

## Checked, with no finding

- **Which elements draw one of ours.** Only `split-button.tpl.html`, `select.tpl.html`, `checkbox.tpl.html` and `radio.tpl.html` have an `mx-*` element, and no script creates one.
- **Where that element takes focus.** Only in `mx-split-button`, in its `mx-button` and its `mx-icon-button`. The `mx-menu` in `mx-select` focuses only `mx-menu-item` elements, and the select's are `mx-option`, which its host names as the active descendant. The `mx-icon` in the checkbox and the radio is in a button that is out of the tab order and passes its focus to the host.
- **Who writes a state.** The only write of a component's own `checked` is in `button/SwitchCore.ts`, from the group's `value`. No component writes its own `selected`, `open`, `expanded` or `indeterminate`. The other writes of a `value` are to the field inside a text field, the search view and the slider, or to internal storage. `mx-connected-button-group` fires `input` and `change` when an arrow key moves focus, and writes nothing.
- **The tables.** `RD-226`'s table has each of the 57 defined elements once. Its native containers, native controls and host boxes are the document's lists. `RD-228`'s rows for `checked`, `selected`, a chosen `value`, `open` and `expanded` match the elements that have those attributes.
- **The third condition of the composite.** At `38b51dee6`, `mx-fab-menu` has an `mx-fab` in its shadow tree, the page's items and a host without a role. So the condition is needed, and it keeps the FAB menu a host box.
- **The composite's box.** `mx-split-button`'s host has no role and is `display: contents`, and its root is the `mx-connected-button-group` with the class `host`.
- **The records.** Both status sentences name #960 in `documentation.md` §6's form, and `RD-81` and `RD-161` say what `RD-226` supersedes in them.
