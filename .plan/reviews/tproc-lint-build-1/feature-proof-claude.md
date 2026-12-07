# #606, tproc's lint builds tproc first: feature proof

**Files read at `08038bb8b`**, the head of `repo/tproc-lint-build-1` and of #606, from `origin`, detached in slot f. `08038bb8b` merges `origin/main` at `da853fbc0` (#596) into the repair at `4ea28faf8`.

Written by the reviewer on 2026-12-07.

**Governing records:** #601 r0, decisions at `42699a18c`. Also the implementer's [report](../../tproc-lint-build-1/tproc-lint-build-report.md), [witness](../../tproc-lint-build-1/probes/clean-tree.py) and [readings](../../tproc-lint-build-1/checks/clean-tree-after-596.txt).

**Verdict: no findings.** **#606 is accepted at `08038bb8b`.** `verify` run [47812234707](https://github.com/ausginer/material-x/actions/runs/47812234707) passed on `08038bb8b` in every job. Its `static` job ran `@ydinjs/tproc:build` before `@ydinjs/tproc:lint`, and lint passed for 11 projects. The unit changes no visual row, so it has no baselines proposal to inspect.

## The repair against #601

- **The change.** `packages/tproc/project.json` overrides `lint` and `lint:fix` with `dependsOn: ["^build", "build"]`, as drag's does. `nx.json`'s defaults give both `["^build"]`.
  - The override is a task edge to tproc's own `build`, so nx runs it before tproc's lint whatever else the run holds.
  - `build` doesn't depend on `lint`, so the edge makes no cycle.
- **The merge.** It kept #596's implicit dependencies and its `typecheck` override beside the two new targets.
- **Property 1 holds.** These runs used my own [script](probes/clean-lint.py) ([readings](checks/clean-lint.txt)). Each run comes after `just clean-build` and skips nx's cache.
  - `nx run @ydinjs/tproc:lint` exits 0. So does `lint:fix`, and it changes no file. tproc's build runs before each.
  - With either override narrowed back to `["^build"]`, that target exits 1 with #601's two `no-unsafe-member-access` errors at `tests/default/motion-effects.node.test.ts:52` and `:53`. No build of tproc runs.
  - This agrees with the implementer's readings before and after the merge.
- **Nothing else broken.**
  - From a clean tree, `core:lint` and `drag:lint` still pass, run alone.
  - tproc's `typecheck` passes alone from a clean tree after the merge. It builds tproc and the three plugins first, as #596's ruling requires.
  - Of the other packages, only core, drag and macros have a file that names their own package path. drag's targets already build drag, and core's is a JSDoc example in a generated `.d.ts`. core's lint passes above. #601's _Evidence_ names a transcript at `85bb905cc` that ran each project's `lint` and `lint:fix` alone from a clean tree, and only tproc's failed. macros wasn't read again here.

## Scope

- **Covered:**
  - The delta `da853fbc0..08038bb8b`.
  - #601's property 1 and its witness, with one mutation per target.
  - tproc's `typecheck` after the merge.
  - `verify` on the head.
- **Not covered:** a run of `just lint` from a clean tree with every project. The edge is the task graph's, and the `static` job ran `just lint`.

## Routing

- **The coordinator:** #606 is accepted at `08038bb8b`. A head that adds only records keeps the acceptance. #601 is closed by the merge.
