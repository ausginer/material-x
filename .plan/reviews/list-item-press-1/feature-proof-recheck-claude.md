# Recheck: a list item with actions follows the page's `pointer-events`

- **Reviewed:** `f749967f7cba9e158d651d16e708e35f465cabca`, on `material-x/list-item-press-1` (#940). The delta is `8f31be12b..f749967f7`, after the [feature proof](feature-proof-claude.md) of `c0c9118be`.
- **Contract:** #935 r2, [`repo:RD-220`](../../decisions/RD-220.md) as amended at `c27d23596`, and the [plan](../../list-item-press-1/list-item-press-plan.md), _The repair after the feature proof_.
- **Verdict: accepted at `f749967f7`, on the condition that `verify` passes on it.** #935 r2 is met: each of its witnesses passes in Chromium, Firefox and WebKit, except the access key in WebKit, which it doesn't ask for. **No new finding.**
- **`verify`:** the full run [51021081407](https://github.com/ausginer/material-x/actions/runs/51021081407) on the reviewed head was still running in its three engine jobs when this was written. `static`, `docs` and `measurements` had passed.

## The four findings

Read with the feature proof's probe, run again in the three engines ([readings](checks/recheck/item-press.txt)).

- **`feature-1`, the ripple: repaired.** After a press from the label to an action, the gap or the trailing space, no animation is left 1.5 s after the release with the pointer still there, for both items in each engine. The wave that WebKit kept at the base, from a link item's label to an action, ends too.
- **`feature-2`, the access key: repaired.** With and without `actions`, the key fires one trusted `click` whose target is the item, in Chromium and Firefox. A press on a page's own padding on an item without `actions` fires the item's `click` and focuses it, as at the base, in the three engines.
- **`feature-3`, the ancestor: repaired.** A press on the space opens the `<details>`, and the `<summary>` hears one `click`, in the three engines.
- **`feature-4`, the early capture listener: a stated limit.** It still hears the `click`, as RD-220's property 2 and costs now say. The JSDoc of `useInteractiveListItemBehavior` states it.

## Properties 2 and 4

- **Property 2** holds for a press on each part of the space, for one that crosses parts, and for one from an action to another. A press that starts on an action draws no wave.
- **Property 4** holds for `click()`, for a dispatched `click` with a press's `detail`, and for the access key. Enter on the native element still activates it.
- **In `mx-sortable-list`,** which captures the pointer while it drags, a plain press on the label is still the item's `click`, a drag that lifts fires none, and no wave stays after either, in the three engines.

## The deviations

- **The items' modules pass the `actions` slot.** It follows [`repo:RD-129`](../../decisions/RD-129.md), and changes nothing else in them.
- **`mx-input-chip` has a press area too.** The implementer is right, and the plan's sentence that the list items are the only callers is false. The chip isn't harmed: a press from its primary button to its remove button, the reverse, and one released outside give the same events and leave no wave, and in Chromium the readings are the same as at the base. The plan's text is the architect's.
- **The sizes** differ from the architect's form by the slot that is passed. RD-220 gives its sizes as those of the form that was read, so it stays true. I didn't measure them again.
- **The spec row that failed once,** the state layer in a pointer drag: `sortable-list.spec` passed here in the one run made. The ripple's new code runs only at a release, and the row reads before one, so nothing points to the unit. `verify` reads the row again.

## Mutations

**Repeated in the three engines** ([readings](checks/recheck/mutations.txt)), each failing a row in each engine except as said:

- **The four that the plan adds:** no end of the wave at the release (4 rows), no test of `detail` (2), the browser's click not cancelled (4), the space without the test for `actions` (2).
- **Those of properties 2 and 4:** a script's click treated as a user's (2), the click not stopped (9), no click for the parent (8), the space without the slot's box (4).

Two differ between engines, and #935 r2 says why for each. Without the wave's end, only the button item's 2 rows fail in Firefox, because the link's own drag ends the wave there. Without the test of `detail`, no row fails in WebKit, because the test's keys reach no access key there.

**Read from the implementer's record:** `stopPropagation` in place of `stopImmediatePropagation`, the click listener outside the capture phase, a click without the values, the sheet's rules back, no cancelled `mousedown`, and the runs at the base and at `c0c9118be`. The last three mutations were repeated in the three engines at `c0c9118be`.

## Scope

- **Run in Chromium, unmutated:** the behavior, spec and Node rows of `tests/list`, `tests/chip` and `tests/core/animations`, 1598 passed.
- **In Firefox and WebKit, unmutated:** the rows on an item with actions, 54 and 50 passed. The rest of the affected files there waits for `verify`.
- **Properties 1 and 3 and the sortable list's drag** stand from the feature proof, and their rows pass in the three engines.
- **Baselines:** no proposal exists at the reviewed head, and none is expected. Nothing was inspected. The visual rows are `verify`'s.
- **Not covered:** touch input, Safari and assistive technology. I tried a finger's press in Chromium, and the test page closed before a reading, at the base too.
