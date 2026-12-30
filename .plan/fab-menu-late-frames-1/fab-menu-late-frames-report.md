# The FAB menu's rows when the browser draws no frame for a while

The implementer's report for #1280, from `2f02638e9`, on `material-x/fab-menu-late-frames-1`. The runs are of r2, and the fifth wait is corrected for r4. The architect's readings of the fault are in [checks/late-frames.txt](checks/late-frames.txt).

## Outcome

- **The waits of the eleven rows have a limit of 10 s,** as `whenWaveEnds` has. They are in `packages/material-x/tests/fab-menu/fab-menu.browser.test.ts` and share one function, `waitForState`. No file of `src/` changes.
- **A fifth wait keeps the default limit of 1 s,** as #1280 r4's property 3 says. It is in the eight rows _should have no step in the size and shape of a … button when …_, and waits until the FAB menu is open or closed and the button's elevation moves. With the pause and the limit of 1 s, three of its rows failed, in two of eleven runs. A longer limit doesn't repair them: in each of the two causes that [_Limits_](#limits) names, the state that they wait for, the FAB menu open and the elevation moving, never comes. `d58ed8344` gave this wait 10 s, and that is taken back.

## Witnesses

The runs are in [checks/witnesses.txt](checks/witnesses.txt).

| Run | Chromium | WebKit | Firefox |
| --- | --- | --- | --- |
| Property 1: the eleven rows with no frame for 1.5 s from the start of each wait | not run | 11 pass | not run |
| The same, before the repair | not run | each fails in at least one run | not run |
| Property 2: the eleven rows with [the mutation](probes/layer-never-hidden.patch.txt) | 11 fail | 11 fail | 11 fail |
| The whole file, without a pause or a mutation | 214 pass | 214 pass | 214 pass |

- **Before the repair, nine of the eleven failed in one run** and two passed: _showModal() in an item's click under reduced motion_ and _should end when it closes before a frame has drawn it_. Both failed in each of two more runs. The pause starts a little after the wait does, so a closing can probably end before it.
- **Property 1's pause** is made by the architect's [script](probes/withhold-frames.mjs.txt) with [this change of the rows](probes/withhold-in-repaired-rows.patch.txt). The change applies at `d58ed8344`, as does the one with the pause [before the last input](probes/withhold-before-the-last-input.patch.txt), and not after the fifth wait got its old limit back. The script stops WebKit's UI process only.

## Limits

- **The fifth wait's rows can still fail in WebKit, and this unit doesn't repair them.** The feature proof [found two causes](../reviews/fab-menu-late-frames-1/feature-proof-claude.md), both on opening, and each has its issue:
  - **#1305, a defect of the FAB menu:** when the release comes after the press's own motion has ended, WebKit starts no motion of the elevation, so there is none to wait for. The architect's readings are in [checks/held-press.txt](checks/held-press.txt).
  - **#1306, a defect of the rows:** they stop the motion at its `transitionrun`. When that event comes late, the motion has come and already ended before the wait begins, and nothing is left to stop.

  That the three failures above had these causes is concluded from their readings. The button's events weren't read in them.

- **The 27 runs with the pause and the limit of 10 s are no evidence for that limit,** although none of them failed. They are parts 5 and 6 of [checks/witnesses.txt](checks/witnesses.txt): 15 with the pause at the wait, and 12 with the pause [before the last input](probes/withhold-before-the-last-input.patch.txt). In the 21 of them that measured the wait, none took more than 27 ms, so the limit of 1 s would have passed there too. The other six didn't measure it. In the feature proof, rows failed at the limit of 10 s as well, 18 times.

- **Some runs in [checks/witnesses.txt](checks/witnesses.txt) are of code with 10 s for the fifth wait.** The file calls it the committed code, and it is that of `d58ed8344`. The code without that limit is the file's "V1". The table's runs of the whole file are of `d58ed8344` too. With the default limit back, the whole file passed in Chromium, 214 of 214, and wasn't run in WebKit and Firefox.
- **Property 2 doesn't apply to the fifth wait's rows.** Their wait ends while the motion runs, and they don't read whether the layer is hidden.
- **One early run failed and isn't explained.** It had the eleven rows repaired and the fifth wait not, and its output was cut before it named the row. The later runs of that code failed only in the fifth wait's rows.
- **Not changed:** _should move the elevation when the pointer leaves the open button_ has a limit of 1 s of its own, by `setTimeout`. It passed in three runs with the pause after the pointer had left. It doesn't wait for the open or the closed state.
- **Not read:** Chromium and Firefox with a pause of the frames, and the default limits in `slider.browser.test.ts` and `press-target.browser.test.ts`.
