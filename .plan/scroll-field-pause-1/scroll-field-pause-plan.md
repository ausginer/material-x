# Plan: four rows of the scroll field that fail when the page pauses (#1387)

**Decided 2027-01-01 by the architect,** on the coordinator's task for #1387, from `main` at `6f0d77d17`. The finding at revision 3 is the contract: it has the cause, the properties and the witnesses, and this plan restates none of them. The decision is `repo:RD-225`, property 11, as amended for the second and the third time on 2027-01-01 on the branch of #1379. **Amended 2027-01-01 by the architect:** #1397 and #1404 are in the unit, and the row of the 40 notches needs more than a stopped clock.

## Two pull requests

| Part of #1387 | Where |
| --- | --- |
| `RD-225` property 11, the field: a pause of the page isn't a rest | #1379, before it merges |
| Its own properties 1 and 2, the four rows | This unit, on `material-x/scroll-field-pause-1`, after #1354 and #1379 have merged |

**This unit also repairs #1397,** three rows of the wheel that #1354 adds to the same file. The architect added it on 2027-01-01, on `recheck-5` of the second recheck of #1354. It is small, and needs the same file and the same fixture.

**And it repairs #1404,** four older rows that failed at random in that recheck. Two of them need the same fixture. The fifth older row, the keys that turn back, is #1272's: with the field of #1379 it was right in 20 of 20 runs on a blocked page, and in 12 of 16 before.

**The field's repair is in #1379** because the `proof-1` of its feature proof has the same cause, and is that unit's own property. The [ruling](#the-ruling) is there, with the approach, the readings and the list for its implementer. This unit changes no source of the field.

**The unit then closes #1387, #1397 and #1404.** #1379 refers to #1387 and doesn't close it.

## The approach

**The four rows stop the field's clock with `holdMovement`,** which #1354 adds to the fixtures. Their subject is how steps add up, what a zoom holds and what a disabled field does. None of them is about how long 200ms are on a busy machine. The row of #1292 reads that time, and the rows of #1379 read what a pause does.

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

**The readings** are of `holdMovement` at `5af64a08e` on the field of `6f0d77d17` ([runs](checks/readings.txt), [probe](probes/pauses.browser.test.ts), and the [command](probes/wheel-command.patch.txt) whose wheel doesn't wait for the page).

**Rejected:**

- **A longer pause between the steps, or another try of a row.** The first doesn't change what a pause does, and the second hides a fault of the field.
- **To ask for less,** such as 133 or more. A field that rounds each notch up would pass.
- **A higher limit than 300ms for the disabled field.** There is no number that a busy machine can't pass, and a `change` that waits for the finger comes after 600ms.

## What is read again once both pull requests are on `main`

Both can still change. Read these before the work, and return to the architect when one of them is otherwise:

1. **`holdMovement`,** its name, its `rest()` and its `turnWheel()`, and how it stops the `scrollend`.
2. **The field's wait** in `useScrolling.ts`. This plan expects two parts of 200ms together, and nothing else than `setTimeout`. A wait by frames would go on while the clock is stopped.
3. **The four rows.** At `5af64a08e` and at `62a2fba95` they are those of `main`. When #1379 has changed one of them, its text there is the one to repair.
4. **The revisions of #1387, #1397 and #1404,** and `RD-225` on `main`.

## The work

1. `packages/material-x/tests/scroll-field/scroll-field-scrolling.browser.test.ts`: the four rows. The fixtures change only when two of the rows need the same new thing.
2. The witnesses of properties 1 and 2, in Chromium. The review runs the other engines. The finger's rows run in Chromium alone. The row of the 40 notches runs in WebKit too, where its late notch shows.
3. In the same file, the three rows of #1397, with its mutations. WebKit is where they pass wrongly today, so the implementer runs them there too.
4. The four rows of #1404, one of them in `scroll-field.browser.test.ts`, with its witnesses in the engines that they name. The [script](probes/stall.sh.txt) stops the browser's process.
5. The links of #1387, #1397 and #1404 that lead to a merged branch go to `main`. That is the architect's.

**One session can do the whole unit,** as [`agent-workflow.md`](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit) allows, when the coordinator gives it: two files of rows change, and the fixture that most of them need is there.

## The ruling

`.plan/scroll-field-keys-1/ruling.md`, _A pause of the page_, on `material-x/scroll-field-keys-1`. It reaches `main` with #1379.
