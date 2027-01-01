# Two rows of the scroll field that failed at random

The rows of #1277 r4 and #1292 r2, on `main` at `99a70c674`. Only two test files change, and the component's source doesn't. The fling's row was read at `0c4d30314` ([output](checks/fling-row-r4.txt)), and the row of the 40 notches at `48f6f384d` ([output](checks/witnesses.txt)), which nothing has changed since.

## Rows

- **#1277,** `scroll-field-scrolling.browser.test.ts`, _should go on to the nearest number from where a long fling ends_. It flings the field alone, and waits for its `change` and not for a fixed time.
  - **The number:** the field has to rest on the number nearest to the place where it last began its own way, or stay where it is when it began none.
  - **A cut:** the field may begin its own way when a `scrollend` has come since the last `scroll`, or 195ms or more after that `scroll`. Any other start fails the row. Capture listeners on the shadow root, which run before the field's own, read both events.
  - **The length:** the fling has to go farther than 30 rows, which the old row asked of its plain scroll container.
- **#1292,** `scroll-field.browser.test.ts`, _should have a change only after the field has stood still, for 40 notches 100ms apart_. Its clock starts in a capture listener on the shadow root, which runs before the field's own listener. Each `change` has to come at least 195ms after the last `scroll`, and after a `scroll` of its own. The row doesn't count the `change` events, because notches that come far apart are movements of their own.

## Witnesses, in Chromium

| Property | The change | New row | Old row |
| --- | --- | --- | --- |
| #1277, 1 | None, 20 flings | 20 of 20 pass | Not run |
| #1277, 1 | A swipe of 180px | 5 of 5 pass | `99a70c674`, with that swipe on the field alone: 5 of 5 fail |
| #1277, 1 | One task of 200ms, 100ms after the last `scroll` | 5 of 5 pass, and the field began its own way before the `scrollend` in 4 | `8af10b725`: 5 of 5 fail |
| #1277, 1 | A task of 250ms after each `scroll` | 5 of 5 pass | `8af10b725`: 5 of 5 fail |
| #1277, 1 | A swipe of 173.5px, which ends on a number, so the field begins no way of its own | 5 of 5 pass | Not run |
| #1277, 2 | `scroll-snap-type: y mandatory`, and `scroll-snap-align: center` on the rows | 3 of 3 fail: 6 to 8 rows | Not run |
| #1277, 3 | `useScrolling.ts`: at `scrollend`, one number farther | 3 of 3 fail: 1047 for 1046 | Not run |
| #1277, 4 | `useScrolling.ts`: a finger's fling ends while it is slower than 2px/ms | 3 of 3 fail: a cut | Not run |
| #1277, 4 | The same at 1px/ms | 3 of 3 fail: a cut | Not run |
| #1277, 4 | `useScrolling.ts`: a `scroll` of the fling doesn't start the 200ms again | 3 of 3 fail: a cut | Not run |
| #1292, 1 | A `scroll` listener of 30ms between the field's and the row's | Passes | Fails: 171.5ms |
| #1292, 2 | A pause of 400ms after the 20th notch | Passes | Passes: one `change` |
| #1292, 2 | A pause of 1000ms there | Passes | Fails: 2 `change` events |
| #1292, 3 | `REST_MS` of 150 | Fails: 152.7ms | Not run |
| #1292, 3 | `change` at each `scrollend` | Fails: 41 `change` events, the first after 4.3ms | Not run |

**The page wasn't slowed for #1277.** The load was 16 to 43 on 12 cores in the new row's runs, from other sessions. An old row in the table is that of the commit that it names.

**Earlier readings of the fling's row,** in [`fling-end.txt`](checks/fling-end.txt) and [`witnesses.txt`](checks/witnesses.txt), are of rows that this one replaces.

## Limit

**The fling's row can fail when the field's own 200ms end a fling that the browser still runs.** `RD-225` names this limit of the field for a page that draws a frame less often than every 200ms, and #1277 r4 requires nothing of the row there. It was in none of the 40 flings of the new row without a mutation.

## Open

- **A row of Firefox failed once,** _should follow a turn back in the middle of its way_, with 67 events in place of 64 and the right number. This unit doesn't change it. It passed in the 8 runs after that. It is #1272, which also has a run that ended on 48 with too many events.
