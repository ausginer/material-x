# PR #727, the switch handle on spring motion: recheck of the feature proof

**Files were read at:** `d9d664ed8`, the head of `material-x/spring-switch-1` and of PR #727, in slot d. **Remediation reviewed:** `0096a1f6a...d9d664ed8`, the merge of #721's head `52fad3c55`. `git status` was clean before this record was written.

**Governing records:** [the feature proof](feature-proof-claude.md) of `9a428398d`, and its blocker. [`repo:RD-165`](../../decisions/RD-165.md).

**Lens:** feature proof, recheck. Every claim comes from my own reading or from a run I made.

**Verdict: #727 is accepted at `d9d664ed8`.**

- **The blocker is cleared.** `verify` run `48920185739` passed on `d9d664ed8`, `static` among its jobs. The affected files pass in its `chromium`, `firefox` and `webkit` jobs.
- **The merge brings the switch no regression.** It changes nothing in the switch, in `src/core/` or in the switch's rows. The affected files pass unmutated in Chromium.
- **No new findings.** The feature proof found no defect, and this merge doesn't touch what it read.

## Scope

- **Read:**
  - the merge `d9d664ed8`, whose parents are `0096a1f6a` and `52fad3c55`;
  - its diff from `0096a1f6a`;
  - the `static` job's result.
- **Ran, in slot d at `d9d664ed8`, after material-x's `just build`, with nothing else running:**
  - the feature proof's 49 affected files, unmutated, in Chromium. They gave 2944 passing rows and 12 skips ([`checks/recheck-unmutated-chromium.txt`](checks/recheck-unmutated-chromium.txt)).
  - The four rows more than at `9a428398d` are #721's new row in `list-item-press.spec.browser.test.ts`, _"should draw a --md-list-item-container-shape of 50% at every press value"_, once for each of the four item cases.
  - The feature proof says 11 skips, but its own record shows 12, so the skips haven't changed.
- **CI:** `verify` run `48920185739` on `d9d664ed8`, a `pull_request` run. Every job succeeded, `static` among them ([`checks/recheck-ci.txt`](checks/recheck-ci.txt)).
  - **`chromium`:** 358 files and 12409 passing rows, with 28 skips.
  - **`firefox`:** 251 files passed and 1 skipped, with 1 expected fail.
  - **`webkit`:** 250 files passed and 2 skipped, with 3 expected fails.
  - **The affected files pass in each job.** The exceptions are the files that their engine skips, as at `9a428398d`: `axe.browser` in Firefox and WebKit, and `forced-colors.spec.browser` in WebKit.
  - **Annotations:** the run's notices come from `loading-indicator.browser` and `shape.node`, outside the affected files.
- **Not rerun:** the feature proof's mutations. The merge changes no source or row that they mutate or that catches them.
- **Baselines:** the feature proof's reading stands. The merge changes nothing that a visual row draws, and `verify`'s `chromium` job passes `switch.visual` against the recorded images.

## The merge

- **It is the automatic merge.** `git merge-tree --write-tree 0096a1f6a 52fad3c55` gives `52ed05d73`, which is `d9d664ed8`'s tree, and `git show --cc d9d664ed8` shows no change.
- **What it brings, all of it #721's:**
  - `f695b6a21`'s renaming of my #721 probes to `.ts.txt`, which clears `static`. No `.ts` file is left under `.plan/reviews/spring-list-press-1/probes/`.
  - `RD-167`'s remediation in `src/list/press.runtime.ts`.
  - The rows of `list-item-press.spec.browser.test.ts`, with L-10's longhand check.
  - #721's records.
- **Nothing in the switch changes.** `git diff 0096a1f6a d9d664ed8` touches nothing under `src/switch/`, `src/core/` or `tests/switch/`. So the switch's press, `CheckableCore` and `usePress` are what the feature proof read.

## Findings

None. The recheck found no defect at `d9d664ed8`.

## Next

#727 is accepted at `d9d664ed8`, and this review leaves nothing open. When #726 and #727 meet, the one that lands second resolves `usePress`'s JSDoc in `press.ts` and `RD-164.md`, and that head owes a recheck of the resolution.
