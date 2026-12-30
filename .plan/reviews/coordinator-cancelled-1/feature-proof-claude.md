# PR #1160, a run of `verify` that has ended isn't reported as pending: feature proof

**Files were read at:** `281d7212f`, the head of `repo/coordinator-cancelled-1` and of PR #1160. **Change reviewed:** against `b6642d8a3`.

**Governing records:** #1156 r1, the [plan](../../coordinator-cancelled-1/coordinator-cancelled-plan.md), [`repo:RD-214`](../../decisions/RD-214.md) properties 5 and 6, and [`repo:RD-229`](../../decisions/RD-229.md) property 8.

**Lens:** feature proof.

**Rechecked on 2026-12-26: #1160 is accepted at `3eb60b15c`, on the condition that `verify` passes on it, and both findings are closed,** as the [recheck](#recheck-at-3eb60b15c) says. The run that the verdict below waits for was cancelled by the next push. The rest of this report is as it was written at `281d7212f`.

**Verdict: no blocking finding. #1160 is accepted at `281d7212f`, on the condition that `verify` run [51982478623](https://github.com/ausginer/material-x/actions/runs/51982478623) passes on it.** When this was written, its `chromium` job still ran and every other job had passed or was skipped. I found no wrong `passed`, and no run that still runs that is read as ended. Both findings are of tier C.

## Scope

- **Read:** the whole diff, `readVerify` and what uses its result in `wait`, `push`, `arm` and `status`, the job `verify` in `verify.yml`, and the records above.
- **Ran:** the two test files of `.scripts/coordinator/`, 234 of 234 rows, and the [mutations](checks/mutations.txt), in a scratch copy of `.scripts`. `oxfmt --check` and `git diff --check` are clean on the changed files. Lint and the type check are CI's `static`, which passed.
- **Read from GitHub, and started, ran again and cancelled nothing:** the old and the new reading of [every commit with a run](checks/history.txt), and of [three runs while they ran](checks/live-runs.txt).
- **Engines:** the files are in the `repo` project, which runs in Node.js. Firefox and WebKit owe this unit nothing.
- **Baselines:** the unit draws nothing, so no proposal is owed.
- **Not covered:** a real `wait`, `push` or `arm`, and the lines of `wait` for a removal from the queue, whose reading is the same function.

## The properties of #1156

| Property | Reading |
| --- | --- |
| 1. An ended run gives `verify`'s result | **Holds.** The rows fail without the run's status (M1). The three commits that the issue names give `failed`, with their cancelled jobs |
| 2. A run that hasn't ended, with a later job, is `pending` | **Holds.** Both rows fail without the numbers (M2). feature-1 names two states that no row has |
| 3. `verify` has completed, no later job, and the run goes on | **Holds.** The row with `deploy` fails when only an ended run is finished (M3) |

**`RD-214` and `RD-229` hold.** `status` still reads with one request. `wait` compares the number of `verify`, so it reports each result once. `push` refuses a failed or cancelled run, and `arm` still needs `passed`.

## Can it say `passed` too early?

I found no way in which it does:

- **`passed` needs a `verify` that completed with success.** That job succeeds only when every job of its mode has succeeded and the others were skipped. So a cancelled or failed job of the same attempt can't be hidden behind it.
- **A new attempt without its `verify` stays `pending`.** Two second attempts ran during this review. Both gave `pending` in each reading before `verify` had completed. One then had `verify` queued with the suite `QUEUED`, still `pending`, and 28 s later both were completed and it gave `passed`.
- **An earlier attempt's `verify` that passed doesn't count while the suite is `QUEUED`, `WAITING`, `PENDING`, `REQUESTED` or `IN_PROGRESS`** and a later job exists. Scratch rows show it for the first four.
- **In 3,258 commits, the new reading differs from the old one in 195.** Each went from `pending` to an ended result: 194 to `failed`, each with its failed jobs, and one to `passed`. That one is right: its later attempts ran only `measurements` again, and GitHub copied the passed `verify`. No run that still ran changed its reading.

**One moment wasn't read:** the start of a new attempt. If GitHub showed the new attempt's jobs before it took the status `COMPLETED` from the suite, the command would give the earlier attempt's result for that moment. It would be `passed` only for a head that had passed already.

**#1156's _Not read_, in part:** in the one run whose end was sampled, no reading had `verify` completed and the suite not. The samples are at least 8 s apart.

## The plan's scope

**It fits, and one architect session was allowed to do it.** The solution existed (`readRecordings` takes GitHub's _completed_ as the end), the unit is in one package, and the plan's commit `6bea69a2b` comes before the code. The change adds no mechanism, subcommand or request. The plan leaves out a run that ended with no job, which #1156 doesn't ask for.

## Findings

### feature-1 (tier C): two ways to read a run that goes on as ended pass every row

- **Current behavior:** the code is right in both states, and no row has either one.
  - **`verify` itself is queued or runs.** Without the check of its own status, the command gives `failed` (M4). The check is older than this unit, and so is the gap.
  - **The suite is `QUEUED`.** When each status but `IN_PROGRESS` counts as ended, the command gives `passed` for a new attempt of a run that had passed (M7). The fixture knows only `IN_PROGRESS` and `COMPLETED`.
- **Why it is a problem:** both states are ordinary. The run of `a46d608fa` had them together at 17:43:41, and the plan itself read `QUEUED` in #1144's second attempt. A later change of the same function, such as #1151's, could then break the `pending` that the coordinator relies on with no failing row.
- **Evidence:** M4, M7 and the scratch rows in [mutations.txt](checks/mutations.txt), and [live-runs.txt](checks/live-runs.txt).
- **Required property:** #1156's property 2, and the condition _"its job `verify` has completed"_ of properties 1 and 3, each fail a row when their mechanism is removed.

### feature-2 (tier C): the records name a cancelled job as the only cause of skipped later jobs, and a failed one is another

- **Current behavior:** #1156 says that GitHub skipped a later job _"because a job that it needs was cancelled"_, and the plan says the same. In runs 45864216326 and 45863942656, `scope` failed by itself and the later jobs were skipped with higher numbers. The old command gave `pending` for both, and the new one gives `failed` with `scope`.
- **Why it is a problem:** the cause of the defect is stated too narrowly. A failed `scope`, such as one that finds a duplicate address, met it too. The command and the required properties already cover it, and so does the comment in the code.
- **Evidence:** [history.txt](checks/history.txt). Both runs are older than the 1,500 that the plan's probe read.
- **Required property:** the issue and the plan don't limit the skipped jobs to those behind a cancelled one. The text is the architect's.

**Not a finding:** no row fails when the query doesn't ask for the suite's status (M5). The stub answers any query, so this is true of every field, and #1156's reading of three real commits is the witness for it.

## The mutations

- **Repeated here, in Node.js:** the plan's _the run's status isn't read_, _the numbers aren't compared_ and _only a run that has ended is finished_. Each fails the rows that the [implementer's record](../../coordinator-cancelled-1/checks/mutations.txt) names.
- **The review's own:** M4 to M7.
- **Read from the record only:** _only skipped later jobs are left out_.

## Recheck at `3eb60b15c`

**Read at:** `3eb60b15c6d8245fe8199b502c4535f3b3b66298`, against `281d7212f`, with #1156 r2 and the amended plan.

**Verdict: no blocking finding, and none is open. #1160 is accepted at `3eb60b15c`, on the condition that `verify` run [51985857424](https://github.com/ausginer/material-x/actions/runs/51985857424) passes on it.** When this was written, `static`, `chromium`, `docs` and `measurements` still ran, and no job had failed.

- **The command's code didn't change.** In `.scripts/`, only `coordinator-fixture.ts` and `coordinator.node.test.ts` differ.
- **feature-1 is closed.** A row has `verify` itself running, and another has a new attempt of a run that had passed, while the run is `QUEUED`. M4 fails the first and M7 the second, and at `281d7212f` both passed every row. The two rows for a failed run that is run again are still there, and M2 fails both.
- **feature-2 is closed.** #1156 r2 and the plan name a job that fails by itself, with the two runs.
- **#1156's property 4 holds:** while the job `verify` hasn't completed, the result is `pending`. `finished` needs the status `COMPLETED` of `verify`, and M4, which removes that condition, fails the property's row.
- **Properties 1 to 3 hold as before.** The three commits that the issue names still give `failed`, read again from GitHub. So does `281d7212f`, whose own run the push cancelled: `failed`, with `chromium`.

**Ran:** both test files, 236 of 236 rows, and the mutations at the end of [mutations.txt](checks/mutations.txt), all in Node.js. `oxfmt --check` and `git diff --check` are clean on the changed files. Lint and the type check are CI's `static`, which was pending.

**Not run again:** the reading of all commits and the live runs, because the code is the same.
