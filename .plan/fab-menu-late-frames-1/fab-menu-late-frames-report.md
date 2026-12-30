# The FAB menu's rows when the browser draws no frame for a while

The implementer's report for #1280 r2, from `2f02638e9`, on `material-x/fab-menu-late-frames-1`. The architect's readings of the fault are in [checks/late-frames.txt](checks/late-frames.txt).

## Outcome

- **The waits of the eleven rows have a limit of 10 s,** as `whenWaveEnds` has. They are in `packages/material-x/tests/fab-menu/fab-menu.browser.test.ts` and share one function, `waitForState`. No file of `src/` changes.
- **A fifth wait has the same limit,** which the issue doesn't list. It is in the eight rows _should have no step in the size and shape of a … button when …_, and waits until the FAB menu is open or closed and the button's elevation moves. With the pause and the old limit, three of its rows failed, in two of eleven runs. The readings in the logs show the FAB menu open and no motion of the elevation. Property 1 covers a wait for the open or the closed state, so the wait is in the repair.

## Witnesses

The runs are in [checks/witnesses.txt](checks/witnesses.txt).

| Run | Chromium | WebKit | Firefox |
| --- | --- | --- | --- |
| Property 1: the eleven rows with no frame for 1.5 s from the start of each wait | not run | 11 pass | not run |
| The same, before the repair | not run | each fails in at least one run | not run |
| Property 2: the eleven rows with [the mutation](probes/layer-never-hidden.patch.txt) | 11 fail | 11 fail | 11 fail |
| The whole file, without a pause or a mutation | 214 pass | 214 pass | 214 pass |

- **Before the repair, nine of the eleven failed in one run** and two passed: _showModal() in an item's click under reduced motion_ and _should end when it closes before a frame has drawn it_. Both failed in each of two more runs. The pause starts a little after the wait does, so a closing can probably end before it.
- **Property 1's pause** is made by the architect's [script](probes/withhold-frames.mjs.txt) with [this change of the rows](probes/withhold-in-repaired-rows.patch.txt). The script stops WebKit's UI process only.

## Limits

- **The fifth wait's repair has no witness.** With the limit of 10 s, its rows passed in 15 runs with the pause at the wait, and in 12 with the pause [before the last input](probes/withhold-before-the-last-input.patch.txt). But in the 21 of these runs that measured the wait, none took more than 27 ms. So no run shows a wait that the old limit fails and the new one passes, and the cause of the three failures isn't established. If the elevation's motion never starts in such a run, a longer limit doesn't help.
- **Property 2 doesn't apply to the fifth wait's rows.** Their wait ends while the motion runs, and they don't read whether the layer is hidden.
- **One early run failed and isn't explained.** It had the eleven rows repaired and the fifth wait not, and its output was cut before it named the row. The later runs of that code failed only in the fifth wait's rows.
- **Not changed:** _should move the elevation when the pointer leaves the open button_ has a limit of 1 s of its own, by `setTimeout`. It passed in three runs with the pause after the pointer had left. It doesn't wait for the open or the closed state.
- **Not read:** Chromium and Firefox with a pause of the frames, and the default limits in `slider.browser.test.ts` and `press-target.browser.test.ts`.
