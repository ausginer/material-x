# `mx-side-sheet` — implementation report

By the implementer, on the coordinator's task for #937, by the steps of the [plan](side-sheets-plan.md#work), under [`repo:RD-221`](../decisions/RD-221.md). The pull request is #1164.

**Status: implemented, and [repaired](#the-repair-of-the-second-rechecks-findings) by the architect's [answers](side-sheets-plan.md#answers-to-the-second-recheck) to the [second recheck](../reviews/side-sheets-1/recheck-2-claude.md).** A recheck of S8's and S22's changed rows, of the witness and of the page's text follows. The earlier sections are of the heads that the [feature proof](../reviews/side-sheets-1/feature-proof-claude.md), the [recheck](../reviews/side-sheets-1/recheck-claude.md) and the second recheck read. Where they say what the hook does for a frame, what it returns, where focus goes when an element takes none, or how a page waits for a date field, the later sections replace them.

## What there is

- **`useDialogLayer`** has a fourth parameter, `isInPage`. The standard dialog is then a box of the page's layout, and its layer isn't shown. The layer has the class `in-page` from the opening until the closing's motion ends. The hook also changes the variant of an open dialog and keeps an open in-page dialog open through a move. A caller without the parameter gets what it had.
- **`src/side-sheet/`:** the element, its template and its styles. The dialog is a grid with fixed columns, so the content keeps one width while the dialog's width grows, and no element wraps the parts.
- **The overshoot:** the spring moves the docked modal sheet up to 1.5% of its width from the window's edge. A shadow 8px wide in the container's color fills the gap.
- **Documentation, the site's page and V1 to V5,** as the plan lists them.

## Size

Brotli bytes, on the merged tree, by composition:

| Row | `main`'s hook, no sheet | the hook of this unit, no sheet | with the sheet |
| --- | --: | --: | --: |
| `side-sheet/side-sheet` | — | — | 4459, of 5120 |
| `bottom-sheet/bottom-sheet` | 6342 | 6502 | 6502 |
| `dialog/dialog` | 3841 | 3841 | 3841 |
| `complete` | 59717 | 59853 | 60744 |

`complete` grows by 1027 B, of the 1.5 KB that the task allows: 891 B for the sheet and 136 B for the hook. **A page that loads only the bottom sheet carries 160 B** for the in-page dialog and the change of variant, which that sheet doesn't use.

## Witnesses

Each change was made alone and restored. The engine is Chromium where none is named.

| Change | Rows that fail |
| --- | --- |
| the closing left to transitions of `display` and `overlay` | S13, S14 and S18 in Firefox, 17 rows. S13, S14, S15 and S12's slide in WebKit, 15. S13's modal rows, S14, S15 and S12's slide in Chromium, 10 |
| the scrim's color as a literal | S6, the page's `--md-sys-color-scrim` |
| the layer hidden at the close | S13's modal rows, S14 and S18, 12 |
| the dialog shown as a popover at the close | S18, what was opened over the sheet, 3 |
| the content sized by the dialog's current width | S12, 3 |
| the change of variant without the focus put back | S8, 3 |
| the change's native `close` forwarded | S8, and S19's change after the event, 8 |
| `initial` ignored | S11 |
| the initial-focus step removed | **none in Chromium.** In Firefox, S9's first two rows in both variants, and a row of S8, 5 |
| the corners written for LTR alone | S1, RTL |
| the slot as the scroller | S20's first row, both variants |
| the forced-colors edge on the focused dialog too | S17, the ring |
| the standard sheet closed at each disconnection | S21's standard rows, 4 |
| the opening's motion left to run after a move | S21's standard rows, 2 |
| a modal sheet left open after a move | S21's modal rows, 2 |
| the scrim's fade left to run at the change to the modal sheet | S8, to the modal sheet |

- **The first witness** changes the styles in Chromium in more than the closing. The modal dialog's place depends on `:popover-open`, which stops matching at the close, so its rows fail there too.
- **The initial-focus step** has no failing row in Chromium, because the browser's own step focuses the same slotted element. So that witness ran in Firefox, the behavior file only.

## What ran

| Rows | Engine | Result |
| --- | --- | --- |
| `tests/side-sheet`, `tests/bottom-sheet`, `tests/dialog`, `tests/core`, `tests/support`, `tests/forced-colors` and the suites that list elements | Chromium and Node | 2496 pass, 1 skipped |
| after the merge of #1138: `tests/side-sheet`, `tests/forwarded-slots` and `useDialogLayer`'s | Chromium | 384 pass |
| the motion file | Firefox | 30 pass |
| the motion file | WebKit | 30 pass |
| the behavior file | Firefox | 66 pass, 6 skipped |
| the site's rows on components, the roadmap, the home page and the output, on the merged tree | the site's own | 377 pass. 1 timed out under a load average of 37, a search for the Buttons page, and passes alone |

V1 to V5 were looked at as screenshots of a scratch copy, and the stories in Storybook. Format, lint and typecheck pass on the changed files, and so does the check of American spelling. The legacy scan's one finding is a test's listener that calls the host's `showModal()`, which no declarative command can call.

## What the plan didn't foresee

- **An empty forwarded slot (S2)** took room in every element that marks its slots. #1138 repaired the shared marks. It is merged here, and the side sheet is in the list of `tests/forwarded-slots.browser.test.ts`, besides S2's own row.
- **The witness of the initial focus** needs Firefox, as above.
- **The gap of a grid** stays while the sheet is closed, because the empty `auto` track keeps it. S4 asked for the whole layout with a `gap`. It holds in a flex row, and the documentation page says what a grid does.
- **No padding under the content without actions.** The plan's tokens name none, so content that scrolls ends at the sheet's edge.

- **The story's title** is `Containment/Side sheet`, by `repo:RD-258` on `repo/site-categories-1` (#1163), on the coordinator's word during the unit. The bottom sheet's page links to it by that title.

## Not checked

- Firefox and WebKit, but for the two files above. S10 reads the accessibility tree in Chromium alone. The plan asks the feature proof for the three engines.
- A screen reader, a touch device and real Safari.
- `docs-build` and `docs-smoke`, which `verify` runs. The visual rows run on GitHub's runner only.

## The repair of the feature proof's findings

By the implementer, 2026-12-28, by the plan's [answers](side-sheets-plan.md#answers-to-the-feature-proof), on `main` at `24ce67d9d` merged into the branch.

| Finding | Repair | Rows |
| --- | --- | --- |
| `reviewer-1`, `reviewer-2` | At a change, the hook reads the element that has focus through the open shadow trees, from the sheet's own tree outwards, and focuses it again. The sheet's scroller has `tabindex="-1"` for that call alone. The hook tells the element whether focus stayed | S22, in `side-sheet-change.browser.test.ts` |
| `reviewer-3` | The documentation page and the JSDoc say that a change to the modal sheet covers what is open over the sheet, and the page has the code that waits for the dialog | S23, in the same file |
| `reviewer-4` | Focus outside the sheet goes back to its element after a change to the standard sheet | the same file, for a dialog of the page and a slotted one |
| `reviewer-5` | The space between the buttons is compared to two decimals | `side-sheet.spec.browser.test.ts` |
| `reviewer-6` | The row polls for the event, and then waits two frames for a second one | `useDialogLayer.browser.test.ts` |
| `reviewer-7` | In forced colors, the docked modal sheet's box is 8px wider and ends 8px beyond the window's edge, with 8px of padding there | S12 in forced colors, LTR and RTL |
| `reviewer-8` | S8's row closes the changed sheet by Escape and by the scrim, each in a case of its own. m14's reason is below | `side-sheet.browser.test.ts` |

**No image changes.** V1 to V5, drawn here with the styles from before and after the repair, are the same files byte for byte. The images of #1165 stand.

### What the engines do

- **Chromium's `show()` clears the document's focus** when the dialog is inert, whatever has it ([probe](probes/focus-step.ts), [output](checks/focus-step.txt)). That is the cause of `reviewer-4`. It is also why m14 survives in Chromium: the opener has already lost the focus there, so the hook's `dialog.focus()` and `dialog.blur()` have nothing to do. Firefox and WebKit need them.
- **Firefox takes the focus from a frame's field when the native close returns focus while the frame is drawn** ([probe](probes/frame-focus.ts), [output](checks/frame-focus.txt)). The sheet stays drawn at the close, for its motion. The plan's probe has a dialog that isn't drawn when it is closed, so it doesn't show this. When a frame has the focus, the dialog now has `display: none` during the native close. It has it only then, because the page's own animations in the sheet would start again.

### Size

Brotli bytes, on the merged tree:

| Row                          | before the repair |      after it |
| ---------------------------- | ----------------: | ------------: |
| `side-sheet/side-sheet`      |              4459 | 4685, of 5120 |
| `bottom-sheet/bottom-sheet`  |              6502 |          6677 |
| `dialog/dialog`              |              3893 |          3893 |
| `complete`                   |             61018 |         61061 |
| `complete` without the sheet |             60106 |         60157 |

**A page that loads only the bottom sheet now carries 335 B** that it doesn't use: 160 B from before and 175 B from the repair.

### Witnesses

Each change was made alone and restored.

| Change | Rows that fail |
| --- | --- |
| focus put back on the slotted element that has the tree | Chromium: S22's rows on `mx-text-field`, the chip, both elements with two fields and the scroller, in both directions, on the dialog in one, and S23's on the caret, 12 |
| focus in the sheet told by `:focus-within` alone | Chromium: S22's frame row, to the modal sheet. To the standard one, focus outside the sheet is put back too, so the row passes |
| the active element searched from the document inwards | Chromium: S22's row in a closed tree, both directions |
| the scroller focused as it is | Firefox: S22's scroller row, both directions |
| a frame focused again though it still has the focus | Chromium: S22's frame row, to the modal sheet |
| the dialog drawn during the native close | Firefox: S22's frame row, to the modal sheet |
| focus outside the sheet not put back | Chromium: `reviewer-4`'s row for a dialog of the page |
| no return to the opener when the element takes no focus | Chromium: S22's row on a closed tree of a slotted element, to the standard sheet |
| the element asks `:focus-within`, and not the hook | Chromium: S22's frame row, to the modal sheet |
| no wider box in forced colors | Chromium: S12's rows in forced colors, 2, on the drawn color |
| the buttons one pixel further apart | Firefox: the rows of `reviewer-5`, 4 |
| `closedby="none"` kept at the change to the modal sheet | Chromium: S8's Escape and scrim cases |
| `focus()` and `blur()` of the dialog left out (m14) | **none in Chromium,** for the reason above |

### What ran after the repair

| Rows | Engine | Result |
| --- | --- | --- |
| `tests/side-sheet`, `tests/bottom-sheet`, `tests/dialog`, `tests/core/utils`, `tests/forced-colors` and the suites that list elements | Chromium and Node | 2153 pass, 1 skipped |
| `tests/side-sheet`'s behavior files and `useDialogLayer`'s | Firefox | 191 pass, 6 skipped |
| the spec file | Firefox | 79 pass |
| `tests/side-sheet`'s behavior files and `useDialogLayer`'s | WebKit | 179 pass, 16 skipped, and 2 failed in a row's own setup, which was then repaired |
| `side-sheet-change.browser.test.ts` again | WebKit | 22 pass, 2 skipped |
| the site's rows on components, and on the roadmap | the site's own | 227 and 40 pass |

The Firefox and WebKit runs read the change's focus, whose code depends on the engine. Format, lint and typecheck pass. The legacy scan has the one finding from before.

**The site's roadmap fixture** has the FAB menu where it had the date pickers. The components without an element are now the FAB menu, the date and time pickers and the carousel, and the fixture already uses the last two. So #1178 takes this unit's side of the fixture and its row, and #1157, which gives the FAB menu its element, has to change them again.

### For the architect

**Answered on 2026-12-28:** the two cases are limits, and the call on the opener is right. `RD-221` property 7 now says so. _Focus at a change of variant_ in the documentation page names both, with what a page can do about them, and Firefox's case after `Tab`, which the architect's [probe](checks/frame-cases.txt) found. No code and no row changed.

**The way out for a frame has two steps,** by the architect's second [probe](checks/frame-way-out.txt) of that day: the page calls `focus()` on the frame's `contentWindow`, and the frame's own `focus()` only if the frame isn't `document.activeElement` afterwards. The probe also corrects the first point below. WebKit takes the focus from the field as Chromium does, and still types into it at its caret. My row read only what the next key typed.

The points as they were sent:

Two cases of a frame in the sheet differ from property 7's first limit, and the repair covers neither.

- **Chromium, when the page's script focused the frame:** after `frame.focus()` and a click in its field, a change to the modal sheet takes the focus from the field too. The frame keeps it. The limit says that the field keeps it at a change to the modal sheet. I read this in the element, with a temporary row in the three engines: Firefox and WebKit keep the field. I found no repair, because the sheet can't see the field.
- **A frame that a page component forwards from outside its closed shadow tree into the sheet:** the sheet doesn't recognize that focus as its own, and a change to the modal sheet moves it to the first control. `assignedSlot` is `null` for a slot in a closed tree, and `:focus-within` doesn't match for a frame. A temporary row read it in Chromium, and with an open tree the field keeps its focus and caret there.

The hook also calls `focus()` on the opener when the focused element takes no focus. Chromium leaves nothing focused there, and property 7 asks for the element to which a close would return focus. Its exception to `RD-125` names only the focused element's `focus()`.

## The repair of the recheck's findings

By the implementer, 2026-12-28, by the plan's [answers](side-sheets-plan.md#answers-to-the-recheck), with `main` at `4a8230012` merged into the branch.

| Finding | Repair | Rows |
| --- | --- | --- |
| `reviewer-9`, `reviewer-11` | The hook no longer hides the dialog during the native close. The page has one call for a frame, the editor's own `focus()` | S22's two rows on a frame |
| `reviewer-10` | The hook no longer focuses the opener. What it returns tells the element whether to move focus as an opening does, in either direction. The page has three examples in place of the four limits | S22's rows on a closed tree and on an `auto` popover, and on eight native fields and the package's two |
| `reviewer-12` | The page and the JSDoc no longer say that what is covered is inert | — |
| `reviewer-13` | A row reads that nothing else in the sheet gets a `focusin` during a change | S22, both directions |

- **The date field's code** on the page asks for the field's focus in one function, which the width's listener and a `setTimeout()` after `blur` both call. So a `blur` that comes from leaving the window changes nothing while the field is still the active element. The [probe](probes/documented-date.browser.test.ts.txt) runs the page's own code: the whole date is typed in Chromium and Firefox. In WebKit the typed day changes nothing, as the plan says, and the change then happens.
- **The sheet's rows use `tests/scroller.fixtures.ts`,** which came with #1196, in place of their own copies.
- **No style and no template changed,** so V1 to V5 have nothing new to draw. I didn't draw them again: `verify` does.

### Size

Brotli bytes, both columns on one tree, before the merge of #1196:

| Row                         | before |         after |
| --------------------------- | -----: | ------------: |
| `side-sheet/side-sheet`     |   4685 | 4654, of 5120 |
| `bottom-sheet/bottom-sheet` |   6677 |          6639 |
| `dialog/dialog`             |   3893 |          3893 |
| `complete`                  |  61179 |         61278 |

**`complete` reads 99 B more though it has less code.** The reading repeats. The same bundle is 128 B smaller minified, 388,961 B, and 56 B smaller with gzip, 85,490 B, so the growth is in how Brotli packs the whole file. With #1196 merged, `complete` is 61,115 B, and the two sheets are as above.

A page that loads only the bottom sheet carries 297 B that it doesn't use, where it was 335 B.

### Witnesses

Each change was made alone and restored, in the three engines, before the merge of #1196. The numbers are the rows that fail, and the rows are [named here](checks/focus-promise-mutations.txt).

| Change | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| focus on the slotted element that has the tree | 11 | 8 | 6 |
| `:focus-within` alone | 2 | 1 | 2 |
| searched from the document inwards | 2 | 2 | 2 |
| the scroller focused as it is | 0 | 2 | 0 |
| the scroller keeps its `tabindex` | 2 | 2 | 0 |
| an element that still has focus focused again | 0 | 0 | 0 |
| focus outside the sheet not put back | 1 | 2 | 2 |
| no focus put back | 41 | 41 | 38 |
| focus left on the opener when the element takes none | 2 | 2 | 2 |
| `focus()` and `blur()` of the dialog left out | 0 | 2 | 2 |
| the dialog not inert while it changes | 4 | 2 | 2 |
| focus on the page not moved at a change to modal | 1 | 1 | 1 |
| `initial` ignored by the return | 1 | 1 | 1 |
| `closedby` kept at a change | 2 | 2 | 2 |
| `returnValue` reset at a change | 2 | 2 | 2 |

- **An element that still has focus, focused again,** fails nowhere, as the plan expects: no property asks for it.
- **The scroller** fails in Firefox alone, because only Firefox refuses its `focus()`. WebKit skips the row.
- **`focus()` and `blur()` left out** fails nowhere in Chromium, whose `show()` has already cleared the focus.

### What ran

| Rows | Engine | Result |
| --- | --- | --- |
| `tests/side-sheet` and `tests/bottom-sheet` without their visual files, `useDialogLayer`'s and the dialog's behavior file, on the merged tree ([output](checks/focus-promise-merged.txt)) | Chromium | 566 pass |
| the same | Firefox | 551 pass, 15 skipped |
| the same | WebKit | 528 pass, 38 skipped |
| the suites on axe, `hidden`, forwarded slots, reduced motion, forced colors, traits, the restore file, the manifest and the package's entries, and the dialog's, before the merge of #1196 | Chromium and Node | 1354 pass, 1 skipped |

Format, lint and typecheck pass on the changed files. The legacy scan finds nothing. The `.mdx` page has no formatter, and I didn't draw it in Storybook.

## The repair of the second recheck's findings

By the implementer, 2026-12-28, by the plan's [answers](side-sheets-plan.md#answers-to-the-second-recheck), with `main` at `994d493ea` merged into the branch.

| Finding | Repair | Rows |
| --- | --- | --- |
| `reviewer-14` | The page's code for a date field is gone. The page says to leave the change out while the field has focus, and not to make it when the field loses focus | — |
| `reviewer-15` | After a change of variant, focus that has to move goes to the dialog. `focusDialog()` serves openings alone | S8's row on focus on the page, and S22's on a closed tree and on an `auto` popover, in both directions |

- **The hook moves the focus,** and not the element, because it already decides at a change whether the focus stayed. It returns nothing now, as on `main`, and both sheets call `focusDialog()` after an opening that isn't `initial`.
- **S22's four rows** have a close button that closes the sheet. After the change they read the focus, press Space, read that the sheet is open, and press Tab, which reaches the close button.
- **A page's own element around the sheet (`repo:RD-126` property 2):** the sheet isn't a parent in that property's sense, because it gives its slotted elements no values. What it reads of them is where an opening's focus goes, and `focusDialog()` already reads what a forwarded slot passes on. S9 has a new row for it, per variant, with a closed shadow tree. No code changed.
- **The merge of `main`** had one conflict, in the site's roadmap row: `main` orders the components by category now, and this branch's fixture has the FAB menu in place of the date pickers. The side sheet's story and its site page are in _Containment_ already.
- **No image changes.** This repair changes no style and no template. Of the styles, the merge changes only the FAB's, which V1 to V5 don't draw. I didn't draw them again.

### Size

Brotli bytes, both columns on the merged tree:

| Row                         | before |         after |
| --------------------------- | -----: | ------------: |
| `side-sheet/side-sheet`     |   4654 | 4661, of 5120 |
| `bottom-sheet/bottom-sheet` |   6636 |          6635 |
| `dialog/dialog`             |   3883 |          3883 |
| `complete`                  |  61596 |         61623 |

### Witnesses

Each change was made alone and restored, in the three engines. The numbers are the rows that fail, and the rows are [named here](checks/focus-on-dialog-mutations.txt).

| Change | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| `focusDialog()` after a change, in place of the focus on the dialog: S8's row and S22's four | 5 | 5 | 5 |
| focus left on the opener when the element takes none: S22's four | 4 | 4 | 4 |
| focus on the page not moved at a change to modal: S8's row | 1 | 1 | 1 |
| `initial` ignored by the element: S11 | 1 | 1 | 1 |
| `focusDialog()` reads the assigned elements alone: S9's new rows | 2 | 2 | 2 |

### What ran

| Rows | Engine | Result |
| --- | --- | --- |
| `tests/side-sheet`, `tests/bottom-sheet` and `tests/dialog` without their visual files, `useDialogLayer`'s, and the suite on forwarded slots | Chromium | 769 pass, 1 skipped, a row of the dialog's for engines that don't transition `overlay` |
| the same | Firefox | 747 pass, 23 skipped |
| the same | WebKit | 720 pass, 50 skipped |
| `tests/core`, `tests/support`, and the suites on axe, forwarded content, reduced motion, forced colors, traits, the restore file, the manifest, the package's entries, and parents and children | Chromium and Node | 2350 pass |
| the site's rows on the components and the roadmap | the site's own | 276 pass |

Format, lint and typecheck pass on the changed files, and the legacy scan finds nothing. The `.mdx` page has no formatter, and I didn't draw it in Storybook.
