# Feature proof: `verify`'s three modes (#1127, #1128)

Read at `a489cdb6d` on `repo/ci-engines-1`, 2026-12-26, against #1127 r0, `repo:RD-248` at `a2d483438` and the [plan](../../ci-engines-1/ci-engines-plan.md). `RD-248` has changed since that commit only in its status sentence.

**Verdict: accepted, with no blocking finding, on the condition that run 51960482129 passes.** It is the full run that property 9 asks for, and it was in progress when this was written. Two findings of tier C follow.

## Scope

- **Read:** `verify.yml`, `ci-scope.ts` and its tests, `verify-workflow.node.test.ts`, the coordinator's reading of the mode with its tests, the rule texts in `.agents/docs/` and `.claude/agents/`, the notes in the superseded decisions, and the evidence in `.plan/ci-engines-1/checks/`.
- **The merge `580257031`:** the conflict in `test-architecture.md` keeps both texts, and the `windows` job is _in every run that isn't reduced_ there and in `trait-flattener-plugin.md`, as in the workflow. #1125's limits of 72, 84 and 56 minutes are in `verify.yml` and match its reading. The merge changed nothing else in `.github/`, and nothing in `.scripts/checks/` or `.scripts/coordinator/`.
- **Firefox and WebKit:** the unit changes no browser test and no source that one tests. So there is no affected file to run in the three engines, and no mutation to repeat in them.
- **Baselines:** the unit changes nothing that a visual row draws, so no proposal is owed.
- **Not read:** the minutes in `verify-runs.txt` and the removals in `queue-removals.txt` weren't read again. How GitHub weighs a hand-started run's `verify` against the pull request's own on the same commit wasn't tested.

## Findings

### proof-1, tier C: no test fixes the order of property 2's lines

- **Contract:** property 2 chooses the mode _by the first line that applies_, and #1127 asks for tests in which each line gives its mode.
- **Current behavior:** the code has the right order. Two mutations that change it pass all 137 tests:
  - the paths of property 4 decided before `[noci]`, so that a commit of records on a pull request that changes `.github/` gets a full run and not a reduced one;
  - the full run of property 5 looked for before `[noci]`, so that a marked push run is _chromium_ and not _reduced_.
- **Why it is a problem:** such a regression would go unseen. It costs runner time and lets nothing untested through.
- **Required property:** a test fails when line 2 no longer comes before lines 3 and 4.
- **Whose:** the implementer's. It doesn't block.

### proof-2, tier C: a sentence of `test-architecture.md` includes the `records` job

- **Current text:** §Which run tests in which engines says of the four runs in its table: _"Every other job of the gate runs in each of them."_
- **Why it is a problem:** `records` is a job of the gate and runs in none of them. Property 1 says _every gate job except `records`_, and the `verify` job fails when `records` ran in such a run.
- **Required property:** the sentence says the same as property 1.
- **Whose:** the architect's, who wrote the text. It doesn't block.

## Evidence by property

| Property | Result | Evidence |
| --- | --- | --- |
| 1 | Holds | The `verify` job's script, run by the tests on given results in each mode: failed, cancelled, skipped, a job outside the mode, no mode |
| 2 | Holds, with proof-1 | The tests, and `ci-scope.ts` run against GitHub's API: `a489cdb6d` as a pull request is _full_, `main`'s head `9c69b0142` is _chromium_ as a push and _full_ as an entry of the queue, and a run started by hand is _full_ |
| 3 | Holds | The tests for both sides, and run 51844957437, _reduced_ after a run in _chromium_ mode |
| 4 | Holds | The tests for each path. In run 51960482129, `scope` succeeded and `firefox` and `webkit` started |
| 5 | Holds before the merge | The tests, and the push reading above, which found the queue's run 51879062224 on the same commit |
| 6 | Holds | Run 51841155137: the three legs of `system-deps` succeeded, and `firefox` and `webkit` were skipped |
| 7 to 11 | Hold, with proof-2 | The texts compared with the properties |
| 12 | Holds | The tests of `status` in each mode |

- **The two throwaway runs were read again from GitHub** and are as `throwaway-runs.txt` says. Since `3dfa74e80`, which they ran, only the time limits and one path in a comment have changed in the workflow and the scripts.
- **Tests run here, in a clone at `a489cdb6d`:** 137 of `.scripts/checks/` (`ci-scope` and `verify-workflow`) and 229 of `.scripts/coordinator/` pass. Formatting, lint and types passed in the `static` job of run 51960482129.

## Mutations

**Made in this review,** one at a time, with the 137 tests:

| Mutation | Result |
| --- | --- |
| A job that the run doesn't have counts as passed | Caught |
| Every conclusion but `failure` counts as passed | Caught |
| A run started by hand has no line of its own | Caught |
| The `verify` job ignores `scope`'s result | Caught |
| The `verify` job doesn't need `webkit` | Caught |
| `system-deps` runs in _full_ mode alone | Caught |
| Property 4's paths before `[noci]` | Survives: proof-1 |
| Property 5's full run before `[noci]` | Survives: proof-1 |
| The queue's run is _chromium_ when its commit already has a full run | Survives. The three engines have then passed on that commit, so nothing untested lands |
| `BASE_REF` isn't passed to `scope` | Survives. The run is then _full_, and run 51841155137 shows that it is passed |
| `system-deps` fetches Chromium's packages alone | Survives. #1127 asks for this witness on GitHub, and run 51841155137 gives it |
| The `verify` job has no `always()` | Survives. The unit doesn't change that line, and #1127 asks for no witness of it. Without it, a failed job would skip `verify`, which GitHub accepts as a passed check |

**Read from the implementer's record:** the 19 in [`mutations.txt`](../../ci-engines-1/checks/mutations.txt).

## Owed

- **Before the merge:** run 51960482129 passes.
- **When this report is pushed:** its run is _reduced_, which shows on GitHub the first order that proof-1 names.
- **After the merge, by the coordinator:** the queue's run of #1128 is _full_, and its push run on `main` is _chromium_.
