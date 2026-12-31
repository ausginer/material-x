# A press anywhere on a select's field: second recheck

**Files read at `67ae62595`,** the head of `material-x/select-press-1` (#1035), in slot k. The diff is `ee0cb2554..67ae62595`: the repair of `reviewer-3` and `reviewer-4` of the [first recheck](recheck-claude.md), and the merge of `main` with #996. Written by the reviewer on 2026-12-23, on the coordinator's task.

**Contract:** [#1020](https://github.com/ausginer/material-x/issues/1020) r2, with property 11 of [`repo:RD-72`](https://github.com/ausginer/material-x/blob/5da789249cecb9275072d5d450b9d7cc5fbddeb7/.plan/decisions/RD-72.md), which isn't on `main` yet.

**Verdict: not accepted yet, and close.** Both findings are repaired in the three engines, the merge is right, every witness of r2 passes, and `verify` passed. What is left is the limit that the implementer named. It is real, it is wider than he says, and it breaks a sentence of property 11 (`reviewer-5`). Either of these closes it:

- **The repair of `reviewer-5`,** with a recheck of that point alone.
- **The architect's ruling that property 11 allows the case.** Then `67ae62595` is accepted as it is, and I need no other reading.

| Finding | Tier | State |
| --- | --- | --- |
| `reviewer-3`: after a press on a disabled select, its label opens the list | A | repaired |
| `reviewer-4`: three conditions of the new state have no row | C | repaired |
| `reviewer-5`: a press dragged from a label's text into the field can open the list | A, from this unit | open, the architect or the implementer |

## A press dragged from a label's text into the field can open the list: `reviewer-5`, tier A

- **Current behavior.** A select is inside a `<label>`. The user presses the field, and the list is closed again. Later the user presses the label's text, drags into the field and releases there, and the list opens. It needs a page or an input that keeps the first press from moving the focus as usual:

  | What the page or the user does | Chromium | Firefox | WebKit |
  | --- | --- | --- | --- |
  | The page cancels `mousedown` on the label's text | opens | opens | opens |
  | The page cancels `mousedown` on the field | opens if the label's text can't be selected | closed | opens |
  | A touch on the field that scrolls the page, then a mouse | opens if the label's text can't be selected | not read | not read |

- **Wider than the implementer's limit.** He names a canceled `mousedown` on the field and a press that ended outside. But a finished press on the field is enough, and a page can cancel `mousedown` on the label instead. Pages do that so that a double press doesn't select the label's text.
- **Without any of the three,** the list stays closed in each engine.
- **Cause.** The listener remembers that a press began on the field until the focus leaves the select or its disabled state changes. In these cases neither happens. The next press begins on the label, so the select gets only its `pointerup`, and the two halves count as one press.
- **Contract.** Property 11: _"A label's activation opens nothing"_, for a label around the select too, and _"A press is on the field when both of its ends are"_. This press began on the label.
- **`main` doesn't do it.** With its select, the list stays closed in all of these cases, which I read in Chromium.
- **How much it matters.** Little: the drag is unusual, the list that opens is the one of the field under the pointer, and a press or `Escape` closes it. The tier says that a user can see it, not that it is common.
- **Evidence.** Sections 4 and 5 of the [readings](checks/recheck-2-readings.txt).
- **Required property.** A press that began outside the select never opens the list, whatever press came before it. Or property 11 names the case as a limit.

## The repairs

- **`reviewer-3`: a finished press is forgotten in a timer.** After each press without a `click` that I read, a press on the label and a script's `click()` on it open nothing: a disabled select or `fieldset`, a `click` that the page stops, a replaced icon, and a select that is moved during the press.
- **The timer doesn't come too early.** In 40 presses on two parts, no timer ran before the `click`, in the three engines. The same holds when the page works for 120 ms at `pointerup` or at `mouseup`.
- **`reviewer-4`: the two ends have their rows,** and each fails without its condition. The conditions on touch and on the button can go: the rows for a touch that slides off and for the right button pass without them, and fail without the timer.
- **Each condition of the listener has a row that fails without it.** Three do so in some engines only, and the engines explain it. Firefox alone sends a second `click` from a label around the select, so the reset at the `click` fails only there. Firefox sends no `click` for a drag from the label into the field, so the resets at `focusout` and at the disabled change fail only in Chromium and WebKit.

## The merge

**It is right.** The conflict was in `useListbox.ts` alone, where #996's squashed commit adds the file that this branch had changed. The resolution keeps this branch's text. Against `main`, the package's source differs only by the unit's own changes, in `useListbox.ts` and the select's style sheet.

## The size

`select/select` is 9946 on `main` and 9989 here, so the unit now costs 43 bytes, and `complete` is 56682 on both. The implementer's figures agree.

## What ran

- **`verify` on `67ae62595`,** run [51356733570](https://github.com/ausginer/material-x/actions/runs/51356733570), a full run: passed. I read the affected files' pass in Firefox and WebKit from it, and the visual rows and the typecheck.
- **Chromium, unmutated:** the same 22 files as before, 1670 rows passed and 14 skipped.
- **Firefox and WebKit, unmutated,** as a control for the mutations: `select.browser.test.ts`, 246 rows passed in each.
- **Mutations repeated in the three engines:** all ten of the readings' section 1.
- **Mutations read from the implementer's record:** none. The pull request describes his, and mine agree with it.
- **Probes:** the first recheck's two again, and one for the [drag from the label and the timer](probes/begun.browser.test.ts.txt).
- **Baselines:** no proposal, and no drawing changes.
- **Not read:** Safari itself, a phone, a touch with its ends on two parts in Firefox and WebKit, and a pen in those two.
