# #663's feature proof: the Safari job's limit, and a report from a cancelled run

The reviewer reads PR #663 (`Fixes #662`) on `repo/safari-timeout-1` at **`fdb271b1d`**. It reads against #662 r1, with decisions at `db64448d8` (`repo:RD-12`, properties 6 and 12). The unit changes one file, `.github/workflows/safari.yml`, from `db64448d8`.

**Verdict: not accepted at `fdb271b1d`.**

- Property 1 holds in the file. Its witness run is owed by the owner.
- Property 2's witness holds, and a step with `cancelled()` does run after a job reaches its limit.
- `reviewer-1` returns to the implementer: a cancelled job's report can state that no project reported a status after projects did.
- `verify` 48299233043 passed on the head.

## Scope

- **Covered:**
  - each changed line of `safari.yml`;
  - whether a step with `if: failure() || cancelled()` runs after the job reaches `timeout-minutes`;
  - the `Failed projects` step's text for a cancelled job;
  - `verify` on the head.
- **Not covered:**
  - the dispatched Safari run that property 1's witness needs. The owner starts it.
  - A scheduled run, which is the only kind that reaches the `issue` job.
- **Engines:** the unit changes no source file and no test file, so it has no affected test file, and no mutation runs in an engine. `verify` is read because CI is the unit's subject.
- **Baselines:** there is no proposal, and the unit changes nothing that a visual row draws.

## Property 1: the limit is 60 minutes

- `jobs.safari.timeout-minutes` is `60` ([`checks/workflow-parse.txt`](checks/workflow-parse.txt)). That is the owner's answer to Q1 (a). No job is split, so `RD-12`'s ruling against sharding Safari stands.
- The comment above it states the witness's bound of 40 minutes, two thirds of the limit.
- **Owed, the witness: the owner dispatches the Safari workflow on the unit's head.** That run must show two things:
  - the `Safari projects` step logs `<project> exited with <status>` for every project that `just test-safari` lists. Run 48280057286 listed 7: `shipped/drag`, `browser/core`, `browser/box-quad`, `browser/drag`, `consumer/drag`, `browser/material-x` and `spec/material-x`, each as `<name>/safari (safari)`. If the recipe's listing has changed since, it is the authority.
  - The `safari` job takes at most 40 minutes, measured from `startedAt` to `completedAt` of its job.

  The run's result may be failure, because rows fail in Safari for reasons of their own (#210). Its conclusion must not be `cancelled`. The reviewer didn't dispatch it, because the workflow is owner-reserved.

## Property 2: a cancelled scheduled run reports

- **The witness holds in the file.** The `issue` job's condition is `always() && (needs.safari.result == 'failure' || needs.safari.result == 'cancelled') && github.event_name == 'schedule'`. That is true for a scheduled run whose `safari` job's result is `failure` or `cancelled`. `RESULT` carries `needs.safari.result`, and a cancelled result adds the line _"the job was cancelled before the other projects ended"_.
- **A cancelled run reaches the `issue` job.** On the job that run 48280057286 cancelled at its limit, `needs.safari.result` is `cancelled`, because that job's conclusion is `cancelled` ([`checks/timeout-run-steps.txt`](checks/timeout-run-steps.txt)).

### Does `Failed projects` run after a job's timeout? Yes

The implementer left this open.

- **GitHub's documentation doesn't say.** The expressions reference defines `cancelled()` only as _"Returns `true` if the workflow was canceled."_ The workflow-cancellation reference describes a run that is cancelled, and doesn't mention `timeout-minutes`. No page that the reviewer read says that a job's timeout counts as cancellation for `cancelled()`. Those pages are `docs.github.com/en/actions/reference/workflows-and-actions/expressions`, `…/workflow-cancellation` and `…/workflow-syntax`, read on 2026-12-09.
- **The runner's source says it does** ([`checks/runner-cancelled.txt`](checks/runner-cancelled.txt), `actions/runner` at `34c96b712`):
  - `cancelled()` returns `JobContext.Status == Cancelled`. `success()` and `failure()` compare the same status with `Success` and `Failure`.
  - The worker has no job-level timer. `CancelAfter` appears only in a step's own timeout. A job's timeout reaches the runner as the server's cancellation message, which `Worker.cs` turns into a cancellation of the job's token, as it does when a user cancels.
  - When that token is cancelled, `StepsRunner.cs` sets the job's status to `Cancelled` and then evaluates each remaining step's condition. The exception is a runner shutdown, which sets `Failed`. A step whose condition is true runs.
- **Run 48280057286 observed it.** At `db64448d8`'s workflow, its job reached the 30-minute limit during `Safari projects`. After that step, the job ran:
  - `Post Run actions/checkout`, whose condition at the pinned SHA is the default, `always()`. It **succeeded**.
  - `Post Run actions/setup-node` and `Post Run actions/cache`, both `post-if: success()`. They were **skipped**.
  - `Failed projects`, which was then `if: failure()`. It was **skipped**.

  So after the timeout the job's status was neither `Success` nor `Failure`. Since `cancelled()` reads that same status, it was `Cancelled`, and `cancelled()` was true. At `fdb271b1d`, `failure() || cancelled()` is true there, and the step runs.

- **Either way:** if the step didn't run, the report would say `Failed projects: unknown`. It wouldn't name the projects that ended with a failure, so property 2's report would not hold. The step does run, so this doesn't happen.

### reviewer-1: a cancelled job's report says that no project reported its status, after some did

**Tier B.** This is the report that `RD-12` property 12 relies on for triage, and the unit's change introduces the case.

- **Observed:** when no project has ended with a non-zero status, the `Failed projects` step writes the fallback _"none named: the job failed before a project reported its status"_. At `fdb271b1d` the step also runs on a cancellation. A job cancelled by its limit after some projects logged `exited with 0` therefore reports that no project reported its status. The added line says that the job was cancelled, so the report also contradicts itself, since its first line says that the job failed.
- **Evidence:** [`probes/failed-projects-step.sh`](probes/failed-projects-step.sh) runs the step's two lines unchanged on three logs ([`checks/failed-projects-step.txt`](checks/failed-projects-step.txt)):
  - three projects `exited with 0`, then cancelled: `none named: the job failed before a project reported its status`;
  - one project `exited with 1`: `browser/material-x/safari`;
  - an empty log: the fallback, as for a failure before the tests.
- **Why the change introduces it:** before the change, the step ran only on `failure()`. The fallback could then be reached only when no project had logged a status, such as a failed listing or an earlier failed step, and there its text is true. With `cancelled()`, it is also reached after projects that passed. Run 48280057286 was cancelled during its last project, `spec/material-x/safari`, after five projects had logged `exited with 0` and `browser/material-x/safari` had logged `exited with 1`. The same run, with `browser/material-x` passing, would report this false text.
- **Required property:** the report names the projects that ended with a failure. It doesn't say that no project reported a status when some did, and it doesn't say that the job failed when it was cancelled.

## verify

`verify` 48299233043 on `fdb271b1d` passed, and every job succeeded: `static` 148286924606, `chromium` 148287121314, `firefox` 148287121493 and `webkit` 148287121277. `verify` doesn't run `safari.yml`, so it says nothing about either property. It shows that the change breaks no other check.

## Open

- `reviewer-1`, which returns to the implementer.
- Property 1's witness run, owed by the owner, as described above.
