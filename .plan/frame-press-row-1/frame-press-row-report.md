# A press on a frame in the side sheet's rows that gives its field no focus

By the architect, 2027-01-02, at `4bf91a4c5`. It is the evidence of the finding that this pull request names, which holds the required properties. The [readings](checks/readings.txt) have every number below.

## The failure

`openWithFrame`, in `packages/material-x/tests/side-sheet/side-sheet-change.browser.test.ts`, presses the middle of a frame that its field fills, waits for one animation frame and expects two things: the frame is the active element, and the field matches `:focus`. In WebKit, in the merge queue, the first held and the second didn't. The sheet was open, and its change, which the row is about, had not begun.

## What it isn't

- **The row doesn't read too early.** Playwright's `down()` resolves after the page has handled the press: with a handler that blocks for 700 ms, it took 719 ms. In each logged press, the window's `blur`, the frame's `focus` and the field's `focusin` came before the command returned. In WebKit's source, one call, `FocusController::setFocusedElement`, makes the frame the focused one and then focuses the field, so no test code runs between the two.
- **Nothing shows that the sheet takes part.** It moves focus in the call that opens it and in the call that changes it, and has no listener and no timer for focus between them.

## What it can be

The source and the probe leave two states that have the values of the failure, and the row's message can't tell them apart:

- **The press reached the frame and focused nothing in it.** The probe gets these values from a press that misses the field, from a field that is hidden at the press, and from a frame that has focus with no press.
- **The field had the focus, and WebKit didn't take its page for focused and active.** `:focus` asks for both. A second page that is clicked, opened, brought to the front or kept busy didn't cause it.

**The cause isn't established.** No press failed in 7,090 presses of the probes and 504 runs of the rows, on a busy machine.

**It isn't the fault of `drag:DRF-54`.** There, WebKit sent a key to the runner's page, because its UI process learns late which frame has focus. Here the page's own state is read, and no key has been pressed.

## Other rows that press into a frame

Only the four rows that call `openWithFrame` need the focus that a press gives in a frame. The rows of `ripple.browser.test.ts` and `sortable-list.browser.test.ts`, and those of `coordinates.browser.test.ts` and `refusals.browser.test.ts` in `@ydinjs/drag`, press into a frame and read no focus. The other rows with a frame focus it by a call, by Tab or by an opening.

## The probes

Each runs from a checkout's root, with `.txt` removed. `press-in-sheet` goes into `packages/material-x/tests/side-sheet/`, and `VITE_PROBE_COUNT`, `VITE_PROBE_SPIN` and `VITE_PROBE_EARLY` set its cases. The other three run with `node` and the checkout's path as the first argument.
