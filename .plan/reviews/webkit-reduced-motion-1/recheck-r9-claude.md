# #660 (Fixes #655 r9): recheck of the merge with `main`

**Files read at `396b2457a`**, the head of `material-x/webkit-reduced-motion-1` and of #660 when the coordinator's task was sent, from `origin`, in slot d with a detached head, after `aube install` and `nx run-many -t build`. The remediation is `c86b19e31` (#657's row). `aa45a242f`, `fdbeddf24` and `396b2457a` merge `origin/main`, the last at `f5b0ee879`, which is `main`'s head and the merge base. So the pull request's merge commit has the same tree as `396b2457a`. The decisions are at `3a4aceb06`.

Written by the reviewer (Mx Reviewer D) on 2026-12-10, on the coordinator's task. My [r7 recheck](recheck-r7-claude.md) at `52a12aae5` and the [feature proof](feature-proof-claude.md) at `6051d76bf` are the earlier reviews.

**Governing records:** [#655](https://github.com/ausginer/material-x/issues/655) revision 9, read with `node .scripts/finding.ts 655 r9`. Amendment 9 returns #655 to revision 7's scope and moves revision 8's window to #671, so #660 owes revision 7's scope only. My r7 recheck held acceptance only for `reviewer-3`.

**Verdict: #660 is accepted at `396b2457a`.** `reviewer-3` is resolved, `verify` passes on this head, and no finding remains.

## Scope

- **Read:** `c86b19e31` in full. Every change to `reduced-motion.browser.test.ts` between `52a12aae5` and `396b2457a`: #657's row, and the two `mx-dialog` rows that `main` added to `CASES`. `useCore.ts` is unchanged since `52a12aae5`, and so is r7's row that connects an `mx-fab` again.
- **Ran,** in slot d at `396b2457a` ([readings](checks/r9-recheck.txt)):
  - `nx run-many -t build`: passes for 10 projects;
  - material-x's `just typecheck` and `just lint`: both pass;
  - `reduced-motion.browser.test.ts` in Chromium, unmutated, 1 run: 84 rows pass. A vitest run from slot c was running when it started. That can't produce a false pass.
- **Read from CI:** `verify` run [48533739558](https://github.com/ausginer/material-x/actions/runs/48533739558), `pull_request`, on `396b2457a`. Every job succeeds, and `records` and `deploy` are skipped. In its `firefox`, `webkit` and `chromium` jobs, `reduced-motion.browser.test.ts` passes 84 of 84, and none of its rows is skipped. The skipped files in Firefox and WebKit are other files.
- **Not run again:** the new row and its `no-401` mutation, and the feature proof's other witnesses and mutations. As r7's _Next_ said, they run again only if the merge changes `useCore.ts` or that row, and it changes neither. No mutation was repeated in any engine.
- **No baselines proposal is owed, so this recheck inspects none.** #660 has no `record-baselines` label. The branch's diff against `main` adds no image: the `mx-dialog` baselines come from `main`.

## The findings

### reviewer-3, tier C: `verify` fails, because the merge with `main` breaks a row from #657. Resolved

- **Row.** _"should animate nothing on ${name}’s host, with and without reduced motion"_ now has the body `async (c) => { … }`, and calls `durationsOf(c)` both times. Its expectations are unchanged: `hostMotion(reduced, host)` and `hostMotion(plain, host)` each equal `{}`. It calls no check. The 15 card rows and the 2 dialog rows bring the file from 67 rows to 84.
- **Required property, read against it:**

  | Required property | Reading |
  | --- | --- |
  | the branch contains `main` from #657 onwards | the merge base is `f5b0ee879`, `main`'s head |
  | the merged file typechecks and lints | `just typecheck` and `just lint` pass at `396b2457a`, and so does `verify`'s `static` |
  | #657's row keeps its expectations and calls no check | the row is as quoted above |
  | `verify` passes on the resulting head | run 48533739558 passes |

`reviewer-1` and `reviewer-2` were resolved at `7855cfb4e`, and nothing that they read has changed since.

## Next

- Arming #660 for merging is the coordinator's. #671 holds revision 8's window.
