# #730's recheck: the feature proof's repairs and the merge of `main`

The reviewer's recheck of pull request #730, for #728 r2, decisions at `cdce16588`, after the [feature proof](feature-proof-claude.md) at `7ca30cd15` didn't accept `f11ff24ce`. It reads branch `material-x/contents-springs-1` at **`cdce16588`**:

- `02a007486` repairs reviewer-1 and reviewer-2;
- `b63f51a16` merges `origin/main` at `b0e41a563`, which brings #713 and #727;
- `cdce16588` updates the [report](../../contents-springs-1/report.md), and changes only that record.

**Verdict: accepted at `cdce16588`.** Both findings are repaired. The merge keeps #727's behaviour and this unit's. The switch's press stays on its host, as `RD-165` and `RD-168` property 6 say. `RD-168` and #728 r2 still hold, and `verify` passes. I found no new finding.

- **`verify` run [49044802387](https://github.com/ausginer/material-x/actions/runs/49044802387) on `cdce16588` passes.** Each affected browser file, the switch's included, passes in the `chromium`, `firefox` and `webkit` jobs ([`checks/recheck-ci.txt`](checks/recheck-ci.txt)). `chromium` passed 374 files, with 12925 rows passing and 30 skipped. `firefox` passed 265 files, with 12 expected fails. `webkit` passed 264 files, with 3 expected fails.
- **Baselines: no proposal is owed.** The repair changes two test files, and the merge brings `main`'s own images. `verify`'s `chromium` job passes the visual rows.

## The repairs

- **reviewer-1 is repaired.** The #633 row now settles an `mx-list-button-item` in an `mx-sortable-list`, whose `:host` rule transitions `--_level`. The row changes `--_container-elevation` after a first style read. M8 removes the element's own read from `settleAnimations`. Under M8, the row fails in Chromium, Firefox and WebKit with `expected [ '--_level' ] to deeply equal []` ([`checks/recheck-mutations.txt`](checks/recheck-mutations.txt)). Its comment names the list item's `:host` transition, which is true at the head.
- **reviewer-2 is repaired.** `countDrawnSizes` sets `isRecording` after `await input()`. A size delivered while the input runs isn't counted, and becomes the size that the first counted delivery is compared with, as its JSDoc now says. So the window is the 40 frames that #728 states.
- **The witnesses still catch their mutations with the narrower window, in Firefox.** Under M1, witness 1 fails with 0 and 2 sizes. Under M2, witness 2 fails for the first and the last members. Under M3, witness 3 fails with 2 sizes. Unmutated, the three witness files pass in each engine's CI job.

## The merge

- **This unit's changes are unchanged by the merge,** except in the two files that both sides edit. I diffed this unit's changes before the merge (`315654595..02a007486`) with its changes after it (`b0e41a563..cdce16588`), leaving out `press.ts` and `switch.ts`, and the changed lines are identical.
- **`press.ts`:** the head's file is `main`'s, with this unit's `element` parameter, its `Spring` on `element`, and the JSDoc that names `element` and `RD-168` property 1. The JSDoc keeps #727's mention of the switch and of `repo:RD-165` properties 2 and 3. Nothing else of #727's `press.ts` changes.
- **`switch.ts`:** #727's call `usePress(this, activator, () => activator.disabled)` becomes `usePress(this, this, activator, () => activator.disabled)`. The press keeps its lifecycle and its spring on the switch's host, which has a box (`RD-168` property 6). The activator stays the target, as `RD-165` asks.
- **S1 moves the switch's press to its activator** (`usePress(this, activator, activator, …)`). It fails 22 rows of `switch-motion.browser`, `switch-press.browser` and `switch-press.spec.browser` in each of the three engines. So the rows hold the press on the host, and the head's call keeps it there.

## Scope

- **Read:** `02a007486`'s diff; the merge's result in `press.ts` and `switch.ts` against `b0e41a563`; `cdce16588`'s file list.
- **Runs, in slot f at `cdce16588`, one engine at a time with nothing else running:**
  - **The affected files unmutated, in Chromium:** the feature proof's 50 files and `tests/switch` without its visual file. 58 files gave 2525 passing rows ([`checks/recheck-unmutated-chromium.txt`](checks/recheck-unmutated-chromium.txt)).
  - **M8 and S1 in the three engines, and M1, M2 and M3 on the witness files in Firefox** ([`checks/recheck-mutations.txt`](checks/recheck-mutations.txt)).
- **Not repeated:** M4 to M7 of the feature proof. The repair and the merge change none of their mechanisms, and their rows pass at the head.
- **Not read:** #713's tabs, beyond their files passing in `verify`. They don't call `usePress`.

## Next

The coordinator may arm #730. #726 still changes `usePress`: whichever of the two lands second gives its calls the new `element` argument.
