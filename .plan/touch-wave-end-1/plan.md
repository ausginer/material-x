# The press wave of a touch ends at its release — plan

For [#1392](https://github.com/ausginer/material-x/issues/1392), from `e171d4d44`, the head of [#1371](https://github.com/ausginer/material-x/pull/1371). The finding's three properties and their witnesses are the contract, and this plan restates none of them. One architect session does the whole unit.

## Does #1372 change the finding

**No.** By #1372 r2 the ripple ends the wave at the touch's `pointerleave`, and the browser also sends that event after `pointerup`. The ripple leaves that one alone, because the released touch then waits for its `click`. That wait is the defect of #1392.

## The approach

**The release ends the wave, and the ripple remembers that a touch was just released.** A short tap still shows its wave, because the fade waits for the wave's minimum time. The next `click` with a `detail` above 0 is the touch's own and starts nothing. A `click` with a `detail` of 0 is a key's or a script's and shows a wave of its own. The next `pointerdown` of a press forgets the release.

**The project has both parts.** `usePress` ends a touch's press at its release. `usePressParts` and `ListInteractiveItemCore` tell a press's `click` from a key's by `detail`.

**Why `detail` and not the pointer's id.** In Chromium and Firefox a touch's `click` has the touch's `pointerId`. In WebKit it has another id and the type `mouse`, so a comparison of ids would show two waves for a tap there. In all three, its `detail` is 1, and that of a key's or a script's `click` is 0. The [readings](checks/click-origin.txt) and their [script](probes/click-origin.mjs).

**A component's replacement `click` doesn't break this.** Some components replace a `click` that is aimed at the host with one whose `detail` is 0. A touch's `click` would have to land on the host's own box for that. In none of the 19 elements read does a touch land there and start a wave. The [readings](checks/host-hit.txt) and their [probe](probes/host-hit.browser.test.ts.txt).

**The ripple's two `pointerleave` listeners may become one.** A released touch is no longer the press in progress, so its `pointerleave` ends nothing without a check of the state.

## A touch whose element is disabled during the delay

#1372's implementer named this case, and it is right as it is. A disabled element doesn't draw its ripple, so a user sees no wave at `b45776b88` and none now. Nothing is left when the element is enabled again, on either source. #1372's contract needs no change for it. The [readings](checks/disabled-touch.txt) and their [probe](probes/disabled-touch.browser.test.ts.txt).

## Rows

Beside the finding's witnesses:

- The row in `ripple.browser.test.ts` that dispatches a tap gives its `click` a `detail` of 1, as a real one has.
- One dispatched tap counts the waves in every engine, because only Chromium's driver has a touch in the tests. Its `click` has the id and the type that WebKit gives it.

## Not read

- Safari on a device.
- An assistive tool that sends a `click` with a `detail` above 0 and no `pointerdown`.
