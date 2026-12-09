# #666's review: three status sentences keep "Unimplemented."

The reviewer reads PR #666 on `drag/status-sentences-1` at **`ee20ec397`**, which branches from `main` at `30bb82ca9`. The governing rule is [`documentation.md` §6, _A decision's status_](../../../../../.agents/docs/documentation.md#a-decisions-status): _"The sentence that it follows stays as written."_ The finding is `reviewer-5` of [#653's recheck of Part C](../../../../../.plan/reviews/owner-review-2026-12-08/recheck-part-c-claude.md).

**Verdict: accepted at `ee20ec397`.** `verify` 48307106192 passed on that head, as a records-only run.

## What was read, with `git` on 2026-12-09

- **Scope:**
  - the PR's diff against `main`;
  - the three status lines at `90ef06878`;
  - the hunks of `0926d4558` that deleted the word;
  - `verify` on the head.

  The rest of each decision's text isn't in scope.

- **Only three lines change.** `git diff origin/main...ee20ec397` changes three files, with one line each. They are line 3 of `DRD-79.md`, `DRD-80.md` and `DRO-23.md` under `packages/drag/.plan/decisions/`. The PR's file list on GitHub names the same three files.
- **Each line adds `**Unimplemented.** ` before `**Implemented** by #653.`,** and changes nothing else in the line.
- **Each line is the line at `90ef06878`.** `diff` of line 3 at `90ef06878` and at `ee20ec397` is empty for all three files. The rest of `DRD-80.md` differs from `90ef06878` by 11 added lines. They were already on `main`, and the PR doesn't touch them.
- **The PR is the exact reverse of the deletion.** The changed lines of `git diff 0926d4558 0926d4558^ -- packages/drag/.plan/decisions/` equal the changed lines of the PR's diff, line for line. `0926d4558` changed nothing else in those decision files.
- **`verify` 48307106192** ran on `ee20ec397` as a `pull_request` run and passed. `records` 148314606330 succeeded, and the test, static and docs jobs were skipped because only records changed.

## Findings

None. `reviewer-5` is repaired by this PR, and nothing else changes.
