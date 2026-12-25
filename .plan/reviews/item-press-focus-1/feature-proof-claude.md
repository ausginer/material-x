# Feature proof: a press on an element in a list item's `actions`, and the focus

- **Reviewed:** `83cd254fd4725cf8acfef5d59c327234a95c0a47`, on `material-x/item-press-focus-1`, against `46a493889`, the head of #974. Written by the reviewer on 2026-12-23, on the coordinator's task, in slot n.
- **Contract:** #989 r4, #1004 r1, [`repo:RD-234`](../../decisions/RD-234.md), the [plan](../../item-press-focus-1/item-press-focus-plan.md) and the [implementer's report](../../item-press-focus-1/implementation.md).
- **Verdict: not accepted yet.** Every witness of #989 r4 and #1004 r1 passes in the three engines, and the item no longer takes the focus in any case of property 1 that I read. But inside some disabled elements, a control that got the focus of a press before this unit no longer gets it (`feature-1`, tier A), which property 2 excludes. The code follows the plan there, so the architect rules on it first. `feature-2` and `feature-3` don't block.
- **`verify`:** pending. The branch has no pull request yet. It has to pass on the head after `main` is merged in.

## Findings

### feature-1, tier A: a control inside a disabled form-associated element, or a `<select>`, no longer gets the focus of a press on it

- **Current behavior.** The item cancels the `pointerdown` when any element between the target and the `actions` slot matches `:disabled`, except a `<fieldset>`. Other elements that match can also hold something that takes focus. A press on that now moves no focus:
  - an `mx-icon-button` or a native `<button>` in `trail` of a disabled `mx-text-field`, and a link in its `support`;
  - a link in a page's own disabled form-associated element, or a text field in its open shadow root, also when a `<fieldset>` around it is what disables it;
  - a `<select>` drawn as a list (`size="3"`), for a press on a disabled `<option>` or on one in a disabled `<optgroup>`. The `<select>` isn't disabled.
- **Evidence.** The [readings](checks/readings.txt), the same in the three engines and in both items. With `46a493889`, and outside a list, the control gets the focus. At the head, the text field outside the list keeps it.
- **What it violates.** RD-234 property 2: what takes the focus at the point of the press still gets it, as without the decision. Its example, a link in a disabled `<fieldset>`, is the same case. The JSDoc also says that what takes the focus gets it.
- **Why it is a problem.** A person who clicks such a text field and types writes into the field that had the focus before. After a click on such a link or button, Enter goes to the earlier element.
- **Weight.** It is rare: it needs a disabled element with an enabled control in it, inside a list item. For a press on a control in a disabled `mx-text-field` the browsers fire no `click`, in a list or outside one, so only the focus is lost there.
- **Required property.** Property 2 holds for these elements, or the decision names them as an exception.
- **One case where properties 2 and 3 disagree.** A disabled native `<button>` in a `<span tabindex="0">`, as pages do for a tooltip: the `<span>` got the focus, in the item and outside, and now nothing does. Property 3 asks for that, and property 2 for the opposite.
- **Route.** The architect. The plan names the `<fieldset>` as the only exception, and the implementer did that.

### feature-2, tier C: no row fails when a press on the item itself no longer focuses it

- **Current behavior.** It is right: a press on the item's label focuses its native element, as before. But when the native element is made `inert` for every press, and not only for one in `actions`, that press gives the focus to nothing, and all 454 rows of `tests/list` pass in Chromium. The 92 rows of the changed file pass in the three engines.
- **Two more changes that no row fails.** Both make the item look for a disabled element outside the `actions` slot too: the whole path is searched, or `Math.max` is left out. A press on the label of a disabled button item then leaves the focus in the text field, where it should take it away. An item inside a page's disabled form-associated element no longer takes focus from a press on its label.
- **What it violates.** Property 5 says that the native element takes focus as before from a press on it. #989 says that the present rows and the readings cover the parts of property 5 that have no witness. No row covers this one.
- **Required property.** A row fails when a press on an item's own label, in an item with an element in `actions`, doesn't focus the item.
- **Weight.** #989 r4 asks for no such witness, so the implementer missed nothing.

### feature-3, tier A, rare: `item.focus()` in a `mousedown` listener on an action does nothing

- **Current behavior.** A listener on a button in `actions` cancels the `mousedown` and calls `item.focus()`. The item got the focus before. Now the call does nothing, because the native element is `inert` at that time. In a `click` listener the call works as before.
- **Evidence.** The line _"mousedown listener calls item.focus() and cancels"_ of the readings, the same in the three engines.
- **What it violates.** Property 5 says that nothing else changes, and promises `focus()` only after the press. The costs name the `inert` moment, but not this effect.
- **Route.** The architect: whether the costs name it, or the property has to hold here too.

## The properties of RD-234

- **1, no focus for the item: holds** in every case that I read, for the package's checkbox, switch, slider, button, chip, split button, text field and select, enabled and disabled, for a right press, and in an `mx-tooltip`.
- **2: holds for enabled controls,** and not in the cases of `feature-1`.
- **3, a disabled control: holds** for each of those components, also under a disabled `<fieldset>` and in the gap of a disabled split button. One case for the architect's text: a disabled `mx-checkbox` inside a `<span>` in `actions`. The text field loses its focus, because the press lands on the `<span>` and not on the checkbox, so it is property 4's. With the checkbox as a direct child of the item, the text field keeps the focus.
- **4: holds** for a text and for the gap of an enabled split button.
- **5: holds** except for `feature-3`. A selection that a drag starts on a text in `actions` is the same, also when it ends on the item's label or below the list. A button that cancels its own `mousedown` leaves the focus on the item. Items of an open `mx-menu` in `actions` do what they did. The order of Tab, a dialog and the drag of a sortable item are read from the architect's readings, whose form is this code, and from the present rows in Chromium.
- **6:** the JSDoc names the case. The reading is the architect's.

**#1004 r1 is met.** The row holds, and fails for both items in the three engines when the item gives away a component's click whatever its target is.

## What was run

- **Unmutated, the changed file, `list-item-actions.browser.test.ts`:** 92 passed in Chromium, 92 in Firefox, and 88 in WebKit, which skips the four older rows of the access key. All 17 new rows run in each engine.
- **Unmutated, Chromium:** the behavior and spec rows of `tests/list`, `tests/chip`, `tests/button` and `tests/tooltip`: 3304 passed, 2 skipped. Firefox and WebKit wait for `verify`.
- **Mutations repeated in the three engines,** each alone, with the same failed rows in each engine:
  - the plan's eight: a disabled control's `pointerdown` not cancelled (5 rows); every `pointerdown` in `actions` cancelled (17); the `<fieldset>` not left out (1); the native element not made `inert` (3); left `inert` (4); `mousedown` not in the capture phase (1); `pointerdown` not in the capture phase (1); a component's click given away whatever its target (2);
  - mine: the space's `mousedown` not cancelled (4); and the three of `feature-2` (none).
- **Read from the implementer's record,** in Chromium: that eight of the new rows fail with the source before the repair, and the sizes. No mutation is read from the record alone.
- **My probes:** [elements in a `<span>`](probes/focus.browser.test.ts.txt), [the package's components](probes/focus-components.browser.test.ts.txt) and [the item's label](probes/focus-label.browser.test.ts.txt), in the three engines, with the source before and after.

## Baselines

The unit changes nothing that draws, and has no pull request and so no proposal. There was nothing to inspect. The visual rows weren't run, and `verify` runs them.

## Not covered

A touch and a pen, a screen reader, and Safari itself. The merge with `main`, where #974 is `461620058`.
