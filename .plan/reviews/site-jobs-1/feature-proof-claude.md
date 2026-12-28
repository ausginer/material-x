# Feature proof: the site's tests in jobs of their own (#1124, #1154)

Read at `d34bc1ec8` on `repo/site-jobs-1`, 2026-12-26, against #1124 r3, [`repo:RD-254`](../../decisions/RD-254.md) properties 1 to 3, [`repo:RD-248`](../../decisions/RD-248.md) properties 1 to 5 and [the plan](../../site-jobs-1/site-jobs-plan.md), _The first unit_.

**Verdict: accepted, with no finding.** No test is lost, a failure in any of the new jobs fails `verify`, and a run without a successful job of the site counts as verified for no mode that has the job, also for a `[noci]` commit.

## Scope

- **Runs read from GitHub, each at its first attempt.** None was started, repeated or cancelled.

  | Run | Event | Commit | `verify` |
  | --- | --- | --- | --- |
  | 51978889345 | `pull_request` | `0cdd35441`, merged with `main` | Passed |
  | 51978899668 | `workflow_dispatch` | `55743ac59`: `0cdd35441` and one row that fails in WebKit | Failed, as it has to |
  | 51983740789 | `pull_request` | `d34bc1ec8`, merged with `main` | Passed |
  | 51970790134, the comparison | `merge_group` | `b29dc48bf` | Passed |

  From `0cdd35441` to `d34bc1ec8`, only six time limits and a comment in `verify.yml` change, and records. So the first two runs also show the reviewed jobs.

- **No engine was run here,** as the plan says. The unit changes no source that a browser test covers, and one test file, in a comment: `packages/site/tests/snapshot.node.test.ts`. That file belongs to the Chromium project alone, and it passed in `site-chromium` of 51983740789. No mutation needed an engine.
- **Baselines:** the unit changes nothing that a visual row draws, so no proposal is owed. The visual rows passed in `chromium` of the three runs.
- **Not ruled on, because the architect has it:** whether the limits also count the third run. Its times are [below](#the-third-runs-times).
- **Not read:** `merged-units.txt`, `noci-titles.txt`, `squash-texts.md`, and properties 4 to 10 of `RD-254`, which are the second unit's.

## Findings

None.

## Evidence by property

### No test is lost (#1124 property 1, `RD-254` properties 1 and 2)

The logs were compared by project and test file, with each file's number of tests and of skipped tests. `split-runs.txt` compares the totals of each project.

| Run | Pairs of project and file | Differences from 51970790134 |
| --- | --- | --- |
| 51970790134 | 1040 |  |
| 51978899668 | 1040 | `ci-scope.node.test.ts` 69 to 73 tests, `verify-workflow.node.test.ts` 70 to 87, and the row that had to fail |
| 51978889345 | 1043 | The same two files, and what `main` had gained: `tooltip-copy.browser.test.ts` in three engines, and 2 tests in the site's `snapshot.node.test.ts` |
| 51983740789 | 1044 | The same as in 51978889345, and `trait-links.node.test.ts` of the traits plugin, also from `main` |

- **No pair is missing from a later run,** no file ran twice in a run, and no project ran in two jobs.
- **`rows/site` ran only in `site-chromium`, `rows/site/firefox` only in `site-firefox` and `rows/site/webkit` only in `site-webkit`,** in each of the three runs.
- **A new project of a package runs without a change to the workflow,** because the package jobs' patterns only exclude the site's.

### No other job builds the site (`RD-254` property 2)

**The log alone can't show this.** The site's build prints nothing, also in the jobs that make it, so its absence from the log of `measurements` proves nothing by itself. The time from Vitest's start to its first result does show it:

| Job                                  | Before the change | In the three runs |
| ------------------------------------ | ----------------- | ----------------- |
| `chromium`                           | 216 s             | 52 to 59 s        |
| `firefox`                            | 179 s             | 49 to 53 s        |
| `webkit`                             | 180 s             | 39 to 40 s        |
| `measurements` (before: 51970785405) | 137 s             | 14 to 19 s        |

`measurements` names no file of the site's rows in the three runs, and 27 of them in the run before. It still runs its 2 files with 12 tests.

### A failure in a new job fails `verify`

- **On GitHub:** in 51978899668, `site-webkit` has 1 failed test of 1014, every other job of the mode succeeded, and `verify` ended with _site-webkit: failure, expected success_ and exit code 1. The branch's rule requires `verify`.
- **For the other two jobs and the other results:** the tests run `verify`'s own script with each job failed, cancelled and skipped, in each mode that has it. They also run it with `site-firefox` and `site-webkit` having run in a _chromium_ run. The mutations below show that these tests discriminate.
- **The three jobs have no `continue-on-error`,** and a failure of `system-deps` skips them, which `verify` refuses too.

### What counts as verified

`ci-scope.ts` of `d34bc1ec8` was run against GitHub's API, in a clone with probe commits:

| Commit | Event | Mode | Base |
| --- | --- | --- | --- |
| A `[noci]` record on `d34bc1ec8` | Pull request, push, queue | _reduced_ in each | 51983740789 |
| A `[noci]` record on `b29dc48bf`, whose full run has no job of the site | Pull request | _chromium_ | None |
| The same | Push | _full_ | None |
| `b29dc48bf` itself | Push | _full_ | None |
| `d34bc1ec8` itself | Push | _chromium_ | 51983740789 |
| `55743ac59`, whose `site-webkit` failed | Push | _full_ | None |
| A `[noci]` record on `55743ac59` | Pull request | _full_ | 51978889345, on its parent |

So the old full runs no longer count, and the failed one doesn't either. The unit's tests have the same for each job of _chromium_ mode in a pull request, and for each job of _full_ mode in a push.

### Coverage (`RD-254` property 3)

Codecov's report of `d34bc1ec8`, `0cdd35441` and `55743ac59` has no file of `packages/site/`. The one of `b29dc48bf` has 113. Every other package has the same files, lines and hits in `55743ac59` as in `b29dc48bf`. A small probe of Vitest with the same patterns confirms the comment in `vitest-config.ts`: the exclusion holds in a run from the root, and a run from the site's package still measures its source.

### The limits (#1124 property 2)

The six limits are twice the longest successful run of the two that `split-runs.txt` names, rounded up. Its times are GitHub's. The comment above `jobs:` names the file, and the file says that `site-webkit` has one successful run.

## The third run's times

For the architect's question. _Limit by three_ applies the same rule to the three runs.

| Job | Longest of the two | Third run | Limit now | Limit by three |
| --- | --- | --- | --- | --- |
| `chromium` | 1237 s | 1160 s | 42 min | 42 min |
| `firefox` | 1697 s | 1772 s | 57 min | 60 min |
| `webkit` | 806 s | 791 s | 27 min | 27 min |
| `site-chromium` | 769 s | 905 s | 26 min | 31 min |
| `site-firefox` | 810 s | 789 s | 27 min | 27 min |
| `site-webkit` | 909 s | 892 s | 31 min | 31 min |

**The third run's `site-chromium` had the AMD EPYC 7763,** GitHub's slowest common processor. `split-runs.txt` says that no job of the site had it in the first two runs. `site-firefox` and `site-webkit` have no reading on it yet.

## Mutations

**Made in this review,** one at a time in a clone, with the 160 tests of `ci-scope` and `verify-workflow`, which pass unmutated. They run in Node, so none was repeated in the three engines.

| Mutation | Result |
| --- | --- |
| `verify` doesn't need `site-chromium`, or `site-webkit` | Caught, each |
| `verify`'s script doesn't expect `site-chromium`, `site-firefox` or `site-webkit` | Caught, each |
| `site-chromium` runs in _full_ mode alone | Caught |
| `site-firefox`, or `site-webkit`, runs in _chromium_ mode too | Caught, each |
| `JOBS` lacks `site-chromium`, `site-firefox` or `site-webkit` | Caught, each |
| The three are left out of `JOBS`, of `verify`'s list and of its script together | Caught |
| A job that the run doesn't have counts as passed | Caught, for `site-chromium` too |
| `chromium` doesn't exclude the site's projects | Survives |
| `site-webkit` names the Chromium project | Survives |

The two that survive change a job's `--project` pattern, which no test reads. #1124 asks for the logs of a full run as that witness, and they show the patterns right. The first would run tests twice and lose none.

**Read from the implementer's record:** no mutation, only the failing row of 51978899668.

## Owed

After the merge, by the coordinator: the queue's run is _full_, and `main`'s push run is _chromium_, with `site-chromium` successful and `site-firefox` and `site-webkit` skipped.
