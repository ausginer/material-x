# Feature proof: the time limits of `verify`'s browser jobs

- **Reviewed commit:** `5c4f68218a43b3c494b004866c87c40419b94032` on `repo/ci-timeouts-3`, pull request #1125, base `9dd1db0b5`.
- **Contract:** #480 r2, properties 1 to 5.
- **Verdict:** no findings. Properties 1 to 5 hold at the reviewed commit.

## Scope

Covered: the diff of `.github/workflows/verify.yml`, and `.plan/ci-timeouts-3/checks/test-job-reading.txt` against GitHub's own times.

Not covered:

- `browser-job-growth.txt`, the architect's reading of the cause. The limits don't use it.
- `verify` on the reviewed commit. It was pending at 2026-12-25T19:25Z, and the merge needs it to pass.

The unit changes no test, no source and no visual row. So no engine was run, no mutation is owed, and there is no baselines proposal to inspect.

## The reading against GitHub

Read at 2026-12-25T19:25Z, two minutes after the reading, with the two `gh api` queries that the reading names. The check covers all of its runs, not a sample.

- **The durations.** All 90 rows, 30 for each job, have GitHub's `completed_at - started_at`, conclusion, event and attempt. No row differs, and the 30 runs have no attempt that the reading leaves out.
- **The choice of runs.** `verify` has 51 runs from 51811497325 to the time of the reading: the 30 counted and the 21 left out. The 13 without a started test job have only skipped jobs, or jobs cancelled at 0 or -1 s. The other 8 still had a test job in progress.
- **The runs in progress.** Their successful jobs that had ended take at most 2064 s in `chromium`, 2294 s in `firefox` and 1594 s in `webkit`. None is longer than the longest one counted, so leaving them out changes no limit.

## The limits

The longest successful job of each, from GitHub's times:

| job | run | started | completed | seconds | twice, in minutes | least in #480 | `timeout-minutes` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `chromium` | 51818771510 | 17:08:02Z | 17:43:42Z | 2140 | 71.3 → 72 | 72 | 72 |
| `firefox` | 51825845946 | 18:07:21Z | 18:49:19Z | 2518 | 83.9 → 84 | 84 | 84 |
| `webkit` | 51829154007 | 18:32:05Z | 18:59:38Z | 1653 | 55.1 → 56 | 56 | 56 |

## Properties

- **1 to 3 hold.** Each limit in `verify.yml` is twice its job's longest successful duration, rounded up to a whole minute, and equals the least value that #480 gives.
- **4 holds.** The reading is committed, with each job's duration and the longest successful one of each.
- **5 holds.** The comment above `jobs:` names `.plan/ci-timeouts-3/checks/test-job-reading.txt` for the three limits, and the paths for the other jobs are unchanged.

The three numbers and that path are the only changes in `verify.yml`. `git diff --check` is clean.
