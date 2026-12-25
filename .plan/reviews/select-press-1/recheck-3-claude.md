# A press anywhere on a select's field: third recheck

**Files read at `f7033d263`,** the head of `material-x/select-press-1` (#1035), in slot k. The diff is `9e5b6637d..f7033d263`, the repair of `reviewer-5` of the [second recheck](recheck-2-claude.md). Written by the reviewer on 2026-12-23, on the coordinator's task, which was that point alone.

**Contract:** [#1020](https://github.com/ausginer/material-x/issues/1020) r3, with property 11 of [`repo:RD-72`](https://github.com/ausginer/material-x/blob/3d163f6a96f3e72ca4416a32c0181d64b70fc4a2/.plan/decisions/RD-72.md) and its fourth amendment, which isn't on `main` yet.

**Verdict: accepted at `f7033d263`.** `reviewer-5` is repaired in Chromium, Firefox and WebKit, `verify` passed on this head, and no finding of this unit is open. The listener on the document rests on an exception that the architect wrote into `RD-72`, and the owner is asked about it. If he refuses it, this verdict no longer holds.

## `reviewer-5` is repaired

- **A press that goes down on the label's text and comes up on the field leaves the list closed,** in every case of the second recheck's probe. That includes the three that opened it: a `mousedown` canceled on the label's text, one canceled on the field, and, in Chromium, a touch that scrolls.
- **It also stays closed** after a press on two parts, a press of the right button, a press on the label itself or elsewhere on the page, after the select was disabled and enabled, and after it left the document and came back. It does so for a select and its label in a shadow root too.
- **The two resets that are gone have no work left.** The rows that covered them pass without them, and fail in Chromium and WebKit without the new listener. Firefox sends no `click` for those two rows, and the two new rows fail there.
- **Nothing else that I read before has changed:** a press on two parts, a press without a `click`, the gap above the supporting text, a touch and a pen.
- **The new witness of r3 has its two rows,** and both fail in each engine without the listener.

## The listener stays inside the exception

I read the code against each bound of property 11's exception:

| Bound | Reading |
| --- | --- |
| A `pointerdown` that reaches the select adds one capture listener for the next one in the host's document | **Holds.** The next press runs the old listener before the select adds another. Over 30 presses, two selects had at most one on the document together |
| That event removes it | **Holds.** It is added with `once`, and a press elsewhere left none |
| It only forgets where the earlier press began, and reads nothing of the event or the page's elements | **Holds.** Its one statement is `hasBegun = false`, and it takes no parameter |
| The select listens to nothing else outside its host for a press | **Holds.** It is the only listener outside the host and its shadow tree in the select's own source |

**One limit follows from this form, and I don't hold the unit for it.** A page that stops a `pointerdown` at the window, in the capture phase, keeps it from the document. A press dragged from the label into the field then opens the list, in the three engines. The page has to take the event from the whole document for that. A page that stops it at the label or at the document doesn't cause it.

## The size

`select/select` is 9988, against 9989 at `67ae62595` and 9946 on the `main` that is merged here. `complete` is 56729, against 56682 on both.

## What ran

- **`verify` on `f7033d263`,** run [51376005388](https://github.com/ausginer/material-x/actions/runs/51376005388), a full run: passed. I read the affected files' pass in Firefox and WebKit from it, and the visual rows and the typecheck.
- **Chromium, unmutated:** the same 22 files as before, 1672 rows passed and 14 skipped.
- **Firefox and WebKit, unmutated,** as a control for the mutations: `select.browser.test.ts`, 248 rows passed in each.
- **Mutations repeated in the three engines:** the five in section 1 of the [readings](checks/recheck-3-readings.txt). Each fails a row in each engine.
- **Mutations read from the implementer's record:** none.
- **Probes:** the three of the earlier rechecks again, and one for the [listener on the document](probes/document.browser.test.ts.txt).
- **Baselines:** no proposal, and no drawing changes.
- **Not read:** Safari itself, a phone, a touch with its ends on two parts in Firefox and WebKit, and a pen in those two.
