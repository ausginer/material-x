# Recheck: a press on something disabled, or in a gap, in a list item's `actions`

- **Partial.** The container was restarted before the mutations ended. _What is left_ says what the next session does.
- **Reviewed:** `6cf5f6d39fd6702d0aecb1484a3da07ffe0a3606`, on `material-x/item-press-focus-1` (#1055), after the [feature proof](feature-proof-claude.md) of `83cd254fd`. The delta is the repair `6493d2a26` and the merge `b2127d1b2` of `main` at `362169430`. Written by the reviewer on 2026-12-24, on the coordinator's task, in slot n.
- **Contract:** #989 r5, #1004 r1, [`repo:RD-234`](../../decisions/RD-234.md) as amended, and the [plan](../../item-press-focus-1/item-press-focus-plan.md), _The work after the feature proof_.
- **Verdict: not accepted.** `recheck-1` blocks: the repair takes the focus from a text field again, for a press on a button that only its group disables. `recheck-2` and `recheck-3` go to the architect.
- **`verify` passed** in full on the head, in run [51389949303](https://github.com/ausginer/material-x/actions/runs/51389949303).

## Findings

### recheck-1, tier A: a press on a button that its disabled group disables takes the focus from the text field

- **Current behavior.** In a disabled `mx-button-group` or `mx-connected-button-group`, an `mx-icon-button`, `mx-button` or `mx-switch-icon-button` is disabled and has no `disabled` attribute of its own. With such a group in `actions`, a press on the button takes the focus from a text field, and no element gets it.
- **Evidence.** The [readings](checks/recheck.txt), the same in the three engines and in both items, and with a tap in Chromium. At `83cd254fd` the text field kept the focus, so the repair `6493d2a26` brought the loss back. The same button with its own `disabled` attribute, or in a disabled `<fieldset>`, leaves the focus in the text field.
- **The cause, by the code.** The native button inside is `:disabled`, so the item looks for an element that takes focus. The host's root delegates focus, and the host matches neither `:disabled` nor `[disabled]`, so the item takes it for one.
- **What it violates.** RD-234 property 3: a press on something disabled, with no element of property 2 there, moves no focus. Property 2 counts an element whose root delegates focus only when it isn't disabled. The decision also says that the text field now keeps the focus for a disabled `mx-icon-button`.
- **Weight.** The item doesn't get the focus, so the next Enter does nothing. The person loses the caret, as on `main` in Chromium and WebKit. In Firefox `main` gives the focus to the item.
- **No row reads it.** #989 r5 has no witness for it, and all rows pass at the head.
- **Required property.** Property 3 holds for a button that its group disables.

### recheck-2, tier A: a press on a disabled link button takes the focus from the text field

- **Current behavior.** A press on a disabled `mx-link-button` or `mx-link-icon-button` in `actions`, or on a link button in a disabled group, leaves the focus on no element, in the three engines. It did so at `83cd254fd` too, and the feature proof didn't read it. The native element there is a link without `href`, which never matches `:disabled`.
- **What it violates.** Property 3 as it is written, _"a press on something disabled"_, and the JSDoc, which says the same and that the `pointerdown` is cancelled. For the item it is a place that takes no focus, as in property 4.
- **Weight.** It is no worse than `main`, and better in Firefox, where `main` gives the focus to the item.
- **Route.** The architect: whether property 3 holds here, or the decision and the JSDoc name it as property 4's.

### recheck-3, tier A, very rare: two elements of property 2's list lose the focus of a press on a disabled button inside them

- **Current behavior.** With a disabled native `<button>` inside, an `<a href disabled>` doesn't get the focus, in the three engines, nor does a `<fieldset disabled tabindex="0">` in Chromium and WebKit. The text field keeps it. With `46a493889`, and outside a list, the element gets it. In Firefox such a `<fieldset>` takes no focus outside a list either.
- **What it violates.** Property 2, whose list has a link with an `href` and an element with a `tabindex`. A `disabled` attribute does nothing on a link.
- **Weight.** Both are unusual markup, and the first is invalid. It doesn't block.
- **Route.** The architect: whether the decision names them.

## The findings of the feature proof

- **`feature-1`: repaired** for the elements that #989 r5 names. Their rows pass in the three engines in CI, and in Chromium each kind of element left out of the list fails a row of its own.
- **`feature-2`: rows added.** Their mutations are read only from the implementer's record so far.
- **`feature-3`: closed by the decision.** Property 5, the costs and the JSDoc name it.

## The merge

Nothing of #974 is lost. Its squash `461620058` has the same files as `46a493889`, on which this unit is based. In each of the three files with a conflict, this unit's diff is the same before and after the merge. Outside them the merge changes nothing against `main` but this unit's records. A merge with `main` at `458ef2d87` has no conflict.

## What else was read

With [my probe](probes/recheck.browser.test.ts.txt), in the three engines:

- **Other disabled elements of the package,** `mx-switch-button`, `mx-assist-chip`, `mx-filter-chip` in a set, `mx-fab` and `mx-multiline-text-field`: the text field keeps the focus. A disabled `mx-radio` in a `<span>` is as the checkbox of the feature proof: the press lands on the `<span>`, so it is property 4's.
- **An item that has the focus itself:** a press on an enabled button in `actions` gives the same focus events and related targets as before the unit.
- **In no case does the item get the focus** when it didn't have it before the press.

## What was run

- **Unmutated, from CI's run above:** the changed file passes with 108 rows in Chromium and Firefox, and in WebKit with 4 skipped, which are the rows of the access key. The files of `tests/list`, `tests/chip`, `tests/button`, `tests/tooltip` and `tests/text-field` pass in the three jobs.
- **Unmutated, locally:** no reading. The Chromium run reached my limit of 240 s.
- **Mutations, Chromium only:** 11 of my [26](probes/recheck-mutations.txt), numbers 00 to 09 and 12. Each fails the number of rows that the implementer's record gives.
- **No mutation was repeated in Firefox or WebKit.** The others are read from the implementer's record, except numbers 11, 21 and 25, which are mine and have no reading.

## Baselines

The unit changes nothing that draws and has no proposal, so there was nothing to inspect. The visual rows pass in the run's `chromium` job.

## What is left

- The mutations of _probes/recheck-mutations.txt_ in the three engines, on the head that repairs `recheck-1`, and the unmutated file in Chromium.
- A pen, a touch in Firefox and WebKit, a screen reader and Safari itself aren't read, as in RD-234.
