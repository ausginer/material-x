# The drop-reads row of drag's hot path: feature proof

**Lens:** `reviewer`, feature proof of [#1116](https://github.com/ausginer/material-x/pull/1116), for #1114. The contract is #1114, revision 0, whose behavior is [`drag:DRD-47`](../../decisions/DRD-47.md) property 3. Requested by the coordinator on 2026-12-25.

**Commit read:** `33be613de` on `drag/drop-reads-row-1`, from `main` at `3b120e9da`.

**Verdict:** accepted at `33be613de` on the local runs. No findings. The unmutated pass of the whole file in `verify`'s `firefox` and `webkit` jobs is pending, and nothing is proposed for merging before it.

## Scope

**Covered:** the diff of `tests/hot-path.browser.test.ts`, the three required properties, the row's new title, and the pull request's description.

**Not covered:** the rest of drag's suite, and the architect's probes, which were read and not run again.

**CI:** `verify` run `51819915334` on `33be613de` was queued when this review was written.

**Baselines:** no proposal is owed, because the unit changes nothing that is drawn.

## How it was run

One engine at a time, with no retries and a new Vitest process for each run. Other sessions used the machine, at a load average of 21 to 32. Each mutation replaces text as Vite serves the file, so no tracked file changed. The [configuration](feature-proof-claude-probes/feature-proof.vitest.config.ts.txt) holds the cases, and [the result of each run](feature-proof-claude-probes/runs.txt) is beside it.

| Case | WebKit | Chromium | Firefox |
| --- | --- | --- | --- |
| The row as committed | 20 of 20 pass | 3 of 3 pass | 3 of 3 pass |
| The whole file as committed | passes, 2 rows skipped | passes | not run |
| The moves before the change, with the new expectation | 7 of 8 fail | not run | not run |
| **M2:** `axis.invalidate()` in place of `axis.confirm()` | 2 of 2 fail, 2 rects at both counts | the same | the same |
| **M1:** `axis.confirm()` deleted | 2 of 2 fail, 0 rects at both counts | the same | the same |
| Each held move sent as one event | 2 of 2 pass | the same | the same |
| Each held move sent as one event, without the second one | 2 of 2 fail, 2 rects at both counts | the same | the same |

**Mutations repeated in the three engines:** M2, M1 and the two cases of one event. None is read from the implementer's record in place of a run. The moves before the change ran in WebKit only, the engine that shows the fault.

## Results

- **Property 1, the row passes however the moves are spread over frames.** It holds in 20 of 20 WebKit runs. The old moves, run right after them at a similar load, fail in 7 of 8, so the machine still showed the fault. The two extremes hold too. One event for each move puts the whole move in one frame, and the row passes. In Chromium and Firefox each step has a frame of its own, by the architect's traces, and the row passes.
- **Property 2, exactly one rect at 20 items and at 400.** M2 fails the row in the three engines. The new expectation also catches M1, a drop that confirms nothing. The old comparison of the two counts would pass on both, because the two numbers are equal in each of these runs.
- **Property 3, the comment.** It says that a move in a later frame, inside the same row, is what leaves nothing stale at the drop. The last case shows that this is true: without that move, the drop reads two rects in every engine.
- **The title** says what the row now expects. The old title stays only in saved logs and in `performance-drop-report.md`, the dated report of the unit that added the row.
- **No source file changes.** The diff has this test file and the architect's record.
- **The description** of the pull request agrees with the diff and with these runs.

`oxfmt --check` and `just lint` on the test file, and drag's `just typecheck`, pass.

## Findings

None.
