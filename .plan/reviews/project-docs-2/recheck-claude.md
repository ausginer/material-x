# Recheck of the project's documents on every element of material-x (#947)

**Read at:** `314a947e5` on `repo/project-docs-2`. The delta is that one commit since `dc17b6a49`, eleven changed lines and one added. The split button was read at `f0b1ca4f9` (#925), and the architect's records at `0446e3f49` (#953). Both are open and merge before #947.

**Verdict: accepted.** `reviewer-1` to `reviewer-7` of the [review](review-claude.md) are closed. One new finding, `recheck-1`, is tier C and doesn't hold the merge.

## Scope

- **Read:** each changed line with the whole of its section, against the source, #949 to #952, and the notes of 2026-12-22 in `repo:RD-75`, `repo:RD-98`, `repo:RD-99`, `repo:RD-105` and `repo:RD-198`.
- **Measured in Chromium:** an `aria-label` on the host of each of the 57 elements, and the names and descriptions that the changed lines state. [Readings](checks/recheck-readings.txt).
- **Not covered:** Safari, screen readers, and the trees of Firefox and WebKit. The architect's readings of `focus()` on the input chip in the three engines were read and not run again.
- **CI:** `verify`'s run 51031324784 on `314a947e5` was queued, and the run on `23d4f0884` was cancelled, so no run has passed on either head. Only Markdown changes, so the unit has no rows, mutations or baselines.

## The findings of the review

- **`reviewer-1`, closed.** The paragraph is true of every component that has `FocusForwarding`. Those whose shadow root delegates focus and whose host is `display: contents` need it until Firefox changes, `mx-split-button` and `mx-input-chip` use it in every engine, and the two cards don't need it (#952). It agrees with `repo:RD-75`'s note.
- **`reviewer-2`, closed.** _Tooltips_ and _Chips_ name the anchors whose control gets no description, with #950 and #951. The four chips, both text fields and the select read as the lines say. At `f0b1ca4f9` the split button passes no description on.
- **`reviewer-3`, closed.** A menu item with its slots in reverse order is named _"LABEL SUPPORT TRAIL"_, an option _"LABEL TRAIL"_, and a search bar _"Hint KEY"_, or _"Hint"_ when the `trail` text has `aria-hidden`.
- **`reviewer-4`, closed.** An `aria-labelledby` on the host and a named icon each name the FAB, and a plain `mx-icon` doesn't.
- **`reviewer-5`, closed.** Both groups are named by the host's `aria-label` or `aria-labelledby`, and have no name without them.
- **`reviewer-6`, closed for `mx-tabs`,** which both sections now name. The wider sentence is `recheck-1`.
- **`reviewer-7`, closed.** The rule on the class `host` has no exception again, and the floating toolbar's class is called a defect (#949). `FocusForwarding` is back in the list of `repo:RD-75` property 4. The three categories have their records in #953.

## New finding

### recheck-1 — tier C — The second node of #148 is stated for `mx-dialog` and `mx-search-view`, which don't have it

- **Statement:** `accessibility.md`, _Button_: an `aria-label` on the host also names the host's own node, _"so some assistive technology may meet the name twice"_, and _"It is so for every component of the package that copies the attribute to an element of its shadow tree"_.
- **Observed:** both components copy the attribute to their `<dialog>`, and the search view to its field too. While either is open, the page outside the dialog is inert, the host included, and only the dialog and the field have the name. While it is closed, only the host's node has it. The host's node and the control are never in the tree together. Each of the other 24 components that copy the attribute has both.
- **Evidence:** [readings](checks/recheck-readings.txt), the last part.
- **Why it is a problem:** the unit that repairs #148 gets two components that it doesn't concern, and _Dialog_ tells the page to use the `aria-label` that this item warns about.
- **Older than the correction:** the wording at `23d4f0884`, _"every native container and native control"_, covered the two as well, and the review didn't report it.
- **Required property:** the sentence is true of each component that it covers.
- **Route:** implementer, in #947 if it changes again for another reason, or in the next change to the document.

## Checked, with no finding

- _"The shared styles and helpers keyed on `.host` serve native containers only"_ is `main`'s sentence again. The floating toolbar still takes the shared elevation sheet, which is #949's defect, named in the sentence before it.
- `oxfmt --check` and `git diff --check` pass, and #949 to #952 are open and say what the lines cite them for.
- **Seen outside the unit:** `src/fab/fab.mdx` still says what `reviewer-4` corrected in the document: _"The icon's content isn't part of the name, so without `aria-label` that FAB has no name"_. A named icon gives it one. `src/fab/link-fab.mdx`, `src/button/icon-button.mdx`, `src/button/link-icon-button.mdx` and `src/button/switch-icon-button.mdx` have the same sentence on the icon's content, and those four weren't measured.
