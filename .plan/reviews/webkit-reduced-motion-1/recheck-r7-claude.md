# #660 (Fixes #655 r7): recheck

**Files read at `7855cfb4e`**, the head of `material-x/webkit-reduced-motion-1` and of #660 when the coordinator's task was sent, from `origin`, in slot d with a detached head, after `nx run-many -t build`. The remediation is `18db5bc62` (the row and the comment) and `7855cfb4e` (the implementer's record). The decisions are at `3a4aceb06`. I also read the pull request's merge commit `e1cce42b8`, which `verify` checks out.

Written by the reviewer (Mx Reviewer D) on 2026-12-09, on the coordinator's task. The [feature proof](feature-proof-claude.md) at `6051d76bf` is mine.

**Governing records:** [#655](https://github.com/ausginer/material-x/issues/655) revision 7, read with `node .scripts/finding.ts 655 r7`, and its amendment 7, which rules my `reviewer-1` and `reviewer-2`. The implementer's [report](../../webkit-reduced-motion-1/webkit-reduced-motion-report.md), §_#655 r7_, with [`checks/r7-readings.txt`](../../webkit-reduced-motion-1/checks/r7-readings.txt).

**Verdict: #660 is not accepted at `7855cfb4e`, because `verify` fails there (`reviewer-3`).** The remediation itself meets r7:

- the new row and its mutation read as r7 requires, in the three engines;
- the comment on #401 meets r7's wording.

So `reviewer-1` and `reviewer-2` are resolved. The failure is a merge conflict with `main` that git doesn't report. #657, merged after this branch's base, added a row that passes `context` to `durationsOf`. This branch removed that parameter, so the pull request's merge commit doesn't typecheck or lint.

- **`verify` run [48310467032](https://github.com/ausginer/material-x/actions/runs/48310467032) on `7855cfb4e`:** its `static` job failed in `aube exec just lint`, in material-x, at `tests/reduced-motion.browser.test.ts:769` (four `no-unsafe-call` and `no-unsafe-member-access` errors). Its `chromium`, `firefox` and `webkit` jobs were still running when this recheck was written. Locally, at `e1cce42b8`, I got the same lint errors, and `just typecheck` fails on the same row ([reading](checks/r7-recheck.txt)).
- **No baselines proposal is owed, so this recheck inspects none.** #660 has no `record-baselines` label, and the remediation changes a test and a comment.

## Scope

- **Read:** `18db5bc62` in full, and r7's property 3 and amendment 7. At `e1cce42b8`, I read the row from #657 that fails.
- **Ran,** in slot d at `7855cfb4e`, one engine at a time, with the feature proof's [run script](probes/run.sh.txt) and [mutations](probes/mutate.py.txt) ([batch](probes/r7-batch.sh.txt), [readings](checks/r7-recheck.txt)):
  - `reduced-motion.browser.test.ts` in Chromium: 67 rows pass;
  - the new row alone, unmutated, 3 runs in each engine;
  - `no-401` on the new row, 3 runs in each engine;
  - material-x's `just lint`, `just typecheck` and `size-limit --json`;
  - at the merge commit `e1cce42b8`, material-x's `just lint` and `just typecheck`.
- **Not run again:** the feature proof's other witnesses and mutations. The remediation doesn't change the code they read. The comment is the only change to `useCore.ts`, and `complete` still reads 45,733 B.

## The findings

### reviewer-1, tier B: #401's insertion and deletion unwitnessed under the change sheet. Resolved

- **Row.** _"should take no time for an mx-fab removed without reduced motion and connected again under it (#401)"_ draws an `mx-fab` without the setting, removes it and keeps it, turns the setting on, appends the same element, and reads `--_motion` as `0` on its host. It calls no check. That is r7 property 3's new witness, step by step.
- **Readings:**

  |  | WebKit | Firefox | Chromium |
  | --- | --- | --- | --- |
  | unmutated | passes 3 of 3 | passes 3 of 3 | passes 3 of 3 |
  | `no-401`: `insertRule` and `deleteRule` removed, the change sheet kept | **fails 3 of 3**, `''` for `'0'` | **fails 3 of 3**, `''` for `'0'` | passes 3 of 3 |

  This is what r7 requires. It matches the implementer's reading and my feature proof's probe. No other vitest ran during the six `no-401` runs. Four unmutated runs had one running during them, and each of those passed.

### reviewer-2, tier B: Firefox needs #401's mechanism. Resolved

`useCore.ts`'s comment now says: _"WebKit and Firefox keep the result of an adopted sheet's `@media` rule from before a change of reduced motion for a shadow root that is alive and disconnected at the change, and connected again afterwards (#401). Such a root still adopts the change sheet from before the change."_ It adds that a rule inserted into `hostSheet` and deleted _"reaches every live root, a disconnected one included"_. r7 asks that the comment say why the insertion and deletion stay, and not name WebKit as the only engine that needs them. It does both. The row above fails in Firefox without them. Amendment 7 rules that this resolves `reviewer-2` without a finding of its own.

The comment no longer describes #401's first case: a new root connected after a change while no connected root adopted the sheet. Under r7, the change sheet covers a new root, and the comment's second paragraph says so. So that isn't a finding.

### reviewer-3, tier C: `verify` fails, because the merge with `main` breaks a row from #657

- **Current behavior.**
  - #657 (`30bb82ca9` on `main`) added _"should animate nothing on ${name}’s host, with and without reduced motion"_ to `reduced-motion.browser.test.ts`. Its body is `async (c, context) => { … await durationsOf(c, context); … }`.
  - At `6051d76bf`, this branch changed `eachRow`'s body to `(row) => Promise<void>`, and `durationsOf` to take one argument.
  - git merges the two without a conflict. In the merge commit `e1cce42b8`, `c` and `context` are implicitly `any`, and `durationsOf(c, context)` passes 2 arguments where it expects 1. So material-x's `just typecheck` fails (TS7006 and TS2554), and its `just lint` reports four unsafe calls and member accesses at line 769.
  - `static` fails in `verify` 48310467032. The branch's own tree typechecks and lints cleanly, because it doesn't have #657.
- **Why it is a problem.** Nothing is accepted until `verify` passes on its head (`repo:RD-15`). The pull request's merge would put a file that doesn't typecheck on `main`. No consumer sees it.
- **Evidence.** [Readings](checks/r7-recheck.txt), last block, and the `static` job of 48310467032.
- **Required property.** The branch contains `main` from #657 onwards, and its `reduced-motion.browser.test.ts`, merged, typechecks and lints. #657's row keeps its expectations and calls no check. `verify` passes on the resulting head.

## Next

- `reviewer-3` is the implementer's. A recheck reads the merge of `main`, #657's row as merged, and `verify` on that head. It runs the new row and `no-401` again only if the merge changes `useCore.ts` or that row.
- When `verify` passes on such a head and nothing else changes, I expect to accept it. Arming it is the coordinator's.
