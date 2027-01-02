# Plan: four rows of the scroll field that fail when the page pauses (#1387)

**Decided 2027-01-01 by the architect,** on the coordinator's task for #1387, from `main` at `6f0d77d17`. The finding is the contract: it has the cause, the properties and the witnesses, and this plan restates none of them. The decision is `repo:RD-225`, property 11, as amended for the second and the third time on 2027-01-01. **Amended 2027-01-01 by the architect:** #1397 and #1404 are in the unit, and the row of the 40 notches needs more than a stopped clock. **Amended 2027-01-02 by the architect:** #1404 has three rows more, which #1379 adds, and the text of their fixture. Later that day, #1354 and #1379 were on `main`, as `ced11b9c0` and `fab04a6f3`, and the architect read the plan against it: [the approach holds](#what-was-read-on-main).

## Two pull requests

| Part of #1387 | Where |
| --- | --- |
| `RD-225` property 11, the field: a pause of the page isn't a rest | #1379, on `main` since `fab04a6f3` |
| Its own properties 1 and 2, the four rows | This unit, on `material-x/scroll-field-pause-1`, after a merge of `main` at `fab04a6f3` or later |

**This unit also repairs #1397,** three rows of the wheel that #1354 added to the same file. The architect added it on 2027-01-01, on `recheck-5` of the second recheck of #1354. It is small, and needs the same file and the same fixture.

**And it repairs #1404,** four older rows that failed at random in that recheck. Two of them need the same fixture. The fifth older row, the keys that turn back, is #1272's: with the field of #1379 it was right in 20 of 20 runs on a blocked page, and in 12 of 16 before.

**#1404 also has the three rows with which #1379 pauses the page,** and the JSDoc of `pausePage`. They are `recheck-1` and `recheck-2` of the recheck of #1379. The cause is that of the first two rows of #1404, and neither holds #1379, whose field is right.

**The field's repair is in #1379** because the `proof-1` of its feature proof has the same cause, and is that unit's own property. The [ruling](#the-ruling) is there, with the approach, the readings and the list for its implementer. This unit changes no source of the field.

**The unit then closes #1387, #1397 and #1404.** #1379 refers to #1387 and doesn't close it.

## The approach

**The four rows stop the field's clock with `holdMovement`,** which #1354 added to the fixtures. Their subject is how steps add up, what a zoom holds and what a disabled field does. None of them is about how long 200ms are on a busy machine. The row of #1292 reads that time, and the rows of #1379 read what a pause does.

**The repair of the field alone isn't enough for them.** With a real pause of more than 200ms between two of the test's own steps, the field is right to end the movement. And the row of the disabled field measures the blocked time itself: with the repair's trial it still failed in 7 of 12 runs.

| Row | What it needs beside the stopped clock |
| --- | --- |
| _should go … after … small steps of … pixels_, all four of its cases | Nothing |
| _should round 40 quick notches once_ | In WebKit the clock isn't enough, because the glide there ends before a late notch. See below |
| _should stay on the number that is reached when the page changes the zoom_ | It waits for the finger's `touchend` before `rest()`. Without that, 3 of 116 runs had no `change` |
| _should not hold the change back while it …_, both cases | It moves the clock itself, in parts with a move of the finger between them: no `change` before 200ms, and one at 200ms. `rest()` alone would pass with a `change` that waits for the finger |

**The row of the 40 notches, in WebKit.** With the clock stopped and every tenth notch 300ms late, 0 of 8 runs were right ([runs](checks/older-rows.txt)). The field is right: it has reached the place that the notches asked for, goes on to the next number, and the next notch starts from there. Recommended: the test makes the glide itself, as the rows of _The glide of a notch_ do, with the clock stopped. The field then goes on once, to 133, in 5 of 5 runs in each engine, with a late notch among them. What a real wheel gives stays with the rows of one notch and of three.

**The rows of #1404:**

| Row | Recommended |
| --- | --- |
| _should follow a smooth scroll that comes during the field's own way_ | `holdMovement`, and the row moves the clock itself to start the field's own way. 40 of 40 runs passed that way while Firefox's main process was stopped for 300ms again and again |
| _should go on at once after a last step of 10 pixels …_ | `holdMovement`, also 40 of 40. The other rows of that group that don't wait for the rest can get it in the same place |
| _should leave the scrolling alone when a page writes the value back_ | It reads which scroll the field asks for, and not how many frames the browser draws |
| _should follow it back from a number that the page keeps_ | Another way back, so that the finger leaves near a number. Today it leaves 0.21 to 0.58 rows after 34 |

**The three rows that pause the page** can't stop the clock: they read in which order a timer that is due and the events that wait for the page come, and a stopped clock has no such order. Recommended: `pausePage` keeps the field's movement alive while it waits for the browser's events of the last move, and the pause begins after that. The wait for the events stays, because one that comes after the pause hides the fault.

[A trial](probes/paused-rows.patch.txt) gives the field a `scroll` event every 50ms during that wait, 20 runs of each row ([runs](checks/paused-rows.txt)):

|  | Firefox, its main process stopped | The three engines, not stopped |
| --- | --- | --- |
| As at `f47715251` | 49 of 60 pass | Not read here. The recheck of #1379 has 160 of 160 |
| The trial | 60 of 60 | 160 of 160 |
| The trial, and a field with one timer of 200ms | 0 of 60 | 0 of 160 |

With the trial, the rows also pass in 160 of 160 runs on a page that is blocked for 260ms in every 600ms. The rows themselves don't change, and only the fixture does.

**The readings** are of `holdMovement` at `5af64a08e` on the field of `6f0d77d17` ([runs](checks/readings.txt), [probe](probes/pauses.browser.test.ts), and the [command](probes/wheel-command.patch.txt) whose wheel doesn't wait for the page).

**Rejected:**

- **A longer pause between the steps, or another try of a row.** The first doesn't change what a pause does, and the second hides a fault of the field.
- **To ask for less,** such as 133 or more. A field that rounds each notch up would pass.
- **A higher limit than 300ms for the disabled field.** There is no number that a busy machine can't pass, and a `change` that waits for the finger comes after 600ms.

## What was read on `main`

Read on 2027-01-02 at `fab04a6f3`, by the source and without a run of the rows. The field, its tests and `RD-225` there are those of `f47715251`, at which the last readings of this plan were made.

1. **`holdMovement`** is the one of `5af64a08e`, with its `rest()` and its `turnWheel()`. #1379 only added `pausePage` beside it.
2. **The field's wait** is two parts, 150ms and 50ms, each a `setTimeout`, so a stopped clock stops both. `rest()` moves the clock by 200ms, which is the two together.
3. **The rows of the three findings** have the text that the findings and this plan describe. #1379 added rows and changed none that was there.
4. **The mutations W1, W2 and W6** of #1397 still have their place in `useScrolling.ts`, and [the trial](probes/paused-rows.patch.txt) of `pausePage` applies. Its file had no line end, for which `git apply` refused it, and has one now.

**When `main` has changed the field's wait, `holdMovement`, `pausePage` or one of the rows since `fab04a6f3`,** the implementer reads this plan against the change, and returns to the architect when something here no longer holds.

## The work

1. `packages/material-x/tests/scroll-field/scroll-field-scrolling.browser.test.ts`: the four rows. The fixtures change only when two of the rows need the same new thing.
2. The witnesses of properties 1 and 2, in Chromium. The review runs the other engines. The finger's rows run in Chromium alone. The row of the 40 notches runs in WebKit too, where its late notch shows.
3. In the same file, the three rows of #1397, with its mutations. WebKit is where they pass wrongly today, so the implementer runs them there too.
4. The seven rows of #1404, with its witnesses in the engines that they name. One of the older four is in `scroll-field.browser.test.ts`. The three that pause the page change through `pausePage` in `scroll-field.fixtures.ts` alone, and its comments change with it. The [script](probes/stall.sh.txt) stops the browser's process.
5. Nothing for the issues' links. Those to the branches of #1354 and #1379 lead to `main`, and those to this unit's own branch go there only when a finding stays open after the unit has merged. That is the architect's.

**One implementer session does the whole unit:** two files of rows change, and the fixture that most of them need is there.

## The ruling

[`.plan/scroll-field-keys-1/ruling.md`](../scroll-field-keys-1/ruling.md), _A pause of the page_, which `main` has since #1379.
