# Two rows of the scroll field that failed at random

The rows of #1277 r1 and #1292 r1, on `main` at `99a70c674`. Only two test files change, and the component's source doesn't. The [output](checks/witnesses.txt) has each run.

## Rows

- **#1277,** `scroll-field-scrolling.browser.test.ts`, _should go on to the nearest number from where a long fling ends_. It flings the field alone. It reads the scroll position when the field's own smooth scroll begins, which is where the browser's scrolling ended, and expects the number nearest to it. The plain scroll container is gone. The fling has to go farther than 30 rows, which the old row asked of the container.
- **#1292,** `scroll-field.browser.test.ts`, _should have a change only after the field has stood still, for 40 notches 100ms apart_. Its clock starts in a capture listener on the shadow root, which runs before the field's own listener. Each `change` has to come at least 195ms after the last `scroll`, and after a `scroll` of its own. The row doesn't count the `change` events, because notches that come far apart are movements of their own.

## Witnesses, in Chromium

| Property | The change | New row | Old row |
| --- | --- | --- | --- |
| #1277, 1 | 20 flings with the page's processor slowed six times | 20 pass | 5 of 20 fail |
| #1277, 2 | `scroll-snap-type: y mandatory`, and `scroll-snap-align: center` on the rows | Fails: 8 rows | Not run |
| #1277, 3 | `useScrolling.ts`: at `scrollend`, one number farther | Fails: 1047 for 1046 | Not run |
| #1292, 1 | A `scroll` listener of 30ms between the field's and the row's | Passes | Fails: 171.5ms |
| #1292, 2 | A pause of 400ms after the 20th notch | Passes | Passes: one `change` |
| #1292, 2 | A pause of 1000ms there | Passes | Fails: 2 `change` events |
| #1292, 3 | `REST_MS` of 150 | Fails: 152.7ms | Not run |
| #1292, 3 | `change` at each `scrollend` | Fails: 41 `change` events, the first after 4.3ms | Not run |

## Open

- **The witness of #1277, property 1, isn't met as it is written.** It asks for 20 runs at a load of at least 36 on these 12 cores, where the old row fails once. In 20 runs of each row in turn the load fell from 37 to 15, and both rows passed all of them. The load wasn't raised for it, because other sessions share the machine. The slowed page stands in for it, and the architect rules on whether that is enough.
- **A row of Firefox failed once,** _should follow a turn back in the middle of its way_, with 67 events in place of 64 and the right number. This unit doesn't change it. It passed in the 8 runs after that. It is #1272, which also has a run that ended on 48 with too many events.
