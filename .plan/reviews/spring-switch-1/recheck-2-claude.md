# PR #727, the switch handle on spring motion: second recheck, the merge of main

**Files were read at:** `b4237683d`, the head of `material-x/spring-switch-1` and of PR #727, in slot f. **Remediation reviewed:** `1ce46e44c...b4237683d`, the merge of `origin/main` at `315654595`, which is #721's squash merge. `git status` was clean before this record was written.

**Governing records:** [the feature proof](feature-proof-claude.md), [the first recheck](recheck-claude.md), which accepted #727 at `d9d664ed8`, and [`repo:RD-165`](../../decisions/RD-165.md). The merge follows [agent-workflow.md §Stacks](../../../.agents/docs/agent-workflow.md#stacks).

**Lens:** feature proof, recheck, limited to the merge of main. Every claim comes from my own reading or from a run I made.

**Verdict: #727 is not yet accepted at `b4237683d`. The merge is correct and the accepted properties still hold. Acceptance waits only on `verify`.**

- **#727's diff against main is its own change, and nothing of #721 is lost or reverted.** `git diff 315654595 b4237683d` is byte-identical to `git diff 52fad3c55 1ce46e44c`, the diff that the first recheck accepted against #721's head.
- **The accepted properties still hold.** The 49 affected files pass unmutated in Chromium at the head. They pass in `verify`'s `chromium`, `firefox` and `webkit` jobs too.
- **`verify` run [`49036019941`](https://github.com/ausginer/material-x/actions/runs/49036019941) failed on `b4237683d`.** Its one failing job is `docs`, whose smoke test failed on the top app bar's docs page, outside #727 ([below](#ci)). Nothing is accepted until `verify` passes on the head, so this gate stays open.
- **No findings.**

## Scope

- **Read:**
  - the merge `b4237683d`, whose parents are `1ce46e44c` and `315654595`;
  - its diff from each parent;
  - the two files that the implementer reports as conflicts;
  - `verify`'s jobs and logs on the head.
- **Ran, in slot f at `b4237683d`, after `aube install` and the root `just build`, with nothing else running:**
  - the feature proof's 49 affected files, unmutated, in Chromium: 2954 passing rows and 12 skips ([`checks/recheck-2-unmutated-chromium.txt`](checks/recheck-2-unmutated-chromium.txt));
  - `just docs-build` and `just docs-smoke`: 280 of 280 pages passed.
- **Not rerun:** the feature proof's mutations. Those mutations change source in the switch, `CheckableCore` and `press.ts`, and the files that they mutate are identical at `1ce46e44c` and at the head.
- **Baselines:** no proposal is recorded at `b4237683d`, and the merge adds none of #727's own. The feature proof's reading stands: the run that it read proposed no image. #727's diff against main changes no screenshot, and `verify`'s `chromium` job passes `switch.visual`'s 10 rows against the recorded images.

## The merge

- **#727's diff is unchanged.**
  - `git diff 315654595 b4237683d` and `git diff 52fad3c55 1ce46e44c` are the same text.
  - They have the same `git patch-id --stable`, `e0e3f45d5`.
  - Each has 33 files, with 2850 insertions and 47 deletions.
  - So the pull request's diff against main is exactly what the feature proof and the first recheck read.
- **Nothing of #721 is lost or reverted.**
  - Outside those 33 files, the head equals main.
  - Main's two conflicted files, `.plan/spring-motion-1/spring-motion-plan.md` and `packages/material-x/src/core/animations/press/press.ts`, are identical at `315654595` and at `52fad3c55`: `git diff 52fad3c55 315654595` on the two paths is empty.
  - Both files at the head equal `1ce46e44c`'s. So keeping #727's text in them keeps #721's change under #727's own, as §Stacks step 3 says.
- **`52fad3c55` and #721's final head `608767ad6` differ only in #721's second-recheck records.** `git diff 52fad3c55 608767ad6` has three files under `.plan/reviews/spring-list-press-1/`.
- **What the merge brings beyond #721 is main's.** The main commits that #721's branch didn't hold arrive here: the tooltip, the site's spec pages, the macros' optimizer lookup and their records. None of it touches `src/switch/`, `src/core/elements/`, `src/core/animations/press/` or `tests/switch/`.
  - Of the source files new to #727, `ButtonCore.ts`, `FABCore.ts`, `navigation-item.ts`, `search-bar.ts` and the tooltip use `src/core/utils/nativeElements.ts`. The switch does not.
  - Four affected files gain main's rows: `axe.browser` (146 to 149), `button/press.spec.browser` (67 to 70), `private-properties.browser` (56 to 58) and `reduced-motion.browser` (92 to 94). These 10 rows account for the difference between 2954 now and 2944 at `d9d664ed8`.

## CI

[`checks/recheck-2-ci.txt`](checks/recheck-2-ci.txt) holds the run's jobs, the `docs` failure and the affected files' lines from each engine.

- **`chromium`:** 367 files and 12688 passing rows, with 30 skips. The 49 affected files pass, the four `*.node.test.ts` among them.
- **`firefox`:** 259 files passed and 1 skipped, with 12 expected fails. The affected browser files pass. `axe.browser` is skipped in this engine, as at `d9d664ed8`.
- **`webkit`:** 258 files passed and 2 skipped, with 3 expected fails. The affected browser files pass. `axe.browser` and `forced-colors.spec.browser` are skipped in this engine, as at `d9d664ed8`.
- **The expected fails are main's.** Main's push run `48927383326` on `315654595` has the same counts: 12 in Firefox and 3 in WebKit.
- **`static` and `measurements` pass.**
- **`docs` fails in `just docs-smoke`.** The smoke test logged _"FAIL docs top-app-bar--docs"_ and _"request failed: …iframe.html?viewMode=story&id=top-app-bar--scrolling-page (net::ERR_ABORTED)"_, and 279 of 280 pages passed.
  - #727 changes no top app bar file, and `switch.mdx` is its only docs change.
  - `docs` passes on main's push run of `315654595`.
  - The same failure, on the same page and request, is named in [the macros feature proof](../macros-1/feature-proof-claude.md) for a unit that changed no docs.
  - My `docs-smoke` at the head passed all 280 pages.
  - So this record names the failure and doesn't report it as #727's.
- **`verify` concludes `failure`.** #727 isn't accepted until a `verify` run passes on its head.

## Limits

- **My first Chromium run after material-x's `just build` failed 57 rows** in `reduced-motion.browser`, `reduced-motion.node` and `switch-motion.browser`.
  - The cause was slot f's built prerequisites. `@ydinjs/vite-custom-element-assets` and `@ydinjs/macros` were built on 2026-12-07, before #692 added `motion.ts` on 2026-12-10. So the built sheets carried no reduced-motion multiplier, and `reduced-motion.node` found none.
  - The root `just build` rebuilt them. The three files then passed, and so did the full run above.
  - CI builds from a clean checkout and passes these files in all three engines.
- **This recheck covers the merge only.** It inherits the feature proof's and the first recheck's mutations, reading and baselines verdict.

## Findings

None. The recheck found no defect at `b4237683d`.

## Next

#727's acceptance waits on one thing: a `verify` run that passes on its head. That can be a rerun of run `49036019941`'s failed `docs` job, or a run on a later commit that changes only records. Once it passes, #727 is accepted at `b4237683d` with no further review.
