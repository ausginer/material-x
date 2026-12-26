# Plan: a run of `verify` that has ended isn't reported as pending (#1156)

**Decided 2026-12-26 by the architect,** on the coordinator's task for #1156, from `main` at `b6642d8a3`. The contract is #1156. It mints no decision: [`RD-214`](../decisions/RD-214.md) property 6 already has `wait` report that `verify` finished, and #1156 states when a run has finished.

**Amended 2026-12-26 by the architect,** on the [feature proof](../reviews/coordinator-cancelled-1/feature-proof-claude.md) at `281d7212f`, which accepted the unit. Both of its findings are accepted, and the code doesn't change. The readings name a job that fails by itself as a second cause of skipped later jobs (feature-2). Two mutations and their rows are new (feature-1): `verify` itself runs, and the run's status is `QUEUED`.

## Who does it

One architect session does the whole unit, as [`agent-workflow.md`](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit) allows:

- **The solution exists.** `readRecordings`, in the same file, takes a run as ended when GitHub gives it the status _completed_.
- **It is in one package,** the repository's own scripts, in `.scripts/coordinator/`.

## What the readings say

- **`readVerify` compares numbers only.** It takes each job of the gate with a higher number than `verify` for a new attempt's job, and then reports `pending`. The comment there says that GitHub creates `verify`'s check after the jobs that it needs. That holds only for jobs that ran.
- **A higher number has three other causes** ([the reading](checks/later-jobs.txt), by [the probe](probes/later-jobs.sh)). In the newest 1,500 runs, 416 attempts were read, and 101 have such a job:
  - in 98, the run was cancelled, and GitHub created the jobs that hadn't started as cancelled, in the same second as `verify`;
  - in 2, a job was cancelled and the ones that need it were skipped, as in #1144's run. A job that fails by itself does the same: `scope` failed in the older runs 45864216326 and 45863942656 ([the proof's reading](../reviews/coordinator-cancelled-1/checks/history.txt));
  - in 1, a second attempt was cancelled right after its start, and GitHub copied two passed jobs of the first attempt after it had created `verify`.
- **The command reports all three as `pending`** ([the reading](checks/ended-runs.txt)), on commits whose runs ended long ago.
- **GitHub says that a run has ended.** The check suite of a run has the status `COMPLETED` in each of those three, and `QUEUED` in the second attempt of #1144's run while its jobs waited.

## The change

In `readVerify`, a run whose `verify` job has completed is finished when the run has ended, or when no job of the gate has a higher number than `verify`. The query reads the check suite's `status` for it, in the same request.

**Why both conditions stay:**

- **The run's end alone comes too late.** `deploy` and `measurements` can still run after `verify`, and `verify` doesn't read them.
- **The numbers alone are the defect.** They stay for a new attempt, while the first attempt's `verify` is still in GitHub's answer.

**Not adopted:**

- **To leave out the later jobs that were skipped or cancelled.** It misses the copied ones, and it needs a list of conclusions that says why each can come after `verify`.
- **To compare the times at which the jobs were created.** `verify` and the later jobs have the same second in one case, and the copied jobs a later one.
- **To drop the comparison of numbers.** GitHub's answer for #1144's second attempt no longer had the first attempt's jobs. One reading doesn't show that this always holds, and the comparison costs nothing.

## Witnesses

#1156 has them. The rows are in `coordinator.node.test.ts`. The fixture gives a run the status _completed_ when each of its jobs has ended, unless the row gives its status.

**Mutations,** each of which fails a row ([the reading](checks/mutations.txt)):

| Mutation | Row |
| --- | --- |
| The run's status isn't read | each of the three kinds of later job, and `wait`'s |
| Only skipped later jobs are left out | the cancelled ones, and the copied ones |
| The numbers aren't compared | each of the three new attempts |
| Only a run that has ended is finished | the run whose `deploy` still runs |
| The status of `verify` itself isn't read | the run whose `verify` runs |
| Each status of the run but `IN_PROGRESS` counts as ended | a new attempt of a run that passed, while its status is `QUEUED` |

## The work

1. `coordinator-github.ts`: the query, the type and `finished`, with its comment.
2. `coordinator-fixture.ts`: the check suite's status.
3. The rows.
4. The second reading of the three commits, in `checks/ended-runs.txt`.

The interface doesn't change, so neither do the command's help and `coordinator.md`. #1151 changes the modes in the same function later. This change doesn't touch them.

**Not in this unit:** a run that ended with no job at all, such as one of a workflow file that GitHub refused. The command says `none` for it, as before.
