# The elevation of the FAB menu's button after a held press, and the rows that stop its motion

The implementer's report for #1305 r0 and #1306 r0, from `17d0a7bf4`, on `material-x/fab-menu-held-press-1`. The runs are in [checks/witnesses.txt](checks/witnesses.txt), by its part numbers.

## Outcome

- **#1305: `useOpenPart` also reads the FAB's style before it shows the layer.** The read starts the motion from the pressed elevation while the FAB still has an earlier style in WebKit. The read after the popovers stays, because the opening's size and shape need it. An opening during closing gets no first read: the layer is then still shown, and the elevation already moves there in WebKit.
- **#1306: the eight rows stop each motion in the event that starts it,** `pointerdown`, `click` or `pointerleave`, and no longer at `transitionrun`. In Chromium and WebKit, `:hover` and `:active` are already right in those events, so `getAnimations()` starts the motion there and the row stops it at 0. No frame is needed. The `click` listener is on the host, after the FAB menu's own, and the rows add none for `pointerup`: a style read there would start the elevation's motion itself and hide #1305.

## Witnesses

| Property | Run | Without the repair | With it |
| --- | --- | --- | --- |
| #1305, 1 (part 1) | the new row, 20 times, WebKit | 20 fail | 20 pass |
| #1305, 1 (part 1) | the same, Chromium | not run | 20 pass |
| #1305, 2 (part 2) | the rows on opening, the last input delayed by 0 to 800 ms, WebKit | 8 of 20 fail | 20 pass |
| #1305, 3 (part 6) | the file's rows of the scrolling, WebKit and Chromium | not run | pass |
| #1306, 1 (part 4) | no frame for 1.5 s from 0 to 130 ms before the last input, WebKit | 3 of 64 fail | 64 pass |
| #1306, 1 (part 4) | each `transitionrun` 1.5 s late, WebKit | 8 of 8 fail | 8 pass |
| #1306, 2 (part 5) | the button's size as `padding` and its corners as `border-radius`, WebKit | – | 8 of 8 fail, as they must |
| All (part 6) | the whole file, WebKit and Chromium | – | 215 pass in each |

- **The new row counts no frames.** In the `click` it takes the elevation's transition and reads the elevation at its start and at its end: 6 and 8.
- **For #1306, "without the repair" is the old rows on the repaired component,** as the issue asks.
- **The late event needs two changes of the test.** The events of the icons reach the button too, and any one of them stops the motion, so all are late. The wait starts after them, as it does when the frame is late.
- **In Chromium the mutation of part 5 fails no row,** because the fault is WebKit's.
- **The frames were withheld** by the [script](../fab-menu-late-frames-1/probes/withhold-frames.mjs.txt) of #1280, with vitest started in `packages/material-x`.

## Found, and not this unit's

**In WebKit, an opening during closing shows the items scrolled to their start,** and not to their end as `repo:RD-196` property 5 says. The position is right just after the click and 0 when the motion has ended. During closing it is already 0, also when the items were at their end. It is the same without this unit's change, and doesn't happen in Chromium or Firefox (part 7, [probe](probes/reopen-during-closing.browser.test.ts.txt)). No row reads it. It is proposed for an issue.

## Not run

- Firefox: the new row, the eight rows and the whole file. The review runs them.
- Chromium with frames withheld.
- Touch, a pen and the keyboard, and Safari itself.
