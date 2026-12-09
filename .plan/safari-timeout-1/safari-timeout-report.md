# #662 r1: the Safari job's limit, and the report of a cancelled run

PR #663, on `repo/safari-timeout-1`. The change is `.github/workflows/safari.yml`.

## reviewer-1: the report of a cancelled job

The feature proof at `8513f7688` (`.plan/reviews/safari-timeout-1/feature-proof-claude.md`) found that a job cancelled after its projects had passed reported _"none named: the job failed before a project reported its status"_.

- The `Failed projects` step now writes two outputs: `projects`, the projects that exited with a non-zero status, and `ended`, every project that logged its status. Each is empty when no project did.
- The `issue` job writes the text for each case:
  - **A cancelled job:** the title _"The scheduled Safari run was cancelled"_, then the ended projects, the failed projects (`none` when empty), and the line saying that the job was cancelled before the other projects ended.
  - **A failed job:** the title and the `Failed projects` line, with its fallback, as before the change. When the step didn't run, the line now reads the fallback where it read `unknown`.
- **Witness:** [`probes/report-shell.ts`](probes/report-shell.ts) reads the step's shell and the `issue` job's shell from the workflow, and runs them on four logs with each result. A stub `gh` prints the issue that the job would create. Reading: [`checks/report-shell.txt`](checks/report-shell.txt). With three projects at `exited with 0` and the result `cancelled`, the report names the three projects as ended, reads `none` for the failed projects, and says that the job was cancelled.
- **Unchanged:** a failed job whose projects all logged `exited with 0`, which needs a step other than the projects to fail, still reads the fallback. That text was there before this unit.
