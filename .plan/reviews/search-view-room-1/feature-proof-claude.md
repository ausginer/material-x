# PR #927, the row for a docked search view low in a zoomed window: feature proof

**Files were read at:** `e13560797`, the head of `material-x/search-view-room-1` and of PR #927, in slot l, clean and equal to `origin`. **Change reviewed:** from `a016182f9`, where the branch starts, to the head: one row and the report.

**Governing records:** #920 r1, with [`repo:RD-113`](../../decisions/RD-113.md) property 6 at the same commit. The [report](../../search-view-room-1/search-view-room-report.md) is the implementer's.

**Lens:** feature proof. Every claim comes from my own reading or from a run I made, unless it names the record that it comes from.

**Verdict: #927 is accepted at `e13560797`.** The row reads what #920 requires, passes in `verify`'s three engines, and fails in each with #920's mutation. **No findings.**

## What #920 requires

| Required | Holds | Evidence |
| --- | --- | --- |
| A row of its own in `search-view-window.browser.test.ts`, with the other rows under a CSS `zoom` | Yes | _"should end at the window’s bottom with 30 results and an anchor low in the window"_, the last row of _"mx-search-view docked under a CSS zoom"_ |
| A `zoom` of 1.5 on the root element, and 30 results | Yes | The row's text, and the root's computed `zoom` |
| A window 720px tall, with the bar's top between 240px and 360px | Yes | `innerHeight` is 720 and the view's top is at 300px in the three engines, also when the row runs alone |
| Only the room sets the height | Yes | The view is 420px tall. Two thirds of the window is 480px, and the least height at this zoom is 360px. The results are 1738px of content in a 222px box, in the view’s own lengths, so they would fill more. Without the limit of two thirds the row still passes (M5) |
| The view's bottom is at the window's, within 0.05px | Yes | `toBeCloseTo(innerHeight, 1)` accepts less than 0.05px, in both directions. The bottom reads 720 in the three engines |
| The row passes without the mutation in each of `verify`'s engines | Yes | `verify`, below, and my run in Chromium |
| The row fails with the mutation in each of them | Yes | M1 |

No source and no other row is in the diff. The row's comment is true to the readings above.

**CI.** [Run 50992141292](https://github.com/ausginer/material-x/actions/runs/50992141292), `verify`'s full run on the head, passes. The window file passes with its 60 rows in the `chromium`, `firefox` and `webkit` jobs. The unit changes nothing that a visual row draws, so there is no baselines proposal to inspect.

## Mutations

Rows that fail, of the window file's 60, and the bottom that the new row reads ([output](checks/mutations.txt), [runner](probes/run.sh.txt)). Each is a change of the docked view's `max-block-size`, and was reverted after its run.

| Mutation | Chromium | Firefox | WebKit | The new row |
| --- | --- | --- | --- | --- |
| M1: `100dvh` for the `100%` of the room, #920's | 1 | 1 | 1 | Fails, at 780px. It is the one row that fails |
| M2: no limit of the room | 4 | 4 | 4 | Fails, at 780px |
| M3: both limits multiplied by 1.5, as Safari 27.2 did in #903 | 5 | 5 | 5 | Fails, at 1020px |
| M4: `99%` for the `100%` of the room | 1 | 1 | 1 | Fails, at 712.8px. It is the one row that fails |
| M5: no limit of two thirds | 1 | 1 | 1 | Passes, as it should |

- **In Chromium, M1 gives 779.984375px,** as the report says.
- **M4 shows the other direction:** the row also fails when the view ends above the window's bottom.
- **M3 multiplies the limits in every row,** also in those without a `zoom`, so three of its five failures are rows that Safari's fault doesn't reach.
- **Repeated in the three engines:** all five. The implementer's only mutation is M1, so none is read from his record alone.

## Scope

- **Read:** the whole diff, #920 r1, `RD-113` property 6, the report, the row's helpers, and the logs of `verify`'s three engine jobs.
- **Run locally:** the window file unmutated in Chromium, the mutations and the row's boxes in the three engines. Another session's test run was open on this machine during some of them.
- **Discarded:** my first runs in Firefox and WebKit. They overlapped in one tree, and each read the other's mutations. The output here is of the repeat, one engine after the other, under a lock. The run in Chromium is from before both, and the runner has gained only the lock and its checks since.
- **Not read:** Safari. #920 leaves it to the first scheduled run after the merge.
