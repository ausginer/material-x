# Two rows of the scroll field that failed at random

The rows of #1277 r3 and #1292 r2, on `main` at `99a70c674`. Only two test files change, and the component's source doesn't. The fling's row was read at `aaeed2798` ([output](checks/fling-end.txt)), and the row of the 40 notches at `48f6f384d` ([output](checks/witnesses.txt)), which nothing has changed since.

## Rows

- **#1277,** `scroll-field-scrolling.browser.test.ts`, _should go on to the nearest number from where a long fling ends_. It flings the field alone. A capture listener on the shadow root, which runs before the field's own, reads the scroll position at the first `scrollend`, and the row expects the number nearest to it. The field must not have called `scrollTo` before that `scrollend`. A call before it is the field's own way, which cuts the fling short. The plain scroll container is gone. The fling has to go farther than 30 rows, which the old row asked of the container.
- **#1292,** `scroll-field.browser.test.ts`, _should have a change only after the field has stood still, for 40 notches 100ms apart_. Its clock starts in a capture listener on the shadow root, which runs before the field's own listener. Each `change` has to come at least 195ms after the last `scroll`, and after a `scroll` of its own. The row doesn't count the `change` events, because notches that come far apart are movements of their own.

## Witnesses, in Chromium

| Property | The change | New row | Old row |
| --- | --- | --- | --- |
| #1277, 1 | 20 flings on a page slowed 20 times | 60 of 60 pass, in 3 runs | 2 of 40 fail, in 2 runs: 2 and 0 |
| #1277, 2 | `scroll-snap-type: y mandatory`, and `scroll-snap-align: center` on the rows | Fails: 8 rows | Not run |
| #1277, 3 | `useScrolling.ts`: at `scrollend`, one number farther | Fails: 1047 for 1046 | Not run |
| #1277, 4 | `useScrolling.ts`: a finger's fling ends while it is slower than 2px/ms | Fails: a `scrollTo` before the `scrollend`, at rest on 1043 | Not run |
| #1277, 4 | The same at 1px/ms | Fails in the same way, at rest on 1045 | Not run |
| #1292, 1 | A `scroll` listener of 30ms between the field's and the row's | Passes | Fails: 171.5ms |
| #1292, 2 | A pause of 400ms after the 20th notch | Passes | Passes: one `change` |
| #1292, 2 | A pause of 1000ms there | Passes | Fails: 2 `change` events |
| #1292, 3 | `REST_MS` of 150 | Fails: 152.7ms | Not run |
| #1292, 3 | `change` at each `scrollend` | Fails: 41 `change` events, the first after 4.3ms | Not run |

**The rate of property 1 is 20.** The old row passed 20 of 20 flings at a rate of 6 and at 12, and failed 2 of 20 at 20. The new row ran right after it at that rate, in the same session. The load was 5 to 12 on 12 cores, from other sessions.

## Limit

**The fling's row fails when the field's own 200ms end a fling,** because the field then goes to a number before the browser's scrolling has ended. `RD-225` names this limit of the field for a page that draws a frame less often than every 200ms. It didn't happen in the 60 flings at a rate of 20. The feature proof saw such flings at 40, a rate that this row wasn't read at.

## Open

- **A row of Firefox failed once,** _should follow a turn back in the middle of its way_, with 67 events in place of 64 and the right number. This unit doesn't change it. It passed in the 8 runs after that. It is #1272, which also has a run that ended on 48 with too many events.
