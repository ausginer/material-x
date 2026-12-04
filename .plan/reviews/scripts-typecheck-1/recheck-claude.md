# PR #498 — recheck of the root typecheck's feature proof

**Files read at:** `9126ff6fa`, the head of PR #498 (`repo/scripts-typecheck-1`), from `origin`, checked out detached in worktree h. The branch is unchanged. The [feature proof](feature-proof-claude.md) read `48239d0ce`.

**Subject:**

- the feature proof's reviewer-1: the recipe built the two Vite plugins twice;
- `690ae5c4b`: the plugin build line removed, the recipe's comment and the pull request's description corrected, and witnesses 4 and 5 in `checks/witnesses.txt`;
- `9126ff6fa`: the architect's correction of the plan's reading 5 and mechanism items 3 and 4, and the dated note on reading 7 in `checks/reading.txt`. `repo:RD-92` is unchanged.

**Verdict: accepted.** reviewer-1 is resolved, and #489's property 1 still holds. `verify` passes on the head. No new finding.

## Readings

All are in [`checks/recheck-runs.txt`](checks/recheck-runs.txt).

1. **From a clean state.** `just clean-build` removed core's, both plugins' declarations and the manifest. The recipe then exits 0 in 10.0 s, at a peak of 1606 MB for the process tree, and writes all of them again. The root `tsrs` starts at 8397 ms, after the last package check's last sample at 6528 ms, and peaks at 1005 MB.
2. **Each plugin is built once.** The package checks run 16 tasks. Their builds are box-quad, core, drag, tproc, both Vite plugins and size-limit-preset-rolldown. The recipe's remaining lines are `build:cem` and the `tsrs` check, so no line builds a plugin again.
3. **#489's witness, run by this recheck.** With a type error appended to `.scripts/finding.ts`, the recipe exits 2 at line 152, its `tsrs` line, and names `.scripts/finding.ts(381,14)`, TS2322. Restored, the recipe exits 0. The implementer's witness 5 names line 380, from a different text of the file. The feature proof's reading 2 named 381.

## reviewer-1

**Resolved.**

- **The recipe:** the plugin build line is gone. The comment says that the package checks build the six packages through `^build`, the plugins through their implicit dependencies, and that the next line writes the manifest.
- **The pull request's description** says the same.
- **The plan:** reading 5 names the implicit dependencies. Mechanism item 3 has the package checks build the six packages, and the recipe run `build:cem`. Its first bullet's _"about 20 s"_ is the plan's 15.7 s and 4.8 s together. Its second bullet says _"one of the six"_. Item 4's _"about 10 s"_ for the reduced run is the manifest's 6.7 s and the check's 2.8 s. The revision entry quotes what each said before.
- **`checks/reading.txt`:** the dated note corrects reading 7 and keeps the original.
- **`repo:RD-92` property 7** names no build, and is unchanged.

## `verify`

Run [47331322333](https://github.com/ausginer/material-x/actions/runs/47331322333) on `9126ff6fa`, a full run, passed. `scope`, `static`, `system-deps` (3), `chromium`, `firefox`, `webkit`, `docs`, `measurements` and `verify` passed. `records` and `deploy` were skipped. The run on `690ae5c4b`, 47330983712, was cancelled when the head was pushed.

`static`'s `just typecheck` step builds each plugin once, in the package checks, at 12:09:41. It then runs `build:cem` at 12:09:46 and `tsrs -p tsconfig.json --noEmit` at 12:09:47, and the step ends at 12:09:49. The plugin builds earlier and later in that job's log belong to the `lint` and `typecheck-declarations` steps.

## Scope

**Covered:** the change from `48239d0ce` to `9126ff6fa`; a run from a clean state; the task graph of the package checks; #489's witness; `verify` on the head.

**Not covered:** the type-error and missing-manifest mutations of the feature proof's readings 3 and 4, whose lines this change didn't touch; a reduced `verify` run.

**Left behind:** the build outputs in worktree h, which git ignores. Also the untracked `.plan/reviews/badge-1/` recheck files of #492, which aren't on `material-x/badge-1` yet. They are kept in place, with a copy in this session's scratch directory.
