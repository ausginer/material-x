# The press wave of a touch ends at its release — implementation report

By one architect session, on the coordinator's task for [#1392](https://github.com/ausginer/material-x/issues/1392), now r3, by the [plan](plan.md). From `e171d4d44`, the head of [#1371](https://github.com/ausginer/material-x/pull/1371), whose branch is the base until it merges.

**Status: implemented.** A feature proof follows.

## What changed

Only `ripple.ts` and `ripple.browser.test.ts`, in material-x.

- **The release ends the wave of a touch.** The fade waits for the wave's minimum time, as before, so a short tap shows its wave.
- **The ripple then has a state of its own, `TOUCH_RELEASED`.** In it, the first `click` with a `detail` above 0 is the touch's and starts nothing. A `click` with a `detail` of 0 shows its own wave. The next press sets another state.
- **One `pointerleave` listener is left of two.** It ends the press of the pointer that left. A released touch is no longer that press, so the listener needs no check for it.
- **One effect on a mouse:** a button that is disabled while a mouse presses it, or a page that changes to forced colors then, ends the press when the mouse leaves. The ripple isn't drawn in either state. This is read from the source, and no row covers it.

## What the work corrected

- **The `pointerId` of a `click` isn't the touch's in WebKit.** So `detail` tells them apart (r1).
- **`mx-fab` is the one element of the eight read for which the accepted case of property 3 is real:** after a finger slides off it, the first tap on its `<label>` shows no wave (r3). The [readings](checks/label-tap.txt) and their [probe](probes/label-tap.browser.test.ts.txt). They were made on 2027-01-01. The issue says 2027-01-02.
- **Two of the new rows first passed on the old source.** They set `touch-action: none` on the host of `mx-button`, which is `display: contents` and ignores it, so the browser panned and its `pointercancel` ended the wave. The button is now in a box that has it, also for #1372's rows, which use the same function. The rows on a slid-off finger now also read that the wave is held before the release.

## Rows

| Property | Rows in `ripple.browser.test.ts` |
| --- | --- |
| 1 | A finger slides off and is lifted. A finger is lifted after a second one tapped |
| 2 | A dispatched touch with WebKit's `click`, released during the delay and after it: one wave, which ends. #1372's row on a tap is unchanged |
| 3 | Enter after a finger slid off. A script's `click()` after a touch that gave none. A tap on the `<label>` of a checkbox that a finger slid off |
| 3, the accepted case | A second `click` with a `detail` shows its wave |
| The merged listener | A mouse that moves off the button while it presses |

The rows with a real touch run in Chromium alone, because only its driver has one. The dispatched ones run in the three engines.

## Witnesses

[`mutations.mjs`](probes/mutations.mjs) takes each mechanism out alone, in Chromium. The [record](checks/mutations.txt) has every failing row by title, at `e30c0587f`.

| Source | Rows that fail |
| --- | --- |
| as it is | none |
| `e171d4d44`, before the repair | both of property 1, and the three of property 3 |
| the touch's own `click` starts a wave | #1372's tap and its two on the capture, both of property 2, the accepted case |
| a key's or a script's `click` counts as the touch's | the three of property 3 |
| the pointer's type tells the touch's `click` | both of property 2, the accepted case |
| every later `click` with a `detail` counts as the touch's | the accepted case |
| a tap shorter than the delay starts no wave | #1372's tap, property 2's during the delay, property 3's on a script, the accepted case |
| the press ends at no `pointerleave` | the mouse, #1366's two and #1372's four on a touch that is taken |
| another pointer's leave ends the press too | #1372's second finger, its tap and its two on the capture |

## What ran

At `e30c0587f`, one engine after another.

| Rows | Engine | Result |
| --- | --- | --- |
| `tests/core`, the folders of every element with the ripple, `menu`, `toolbar`, `reduced-motion`, `press-target`, `custom-states-collected`, `private-properties` | Chromium | 7914 pass, 17 skipped, 1 fails |
| The tests of the ripple and of the press, 25 files | Firefox | 1773 pass, 57 skipped |
| The same | WebKit | 1768 pass, 62 skipped |

- **The failure isn't this unit's.** It is _"should let a page’s --md-fab-level on the FAB win"_ in `navigation-rail.spec.browser.test.ts`, which reads a shadow one frame after a change and presses nothing. Alone, it failed in 1 of 3 runs at `e30c0587f`, and in 1 of 10 with the `ripple.ts` of `e171d4d44`. #1371's report has the same failure of its sibling on `mx-link-fab`. I didn't look for its cause.
- **Checks:** format, lint and material-x's typecheck pass. The scan for legacy patterns finds nothing, and no exported JSDoc changed.

## Not read

- Safari on a device, and a real touch that moves in Firefox and WebKit.
- An assistive tool that sends a `click` with a `detail` above 0 and no `pointerdown`.
- The sizes and the visual rows, which run in CI.
