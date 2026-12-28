# Recheck of the side sheets' repair (#937, #1164)

By the reviewer, on the coordinator's task, 2026-12-28. It follows the [feature proof](feature-proof-claude.md).

- **Read at** `d472c461d5ff7a1feb7e32953c24265a082bfc6b`, with `main` merged up to `6d1d9a996`.
- **Contract:** [`repo:RD-221`](../../decisions/RD-221.md) with its amendments up to the second one of 2026-12-28, and the [plan](../../side-sheets-1/side-sheets-plan.md).
- **Outcome: not ready to accept.** The eight findings are repaired, except for focus in a frame, which is part of `reviewer-2`. The page's list of limits is neither true nor complete: `reviewer-9` and `reviewer-10`, tier A. Two more findings are of tier B and one of tier C. The architect answers `reviewer-9` to `reviewer-12` first.
- **The package's own fields keep the caret** in the three engines, so what `reviewer-1` reported no longer happens.
- **The five images of #1165 didn't change.**

## Verdict by finding

| Finding | Verdict | What I read, in the three engines unless a row says otherwise |
| --- | --- | --- |
| `reviewer-1` | **Repaired** | `mx-text-field`, `mx-multiline-text-field` and native fields of seven types keep caret and selection, with typing right through the change |
| `reviewer-2` | **Repaired, but for a frame** | The chip's remove button, the second field with and without `delegatesFocus`, and the sheet in a closed tree keep focus. So does the scroller in Chromium and Firefox. WebKit stops at none. For a frame, see `reviewer-9` and `reviewer-11` |
| `reviewer-3` | **Repaired** | The page's code, taken from the `.mdx` file as it is, with a real change of the window's width in both directions. The dialog can be reached, and Keep and Escape leave the caret in place |
| `reviewer-4` | **Repaired** | Focus stays in a dialog of the page, in a slotted one and in one in an open tree. One in a closed tree is in `reviewer-10` |
| `reviewer-5` | **Repaired** | The rows pass in Firefox, and fail with the buttons one pixel further apart |
| `reviewer-6` | **Repaired** | The row polls, and fails when the event is missing. It didn't fail in any unmutated run |
| `reviewer-7` | **Repaired** | Chromium and Firefox: no gap at the overshoot. The content and the actions are where they are in normal colors, LTR and RTL, docked and detached |
| `reviewer-8` | **Repaired** | Escape and the scrim each have a case. The report gives the reason why m14 survives in Chromium |

## Findings

### reviewer-9: a field in a frame that a person pressed still loses focus at a change to the modal sheet, in two cases that the limits don't name

**Tier A. Chromium and Firefox.**

| Case | Engine | What happens |
| --- | --- | --- |
| The sheet changed to the standard one before, with focus in the frame. The person then presses the field again, and the sheet changes to the modal one | Chromium | The field loses focus, and the next key is lost: 5 of 5. In WebKit it loses focus too, but the key still goes into it |
| Nothing had focus when the standard sheet opened, or `show({ initial: true })` opened it. The person presses the field, and the sheet changes to the modal one | Firefox | The field loses focus, and the next key is lost: 18 of 18 |

- **Contract:** property 7's first limit: _"At a change to the modal sheet, a field in the frame that a press focused keeps it, with its caret."_ The documentation page names a loss in Chrome only _"when the page called the frame's own `focus()` before"_, and none in Firefox after a press.
- **Why it matters:** the first case is a tablet turned back and forth. The second is the documentation's own _Open when the page loads_.
- **Cause of the first:** the sheet itself calls the frame's `focus()` at the change to the standard sheet. With a temporary hook that doesn't, the field keeps focus, 5 of 5. The page has no way out: `contentWindow.focus()` before the second press changes nothing. I didn't look for the second's cause.
- **Evidence:** [`recheck-frame-cause`](probes/recheck-frame-cause.browser.test.ts.txt) and [`recheck-opened-with-no-focus`](probes/recheck-opened-with-no-focus.browser.test.ts.txt) ([output](checks/recheck-probes.txt)). S22's row opens the sheet from a focused button and changes it once, so it sees neither.
- **Also seen, with no cause found:** in Chromium, a pressed field in a frame of **another origin** lost focus now and then, though the page hadn't called the frame's own `focus()`: once in 360 changes of my probes, and twice in five runs of the plan's way-out probe. A frame of the same origin never did. The machine was under load.
- **Required property:** what the decision and the page promise for a pressed field is true in the three engines, or they name these cases.

### reviewer-10: the four limits leave out other cases in which a change loses the caret or the focus

**Tier A.** Property 7 and the page say that focus and caret stay _"but for four limits"_.

| Case | Engines | What happens |
| --- | --- | --- |
| **A native date or time field,** with focus on its second part | all three | Focus goes back to the first part, so what is typed next changes it. A person who types the day 25 into 2026-12-15 gets **2026-02-05** in Chromium and Firefox. In Chromium, 20 typed for the day empties the field |
| **An open `mx-menu`, or another `popover="auto"`, in the sheet,** with focus on an item | all three | The menu closes. Focus goes to the sheet's first control, or, at a change to the standard sheet, **out of the sheet** to the page's opener, where Enter then acts. An open `mx-select` keeps focus |
| **A `contenteditable`,** before the first press anywhere in the page | WebKit | The caret goes to the start. After any press in the page it stays |
| **A page's dialog in a closed shadow tree,** open over the modal sheet, at a change to the standard one | Chromium | Focus goes from the dialog's field to `<body>` |

- **Why it matters:** the first case is the need that property 7 gives, and it leaves a wrong date without a sign. The package has no date field, so a filter sheet has a native one.
- **The first and the third are the browser's own.** A plain `blur()` and `focus()` of the field, with no change of variant, does the same.
- **Evidence:** [`recheck-fields-and-layers`](probes/recheck-fields-and-layers.browser.test.ts.txt), [`recheck-back-and-forth`](probes/recheck-back-and-forth.browser.test.ts.txt) and [`recheck-press-and-way-out`](probes/recheck-press-and-way-out.browser.test.ts.txt), each with a control ([output](checks/recheck-probes.txt)).
- **Required property:** the list names each case that a page can meet, with what the page can do, or the case doesn't lose focus.

### reviewer-11: the documented way out for a frame causes the loss when the frame is in a shadow tree

**Tier B. Chromium.**

- **Observed:** the page's code calls the frame's own `focus()` _"only if the frame isn't `document.activeElement` afterwards"_. When the frame, or the sheet with it, is in the open shadow tree of a page's component, `document.activeElement` is that component. The second call then always runs, and after a press the change to the modal sheet takes focus from the field. The next key is lost.
- **Where it works:** with the frame in the document's own tree, both steps work as the page says, in the three engines, for a frame of the same and of another origin, but for the rare loss in `reviewer-9`. WebKit needs the second step for another origin, and then still types at the caret.
- **The decision has the same words:** _"the document's active element"_.
- **Evidence:** [`recheck-fields-and-layers`](probes/recheck-fields-and-layers.browser.test.ts.txt), _the documented way out_, and the plan's [`frame-way-out`](../../side-sheets-1/probes/frame-way-out.browser.test.ts.txt), run again.
- **Required property:** the check holds wherever the frame is.

### reviewer-12: a dialog that is slotted in the sheet is covered at a change to the modal sheet, and isn't inert

**Tier B. All three engines.**

- **Observed:** with a page's modal dialog slotted in the standard sheet and focus on its button, `showModal()` puts the sheet over the dialog, and **focus stays on the covered button**. Keys still reach it, and a covered field still takes text. Before the repair, focus went to the sheet's close button.
- **Contract:** property 12's fifth item, the page and the JSDoc say that what is open over the sheet is covered and **inert**. That is true only for a dialog outside the sheet. By property 7, focus in the sheet stays, so the two properties meet here and neither names the case.
- **A page that waits for its dialog,** as the documentation says, doesn't meet it.
- **Evidence:** the first proof's [`variant-change`](probes/variant-change.browser.test.ts.txt), _confirm, slotted_, run again ([output](checks/recheck-probes.txt)).

### reviewer-13: no row holds, in Firefox and WebKit, that the dialog is inert while it changes

**Tier C.** Without `dialog.inert` at a change (r14, the first proof's m13), three rows fail in Chromium and none in Firefox or WebKit, on all of the unit's files. Before the repair, 6 and 5 failed. What it still does there: without it, the sheet's first control gets a `focusin` at each change. No row and no record says so.

## The runs

**CI:** `verify` [52209946369](https://github.com/ausginer/material-x/actions/runs/52209946369), on the reviewed head. Its `chromium` job fails on V1 to V5 alone, _No existing reference screenshot found_: 16937 rows pass and 39 are skipped. `firefox` and `webkit` don't run on a pull request.

**Local, one engine at a time, unmutated:** `tests/side-sheet` and `tests/bottom-sheet` without their visual files, `useDialogLayer`'s, and the suites on forwarded slots, forced colors, reduced motion, `hidden`, traits and axe.

| Engine   | Pass | Fail | Skipped |
| -------- | ---: | ---: | ------: |
| Chromium | 1454 |    0 |       0 |
| Firefox  | 1269 |    0 |     185 |
| WebKit   | 1034 |    0 |     420 |

Other sessions used the machine at the same time. Each of these runs, and each mutation, started with `anon` under 11 GB.

## Mutations

Each was made alone and restored. The numbers are the rows that fail, and the rows are [named here](checks/recheck-mutations.txt).

**Repeated in the three engines:**

| # | Change | Chromium | Firefox | WebKit |
| --- | --- | --: | --: | --: |
| r1 | focus put back on the slotted element that has the tree | 12 | 9 | 7 |
| r2 | focus in the sheet told by :focus-within alone | 1 | 1 | 1 |
| r3 | the active element searched from the document inwards | 2 | 2 | 2 |
| r4 | the scroller focused as it is | 0 | 2 | 0 |
| r5 | a frame focused again though it still has the focus | 1 | 0 | 0 |
| r6 | the dialog drawn during the native close | 0 | 1 | 0 |
| r7 | focus outside the sheet not put back | 1 | 0 | 0 |
| r8 | no return to the opener when the element takes no focus | 1 | 0 | 0 |
| r9 | the element asks :focus-within, and not the hook | 1 | 1 | 1 |
| r10 | no wider box in forced colors | 2 | 2 | 0 |
| r11 | the buttons one pixel further apart | 4 | 4 | 4 |
| r12 | closedby kept at a change | 2 | 2 | 2 |
| r13 | focus() and blur() of the dialog left out (m14) | 0 | 2 | 2 |
| r14 | the dialog not inert while it changes (m13) | 3 | 0 | 0 |
| r15 | the page's focus not moved at a change to modal (m15) | 2 | 2 | 2 |
| r16 | no focus put back at a change (m2) | 26 | 24 | 21 |
| r17 | one close event too many held back | 8 | 8 | 8 |
| r18 | the scroller's tabindex left on | 2 | 2 | 0 |
| r19 | focus() without preventScroll | 0 | 0 | 0 |

**Why some fail in one engine only:**

- **r4, r6:** only Firefox refuses the scroller's `focus()`, and only Firefox takes focus from the frame while the dialog is drawn.
- **r5:** the frame's own `focus()` costs its field the focus in Chromium. WebKit still types into it, and the row reads what is typed.
- **r7, r8, r13:** Chromium's `show()` clears the focus of the whole document. The other two don't.
- **r10, r18:** WebKit skips the rows, as they say.
- **r14** has no recorded reason: `reviewer-13`.
- **r19** fails nowhere. Property 7 lets an engine scroll the focused element into view, so no property asks for `preventScroll`.

**Read from the implementer's record:** none. Each mutation of the repair was repeated. Those of the first proof that aren't listed test code that the repair didn't change.

## The images

CI drew V1 to V5 again on the reviewed head. The five files in its artifact `screenshots` are **byte for byte** those of #1165 at `07ebf2152`, by `sha256sum`. The first proof's approval stands, and I launched no new `baselines` pass, because no image changed.

## Not findings

- Text that an input method is composing is kept and committed at the change (Chromium).
- The scroll positions of the content, of a scroller in it and of a frame stay, also when the hook hides the dialog for a frame. The frame doesn't load again.
- After a change, Firefox's undo no longer takes back what was typed in a native field. The contract says nothing of undo.
- In WebKit, a button that a press focused matches `:focus-visible` after a change, and didn't before.
- #1198 and #1195 are known, and I didn't read them again.

## Not covered

A screen reader, Safari itself, a touch device with its on-screen keyboard, an input method in Firefox and WebKit, and the stories drawn in a browser.

## Next

**For the architect who closes the unit:**

1. `reviewer-9`: a repair of the mechanism, or two more cases in the first limit.
2. `reviewer-10`: which of the four cases become limits, and what focus does when a menu in the sheet closes at a change.
3. `reviewer-11`: the check in the way out, in the decision and on the page.
4. `reviewer-12`: what the decision says of a slotted dialog.

**For the implementer:** `reviewer-13`, and what the architect's answers change. The merge also needs #1165, and `verify` on the final head.
