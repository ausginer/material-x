# #663's recheck of reviewer-1: the report of a cancelled job

The reviewer rechecks `reviewer-1` of the [feature proof](feature-proof-claude.md), whose record is at `8513f7688`. The head is **`917867706`** on `repo/safari-timeout-1`. It reads against #662 r1 property 2, with decisions at `db64448d8` (`repo:RD-12` property 12). Evidence: [`checks/recheck-917867706.txt`](checks/recheck-917867706.txt).

**Verdict: accepted at `917867706`.**

- `reviewer-1` is closed, and #662 r1's properties hold in the file.
- `verify` 48303501039 passed on that head.
- Property 1's witness run is still owed by the owner, who merges.

## What changed

`917867706` changes `.github/workflows/safari.yml` and adds the implementer's record, [`safari-timeout-report.md`](../../safari-timeout-1/safari-timeout-report.md), with its probe and reading.

- The `Failed projects` step writes two outputs:
  - `projects`, the projects that logged a non-zero status;
  - `ended`, every project that logged a status.

  Each is empty when no project logged one, and the step no longer writes the fallback.

- The `safari` job passes `ended` on.
- The `issue` job chooses its title and its lines by `RESULT`:
  - `cancelled`: the title _"The scheduled Safari run was cancelled"_, then _Ended projects_ and _Failed projects_ (each `none` when empty), then the _Cancelled_ line;
  - otherwise: the old title, and _Failed projects_ with the old fallback when the output is empty. Before, a failure whose step hadn't run read `unknown`.

The job's condition, its permissions and the step's condition haven't changed.

## reviewer-1: closed

- **The repair reads true in each case.** The implementer's [probe](../../safari-timeout-1/probes/report-shell.ts) runs the step's and the `issue` job's shells, read from the workflow, with a stub `gh`. The reviewer reran it at the head, and its output is identical to the implementer's [reading](../../safari-timeout-1/checks/report-shell.txt). With three projects at `exited with 0` and the result `cancelled`, the report:
  - names the three as ended;
  - reads _Failed projects: none_;
  - says that the job was cancelled.

  It no longer says that no project reported a status, or that the job failed. With one project at 1, it names that project as failed, and both projects as ended. With an empty log, it reads `none` twice and the _Cancelled_ line.

- **The probe discriminates.** On `fdb271b1d`'s workflow, the same probe reproduces `reviewer-1`. The three-passed, cancelled case reads _"The scheduled Safari run failed"_ and _"none named: the job failed before a project reported its status"_, then the _Cancelled_ line.
- **Property 2 holds.** A scheduled run whose `safari` job is cancelled reports. The report names the projects that ended with a failure and says that the job was cancelled before the others ended. The feature proof established that the step runs after a job's timeout, and this repair doesn't change the step's condition.

## The failed job whose projects all logged 0

The implementer noted this case, which is unchanged since before the unit. It doesn't matter for #662:

- **The recipe can't produce it.** `test-safari` logs a status for each project, and exits non-zero only when a status is non-zero or its listing fails, which happens before any project logs. So a failed job whose log holds only `exited with 0` was stopped inside a project by something other than a cancellation. The likely cause is a lost or shut-down runner.
- **On a runner shutdown, no output is reliable.** `StepsRunner.cs` sets the job's status to `Failed` and skips evaluating each condition ([feature proof](feature-proof-claude.md), `actions/runner` at `34c96b712`). `Failed projects` doesn't run, so no repair of its text would reach the report.
- **#662's properties don't cover it.** They govern the limit and a cancelled job. In this case the report names no failed project, which is true. Only its clause _"before a project reported its status"_ can be false. That text was the same at `db64448d8`.

The reviewer proposes no finding for it.

## verify

`verify` 48303501039 on `917867706` passed, and every job succeeded: `static` 148302169196, `chromium` 148302352466, `firefox` 148302352384 and `webkit` 148302352363. `verify` doesn't run `safari.yml`.

## Open

- **Property 1's witness run, owed by the owner.** The owner dispatches the Safari workflow on the unit's head. The run must log `<project> exited with <status>` for every project that `just test-safari` lists, 7 at run 48280057286. Its `safari` job must take at most 40 minutes, and its conclusion must not be `cancelled`.
- The owner merges, because the change is under `.github/`.
