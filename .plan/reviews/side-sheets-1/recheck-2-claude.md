# Second recheck of the side sheets: property 7 and S22 (#937, #1164)

By the reviewer, on the coordinator's task, 2026-12-28. It follows the [first recheck](recheck-claude.md).

- **Read at** `2c19e742c2613d4999b32cede1e3285aa82c746a`, with `main` merged up to `4a8230012`.
- **Contract:** [`repo:RD-221`](../../decisions/RD-221.md) property 7 as its third amendment of 2026-12-28 states it, and the plan's [answers](../../side-sheets-1/side-sheets-plan.md#answers-to-the-recheck) and S22.
- **Outcome: not ready to accept, because of the documentation page's code for a date field.** The component keeps what property 7 promises, in the three engines. `reviewer-9` to `reviewer-13` are repaired. Two findings are new, both on the plan: `reviewer-14` needs a repair, and `reviewer-15` a decision.

## Verdict by finding

| Finding | Verdict | What I read, in the three engines |
| --- | --- | --- |
| `reviewer-9` | **Repaired, by the narrower property** | Focus stays in the frame, and a Space closes nothing. With the page's one call after the method, typing goes on at the caret |
| `reviewer-10` | **Repaired, by the narrower property** | Focus that a closing menu leaves is on the sheet's first control, in both directions, and never on the opener. For what a Space then does, see `reviewer-15`. The page's new code for a date field is in `reviewer-14` |
| `reviewer-11` | **Repaired** | The call asks nothing about where the frame is |
| `reviewer-12` | **Repaired** | The page and the JSDoc no longer say that what is covered is inert, and property 12 names the slotted dialog |
| `reviewer-13` | **Repaired** | Without `dialog.inert`, the new row fails in both directions in each engine |

## Findings

### reviewer-14: with the page's code for a date field, a press on the page closes the sheet, and the pressed button gets no click

**Tier A. All three engines. A finding on the plan and on the documentation page.**

- **Observed:** a standard sheet is open, focus is in its date field, and the window becomes narrow. The documented code leaves the change out while the field has focus. The person then presses the mouse on the page. The sheet becomes modal between the press and the release, and **the release closes it**, with `cancel` and `close`. A button of the page that was pressed gets no `click`. That happened in each of the four cases per engine: on a button and on the page's body, with the button released at once and after 80 ms.
- **The control:** with no change waiting, the same press clicks the button and the sheet stays open.
- **Cause:** the page's `setTimeout()` after `blur` runs before the release. The release is then on the scrim of a sheet that a click on the scrim closes.
- **Contract:** the plan's [documentation](../../side-sheets-1/side-sheets-plan.md#the-documentation-page) asks for the change _"in a `setTimeout()` after that field's `blur`"_. Property 4 says that a click outside the standard sheet doesn't close it, and the person pressed outside a standard sheet.
- **Why it matters:** a press elsewhere is a common way to leave a field. The person loses the sheet and the click, and didn't ask for either.
- **Also, in Firefox:** a press on a button **in the sheet** loses its click when the release follows at once, in 18 of 24 presses. When the press lasts 15 ms or 80 ms, none of 48 does, and none of 72 with no change waiting.
- **Where it works:** the field left by Tab, a press on the next field, a change to the standard sheet, and a tap on a touch screen, which I read in Chromium alone.
- **Evidence:** [`recheck-2-focus`](probes/recheck-2-focus.browser.test.ts.txt), cases F and G, and [`recheck-2-press`](probes/recheck-2-press.browser.test.ts.txt) ([output](checks/recheck-2-probes.txt)). Both run the page's own snippets with a real change of the window's width. The implementer's probe presses only the next field in the sheet.
- **Required property:** with the documented code, a press that takes focus from the date field does what it does when no change waits, and the sheet stays open.

### reviewer-15: when a menu closes at a change, the next Space closes the sheet

**Tier A by its consequence. All three engines, both directions. A finding on the plan: the code does what property 7 says.**

- **Observed:** focus is on an item of an open `mx-menu`. After the change, focus is on the sheet's first control. In a sheet with a close button and no back button, that is the close button, so the Space that was meant for the item closes the sheet. The same happens for an item of an `auto` popover, and for an element with a closed shadow tree whose inner control had focus.
- **The two rules disagree.** Property 7 moves focus _"as an opening moves it"_. The decision keeps focus in a frame _"so that the next Space doesn't press the sheet's close button"_, and rejects another way for that reason. The coordinator's task also asks that a Space never closes the sheet by accident in these cases.
- **What the page says** is true: _"An open menu closes, and focus goes to the sheet's first control."_ It doesn't say that this is often the close button.
- **What doesn't happen:** a Space closes nothing with focus in a frame, on the scrolled text in the engines that stop there, or on the sheet itself.
- **A case that the decision names already:** a frame that a page's closed tree forwards into the sheet also ends on the first control, at a change to the modal sheet.
- **Evidence:** `recheck-2-focus`, case D.
- **Required property:** the architect says which rule holds in these cases. If the present one stays, property 7 names the consequence.

## What holds

- **Text fields:** 256 cases per engine, with no exception. They are 16 kinds of field, by a press and by Tab, first in each direction, at four changes in a row with a key after each. The kinds are the seven types, a `<textarea>`, the package's two fields, a field in one and in two open shadow trees, a native and a package field in a sheet in a closed tree, and one forwarded through an open and a closed tree.
- **Timing:** each kind was read with the sheet at rest, while its opening moved, after a new opening during its closing, and with three changes in one task at each step.
- **Half-typed values:** `1.`, `-` and `1e` in a number field, and unfinished addresses in `email` and `url`, end as they do with no change. So do a text that Tab selected and a selection that a person extends backwards.
- **A frame with the page's call:** 24 cases per engine, each with four changes: an `<input>`, a `<textarea>` and a `contenteditable`, of the same and of another origin, reached by a press and by Tab. Each key went in at the caret.
- **`mx-bottom-sheet` behaves as on `main`.** Its source and its rows are `main`'s. A probe of 13 sequences reads the same with `main`'s hook and with the branch's in Chromium and Firefox. In WebKit, a few readings of a running motion differ, as they do between two runs of the same code, and each reading with `main`'s hook equals one of the branch's.
- **The merge of `main`** has no conflict in it. The sheets take the shared scroller helpers of #1196, and nothing else in it meets them.
- **The page and the JSDoc** are true, but for the date field's code.

## The runs

**CI:** `verify` [52238325853](https://github.com/ausginer/material-x/actions/runs/52238325853), on the reviewed head. Its `chromium` job fails on V1 to V5 alone, _No existing reference screenshot found_. `firefox` and `webkit` don't run on a pull request.

**Local, one engine at a time, unmutated:** `tests/side-sheet`, `tests/bottom-sheet` and `tests/dialog` without their visual files, `useDialogLayer`'s, and the suite on forwarded slots.

| Engine   | Pass | Fail | Skipped |
| -------- | ---: | ---: | ------: |
| Chromium |  763 |    0 |       0 |
| Firefox  |  742 |    0 |      21 |
| WebKit   |  715 |    0 |      48 |

Other sessions used the machine at the same time. Each run started with `anon` under 11 GB.

## Mutations

**Repeated in the three engines,** each alone and restored. The numbers are the rows that fail, and the rows are [named here](checks/recheck-2-mutations.txt).

| # | Change | Chromium | Firefox | WebKit |
| --- | --- | --: | --: | --: |
| m1 | focus put back on the slotted element that has the tree | 9 | 6 | 6 |
| m2 | :focus-within alone | 2 | 1 | 2 |
| m3 | the active element searched from the document inwards | 2 | 2 | 2 |
| m4 | the scroller focused as it is | 0 | 2 | 0 |
| m5 | the scroller keeps its tabindex | 2 | 2 | 0 |
| m6 | an element that still has focus focused again | 0 | 0 | 0 |
| m7 | focus outside the sheet not put back | 1 | 2 | 2 |
| m8 | no focus put back at a change | 41 | 39 | 36 |
| m9 | focus left on the opener when the element takes none | 2 | 2 | 2 |
| m10 | focus() and blur() of the dialog left out | 0 | 2 | 2 |
| m11 | the dialog not inert while it changes | 4 | 2 | 2 |
| m12 | the page’s focus not moved at a change to modal | 1 | 1 | 1 |
| m13 | initial ignored by the return | 1 | 1 | 1 |
| m14 | closedby kept at a change | 2 | 2 | 2 |
| m15 | returnValue reset at a change | 2 | 2 | 2 |
| m16 | what the hook returns ignored at a change | 5 | 5 | 5 |
| m17 | the native close event of a change let through | 13 | 11 | 13 |

- **The two witnesses that the amendment changed** are caught in each engine: m2 by the row on a frame, at a change to the modal sheet, and m9 by the rows on a closed tree and on the `auto` popover, at a change to the standard one.
- **m6** fails nowhere, as the plan expects: no property asks for it.
- **m4** fails in Firefox alone, which alone refuses the scroller's `focus()`. WebKit skips the scroller's rows, so m5 fails nowhere there.
- **m10** fails nowhere in Chromium, whose `show()` has already cleared the focus.

**Read from the implementer's record:** none. m1 and m8 fail a few rows fewer than in that record, because I wrote them in another form.

## The images

CI drew V1 to V5 again on the reviewed head. They are **byte for byte** those of #1165 at `07ebf2152`, by `sha256sum`. The earlier approval stands, and I launched no new `baselines` pass.

## Not covered

A screen reader, Safari itself, a real touch device, an input method, a window that has lost the system's focus, and the page drawn in Storybook. In WebKit, a typed day changes nothing in a date field, with and without a change, so the whole date is read in Chromium and Firefox alone.

## Next

**For the architect who closes the unit:** the documented way to wait for a date field (`reviewer-14`), and which rule holds when a menu closes (`reviewer-15`). **For the implementer:** what these answers change on the page or in the code. The merge also needs #1165, and `verify` on the final head.
