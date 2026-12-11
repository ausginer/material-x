# #683's recheck of `reviewer-1`: the lockfile

The recheck of pull request #683 (`Fixes #678`), finding `reviewer-1` of the [feature proof](feature-proof-r2-claude.md) against #678 r2, which `affd7dfd6` recorded. **Files read at `204489123`**, the head of `repo/mdx-format-1` and of #683, from `origin`, in slot d with a detached head. The decisions are at `ad8e6d528`: [`repo:RD-158`](../../decisions/RD-158.md) and the [plan](../../mdx-format-1/plan.md). Written by Mx Reviewer B on 2026-12-10, on the coordinator's task. The proof is Mx Reviewer's, and accepted the unit at `781a6a6ab`.

The remedy is Mx Implementer B's:

- `492a2b5b1` merges `origin/main` at `525ab4306`;
- `204489123` makes `package-lock.json` `main`'s;
- the pull request's description changes its lockfile line.

**Verdict: `reviewer-1` is resolved, and #683 stays accepted at `204489123`.** `verify` [48588668481](https://github.com/ausginer/material-x/actions/runs/48588668481) passed on that head, every job.

## Scope

This recheck reads `reviewer-1` and the merge, and nothing else ([readings](checks/r2-recheck.txt)). It doesn't run #678 r2's witnesses again: the merge changes neither file that they read, and the root `fmt-check` and `lint` pass at the head.

- **Read:** `204489123`, and the diff of the merges against `781a6a6ab`'s base `f5b0ee879`. #683's description as it is now.
- **Ran,** at `204489123`:
  - `aube install --lockfile-only --prefer-offline` and `aube install`;
  - the root `aube exec just lint` and `aube exec just fmt-check`;
  - `git merge-tree` against `main` at `c52e80822`, which moved after the merge.
- **From CI:** `verify` 48588668481, `pull_request`, on `204489123`. Every job passes, and `records` and `deploy` are skipped.
- **Baselines:** no proposal, and none is needed. The pull request changes no source that a visual row draws.

## reviewer-1, tier C: the lockfile changes more than the description says. Resolved

- **The lockfile.** At `204489123`, `package-lock.json`, the root `package.json` and each `packages/*/package.json` are byte for byte `main`'s, at the merge base `525ab4306` and at `c52e80822`. `204489123` removes the 63 lines that the proof listed. Against the merge base, the pull request changes `.oxfmtrc.json`, the root `Justfile` and `shape.mdx` outside the records, and nothing else.
- **The install.** `aube install --lockfile-only --prefer-offline` finds the lockfile up to date and leaves it unchanged. `aube install` reports _"Already up to date"_.
- **The description.** It now says: _"`package.json` and `package-lock.json` are main's, so the pull request changes neither."_ That is accurate against `main`, which is the required property.

## The merge

- **What `main` brought.** Between `f5b0ee879` and `c52e80822`, `main` changes 144 files, and none is an `.mdx` file, a `Justfile`, `.oxfmtrc.json`, a `package.json` or `package-lock.json`. So the merge changes nothing that #678 r2's witnesses read, and adds no `.mdx` file outside the formatter's ignore. Any `.mdx` file that merges later, such as #673's `snackbar.mdx`, falls under `**/*.mdx` too.
- **The checks.** At `204489123`, the root `fmt-check` passes and names no `.mdx` file, and the root `lint` passes.
- **`main`'s two later commits.** The pull request merges cleanly with `main` at `c52e80822`. Those commits change `AGENTS.md`, and the FAB's and the list items' hover layers and their test.

## Next

- #678 (tier B) is the architect's to accept for closure, and #683 is the coordinator's to arm.
