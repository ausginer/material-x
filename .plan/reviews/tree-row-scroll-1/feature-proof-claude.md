# Feature proof of the row of the spec pages' tree that waits for the browser's scroll (#1384)

**Verdict at `4450705ca`: both properties of #1384 r0 hold in the three engines, and there are no findings.** `verify` passes on this head (run 53199781082). It ran the tests in Chromium; Firefox and WebKit are from my runs.

**Contract:** #1384 r0 and [the plan](../../tree-row-scroll-1/tree-row-scroll-plan.md). **Scope:** the one changed row, _"should show each of the tree's links whole in the list when Shift+Tab reaches it"_, its comments, the plan and the report. **Readings:** [`readings.txt`](checks/readings.txt), made with [my own probe](probes/rows.config.mts.txt).

## Property 1: the row doesn't depend on when the browser scrolls

| Case | WebKit | Firefox | Chromium |
| --- | --- | --- | --- |
| The old row | 4 of 50 runs fail | Not run | Not run |
| The changed row | 50 of 50 pass | 20 of 20 pass | 20 of 20 pass |
| The scroll comes 150 ms after each focus, the script's and the key's | Passes | Passes | Passes |
| The same, with one read in place of the poll | Fails | Fails | Fails |

- **The late scroll did occur in the 50 runs of the changed row.** In three of them the poll read twice, each time at the first stop, and ended after 87, 108 and 113 ms. The limit is 1 s, and the load average was 63 at the start and 83 just after the end, on 12 cores.
- **The poll also covers the key's stops.** With the delayed scroll in Chromium, it read more than once at the first stop and at two stops that Shift+Tab reached.

## Property 2: a link that stays cut off fails the row, and the failure names it

| Case | WebKit | Firefox | Chromium |
| --- | --- | --- | --- |
| The list without its `scroll-padding-block` | Passes | Fails: _'Navigation rail'_ | Passes |
| The script's focus doesn't scroll | Fails: _'manifest.json'_ | Fails: the same | Fails: the same |
| At the 13th stop, the focused link is cut by 10px at the top | Fails: _'Sliders'_ | Fails: the same | Fails: the same |

- **Each failure comes from the poll's limit** and not from the row's timeout of 30 s.
- **The first case fails in Firefox alone,** as the contract says: Firefox is the one engine that needs the padding.
- **The old conditions are kept.** The row still reads the groups' summaries, ignores a focus outside the list, has the same tolerance of 0.5px, and counts the links that it reached.

## Mutations

- **Repeated in the three engines:** the single read in place of the poll, the list without its scroll padding, and the script's focus without a scroll. The delayed scroll and the cut link are mine. The single read without a delayed scroll passed its one run in each engine, which is expected, because the late scroll is intermittent and only WebKit shows it.
- **Read from the implementer's record alone:** none.

## The plan

Its approach and its reasons hold. One detail is inexact and changes nothing: it says that the file's other polls have the default limit of 1 s, and two of them have 8 s.

## Verification

- **The whole file:** 133 rows pass in Chromium, and 132 in Firefox and in WebKit, where the one row for Chromium alone is skipped.
- **Comments:** the `comments` pass read `packages/site/tests/rows/spec-page.node.test.ts`, the one changed code file, and has no findings. Its growth report: _"No JSDoc of an exported declaration or its member changed."_ I read both added comments against the code, and they are right.
- **Baselines:** the unit changes no visual row and has no proposal.

## Not covered

- Safari itself.
- The site's other rows that read a box after a script's `focus()`, which #1384 leaves out.
- The old row in Firefox and Chromium, where the contract's 15 runs each found no late scroll.
- The time of the row on a quiet machine. Its slowest passing run of the 20 in Firefox took 18.9 s, at a load average of about 83.
