# Rows of the scroll field that don't depend on the machine (#1387 r5, #1397 r1, #1404 r5)

Made on 2027-01-02 on `material-x/scroll-field-pause-1`, on `main` merged as `bfcb14022`, by the [plan](scroll-field-pause-plan.md). Only rows and fixtures change. **No row needed a change of the field.** Every run is in [`checks/rows.txt`](checks/rows.txt), and the [probe](probes/rows.ts) repeats the rows with a disturbance or a mutation.

## What changed

| Row | Now |
| --- | --- |
| The small steps, #1387 | The clock is stopped. The field still gets each `scrollend`, see below |
| The 40 notches, #1387 | The test makes the glide, with the clock stopped. The row is in _The glide of a notch_ |
| The finger after a change of the zoom, #1387 | The clock is stopped, and `lift` waits for the `touchend` |
| The finger on a disabled field, #1387, two cases | The row moves the clock by quarters of the 200ms, and has its `change` at the fourth |
| The wheel on a changed list, #1397, three cases | The row records the field's scrolls within the page's own write |
| The smooth scroll, the last step of 10 pixels and the keys that turn back, #1404 | The clock is stopped |
| The value that is written back, #1404 | The row reads which scroll the field asks for |
| The number that the page keeps, #1404 | The finger goes back until the field is at 34, and not by a fixed way |
| The three rows that pause the page, #1404 | `pausePage` keeps the movement alive until its pause |
| The zoom that changes during a scroll, #1404, eight cases | The field doesn't get the `scrollend` of the test's steps, and the row waits for the `change` |

Two rows that no finding names changed with them: the notch during the field's own way, which shares a helper with the smooth scroll, and the notch that the browser glides although the page prevents it, which the plan allows.

## What differs from the plan

- **A stopped clock wasn't all that the small steps need.** `holdMovement` also keeps the browser's `scrollend` from the field. With that, the row passed in 3 of 3 runs on a field that ends the movement at each step's `scrollend`, and the row before failed there. `holdMovement` now has a parameter that lets the event through, and the row fails again.
- **`whenFree` could end before the field was free.** In WebKit, with the page busy for up to 60ms in each frame, 16 of the first 96 runs of the zoom's row failed. In a second series, a trace of the five runs that failed, for want of a `change`, shows the field still holding its first number when the test began to scroll. The field waits with two timers and `whenFree` had one of 300ms. It now has two of 200ms, and 288 of 288 runs passed, 192 busy and 96 with late steps. Each row that uses it takes 100ms longer.

## The witnesses

| Witness | Runs |
| --- | --- |
| The page blocked for 260ms in every 600ms, each changed row of the scrolling file | Chromium 12 of 12, WebKit and Firefox 8 of 8 |
| A pause of 300ms within the steps, #1387 property 1 | 5 of 5 in each engine that a row runs in |
| W1, W2 and W6, #1397 | Each fails the three rows in 3 of 3 runs in each engine |
| Firefox's main process stopped, #1404 properties 1, 4 and 7 | 20 of 20 of each row |
| The value written back | 60 of 60 in WebKit, and 5 of 5 in each engine with the way in one frame |
| Where the finger leaves, #1404 property 3 | 22 to 25px from the half in 18 runs in Chromium, 12 of them blocked |
| The zoom with each step 48ms late | 12 of 12 of each case in WebKit, 5 of 5 in Chromium and Firefox |
| The zoom with the page busy for up to 60ms in each frame | 24 of 24 of each case in WebKit after the repair of `whenFree` |
| The keys that turn back, with the gap of 300ms | 40 of 40 in Firefox, more than five with the gap |

**Each mutation that the findings name fails its rows,** in the engines that they name. The field that never waits for an older scroll fails the keys' row in 7 of 10 runs in Firefox, which property 7 allows.

**On the final rows:**

- **The folder's tests pass in each engine:** 385 in Chromium, 343 in WebKit with 38 skipped, and 360 in Firefox with 23 skipped. The visual ones are left out.
- **Once more on the blocked page,** each changed row of the scrolling file passed in 3 of 3 runs in each engine. With Firefox's main process stopped, 5 of 5 of each of its rows did.
- **Typecheck and lint pass.**

## Limits

- **The row of the 40 notches no longer shows what a real wheel does.** A field that ends the movement at a notch's `scrollend` failed the row before and passes it now. _should make no scroll of its own at a scrollend a row or more before the place …_ fails on it.
- **The runs on a busy page were made before the repair of `whenFree`,** but for those of the zoom in WebKit. The last series above repeats them on the final rows.
- **Not read:** the merge queue's runners, a real wheel, trackpad or finger, and Chromium or WebKit with a process of the browser stopped.
