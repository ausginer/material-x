# A press anywhere on a select's field: feature proof

**Files read at `6a9c36994`,** the head of `material-x/select-press-1`, in slot k. The unit's diff is `235c847b7..6a9c36994`: the select's style sheet, a comment in `useListbox.ts`, and 210 lines of rows. Written by the reviewer on 2026-12-23, on the coordinator's task.

**Contract:** [#1020](https://github.com/ausginer/material-x/issues/1020) r1, with property 11 of [`repo:RD-72`](https://github.com/ausginer/material-x/blob/6d615598c/.plan/decisions/RD-72.md), which isn't on `main` yet.

**Verdict: not accepted yet.** Property 11 holds, and its rows are sound. But the repair also makes a select open where the page has turned the pointer off, which the base doesn't do (`reviewer-1`). A recheck of that point alone is enough. `verify` has not run on this branch, so the unmutated pass in Firefox and WebKit is pending too.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: a select opens under a page's `pointer-events: none` | A, from this unit | the implementer |
| `reviewer-2`: a mouse press that crosses the edge of the text while it is held opens nothing | A, older than the unit | the architect |

## Findings

### A select opens under a page's `pointer-events: none`: `reviewer-1`, tier A

- **Current behavior.** A page sets `pointer-events: none` on an `mx-select` or on an element around it, for example while a form is being sent. A press on the field now focuses the select and opens its list, and the field draws its hover. This is so at each of the four places that I pressed, filled and outlined, in the three engines.
- **Before the unit** the same press reached nothing. I read that with the base's own style sheet in Chromium, and with the base's press put back in the three engines.
- **Cause.** `pointer-events` is inherited, and the container now declares `auto`, which replaces the inherited `none`. It is the only `pointer-events: auto` in the package's source. The architect's form in #1020 has the same declaration, so it has the same effect.
- **Why it is a problem.** The page's rule stops working for this component, with no error, and a user can change a value that the page meant to hold.
- **What isn't affected.** `inert`, `disabled` and a disabled `fieldset` still stop the press.
- **Evidence.** Sections 2 and 4 of the [readings](checks/readings.txt). No row reads this.
- **Required property.** While the select or an ancestor has `pointer-events: none`, a press on the field neither focuses the select nor opens its list, as before the unit, and a row holds it.

### A mouse press that crosses the edge of the text opens nothing: `reviewer-2`, tier A, older than the unit

- **Current behavior.** The mouse goes down on the value's text and comes up 3px further, in the room below it or beside the arrow, or the other way round. The list stays closed. A press that moves 3px inside the text or inside the arrow's room opens it.
- **Cause.** The browser fires such a `click` at the nearest common ancestor of the two places, which is the host. The listener takes that for a label's activation. The new comment in `useListbox.ts` says that a press on the field always has an inner element as its target, which isn't true here.
- **Contract.** Property 11 says that a press anywhere on the field opens the menu. It doesn't mention a press that moves.
- **Scope.** The base does the same in the three engines, so the unit doesn't cause it, and I don't hold the unit for it. A touch that moves 3px opens the list in Chromium. I didn't read that in the other two.
- **Required property.** For the architect: whether property 11 includes a press that begins and ends on the field at two different parts of it.

## Property 11

I pressed 112 points spread over a field of 240px by 56px, on 16 kinds of select: filled and outlined, left to right and right to left, and each of those plain, with a leading icon and supporting text, with an error, and disabled.

| Part | Reading |
| --- | --- |
| The arrow, the padding, the room above and below, the icon, the gap after it | **Holds.** Every point opens the list in Chromium and WebKit, against 8 to 16 of 112 on the base |
| Firefox | **Holds.** One point of 112 opens nothing, 1.5px from the top left corner, where the container is rounded |
| Disabled | **Holds.** No point opens the list, by the attribute or by a `fieldset` |
| A second press closes, a third opens | **Holds,** also when a key opened the list |
| Touch | **Holds** at 7 places, twice each, in the three engines. A pen at the arrow holds in Chromium |
| A press on a label's text, by `for` and around the select | **Holds.** It only focuses the select. Firefox sends a second `click` from a label around it, and that changes nothing |
| The supporting text | **Unchanged.** A press on its row opens the list, as on the base, and property 11 leaves it open |
| The keyboard | **Unchanged** after a press: `ArrowDown`, `Enter`, `Space` and `Escape` |

## What the repair costs

- **Nothing that is drawn changes.** 60 pairs of screenshots, base against head, are the same byte for byte in Chromium: filled and outlined; plain, with an error and disabled; at rest, hovered, focused, pressed and open; with forced colors off and on. That covers the text's place, the state layer and the focus. The select has no ripple and no text caret.
- **No visual row is owed, and none changes,** so the pull request doesn't need the `record-baselines` label. There is no baselines proposal to inspect.
- **What the page puts in the slots keeps its hit area.** A button in `lead` and a link in `support` have the same points as on the base and get their `click`. The list opens on those presses too, as on the base.

## Would the rows have caught the fault?

**The new rows would, and no older row would.** With the base's style sheet, 28 rows fail in Chromium and 27 in Firefox and WebKit, where the touch row doesn't run. All of them are new, and the other 188 pass.

- **Every witness of #1020 is there,** and each of its points fails with the base's style sheet. The rows add the gap after the icon, a touch, the button in the slot and the disabled selects.
- **Each part of the repair has a row that fails without it:** the container's pointer, the arrow's, the sections', and the test for the host in the listener.

## What ran

- **Chromium, unmutated:** 22 files that test the select or its sheets, 1634 rows passed and 14 skipped.
- **Mutations repeated in the three engines:** `base-css`, `outline-off`, `arrow-takes`, `sections-take`, `any-click` and `no-was-open`. Each fails a row in each engine. The [readings](checks/readings.txt) name them and their rows.
- **Mutations read from the implementer's record:** none, because the branch has no record.
- **The [probe](probes/press.browser.test.ts.txt)** in the three engines, with a real mouse and touch. The screenshots are Chromium's alone.
- **Lint and format** pass on the changed files.
- **Pending:** `verify`, which runs when the pull request opens. It gives the unmutated pass in Firefox and WebKit, the visual rows and the typecheck, which I didn't run.
- **Not read:** Safari itself, a phone, and the press that a screen reader sends.
