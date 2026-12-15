# PR #725 — recheck of its merge of main at `c15fdd80d`

**Files read at:** `c15fdd80d`, the head of PR #725 (`material-x/actions-lift-1`, base `main`), from `origin`, checked out detached in slot e. The head didn't change during the recheck. Slot e was used read-only, and each mutation was reverted after its run.

**Subject:** the merge commit `c15fdd80d` alone.

- Its first parent, `369297036`, is the [feature proof](feature-proof-claude.md)'s `5867dbc22`, which accepted #725 at `79c834b86`, cleanly merged with #721's branch at `8544a03b6`.
- Its second parent is `origin/main` at `315654595`, the squash merge of #721, whose final head was `608767ad6`.
- #721's three commits after `8544a03b6` are its recheck, L-10's longhand check (`52fad3c55`) and its second recheck.

The governing rule is [`agent-workflow.md` §Stacks](../../../.agents/docs/agent-workflow.md#stacks), step 3.

What must hold: #725's diff against `main` is its own change, nothing of #721 is lost or reverted, and the accepted properties still hold at the head.

The browsers are Playwright's Chromium, Firefox and WebKit, headless, on Linux. Readings: [`checks/merge-recheck.txt`](checks/merge-recheck.txt).

**Verdict: #725 is accepted at `c15fdd80d`.** #725's diff against `main` is its 13 files. In each one, the diff equals #725's diff before the merge, and in source and tests it equals the diff that the feature proof accepted. #721's later changes, L-10's longhand check and the report's remediation section, are at the head as on `main`. #725's two mechanism mutations and #721's W2 fail the same rows in the three engines as they did on each branch. `verify` passes on the head. The recheck raises no finding.

## `verify`

Run [49037197350](https://github.com/ausginer/material-x/actions/runs/49037197350) on `c15fdd80d` (`pull_request`) **passed**. `scope`, `static`, `system-deps` (3), `measurements`, `docs`, `chromium`, `firefox` and `webkit` passed, and `records` and `deploy` were skipped.

- **`chromium`:** 363 files passed. 12659 tests passed and 30 were skipped.
- **`firefox`:** 256 files passed and 1 was skipped. 9915 tests passed, 12 were expected fails and 429 were skipped.
- **`webkit`:** 255 files passed and 2 were skipped. 9672 tests passed, 3 were expected fails and 681 were skipped.
- **The affected files pass in `firefox` and `webkit`:**
  - `tests/list/`, with `sortable-list.browser` (236, 14 skipped) and `list-item-press.spec.browser` (39);
  - `reduced-motion`, `private-properties` and `core/elevation.spec`;
  - `forced-colors.spec` in Firefox. In WebKit it is skipped as a whole, by its own engine condition, as in the feature proof.

## Readings

1. **What the merge resolves by hand.** `git show --remerge-diff c15fdd80d` lists the three files that the implementer names, and every other file is git's automatic merge. Each resolution follows §Stacks step 3:
   - **`.plan/spring-list-press-1/report.md`** takes `main`'s text in both hunks. One is the W2 paragraph, which #721 rewrote after `8544a03b6`. The other is the section _Remediation of the recheck_, which #721 added. Both are #721's changes, and the file isn't in #725's diff.
   - **`interactive-box.styles.css`** keeps #725's comment and its `--_level var(--_drag-duration, 0s) var(--_drag-easing, ease)` entry. The corner transitions that follow it are `main`'s, unchanged. #721 didn't change the sheet after `8544a03b6`, so the hunk is #725's alone.
   - **`list-item-press.spec.browser.test.ts`:** L-10's two hunks take `main`'s longhand check (`52fad3c55`). L-13's two hunks keep #725's version, which drops any `--_level` entry and then requires exactly the two corner transitions with the corner's duration and easing. #721 didn't change L-13 after `8544a03b6`. So #725's L-13 replaces the same text on `main` as on the branch, and loses nothing that #721 added.

2. **#725's diff against `main` is its own change.** `git diff 315654595 c15fdd80d` has 13 files, with 380 insertions and 10 deletions. That is the same set and size as `8544a03b6..369297036`. In each file, the changed lines equal those of the diff before the merge. In the sheet, the two test files and `.plan/actions-lift-1/`, they also equal those of `49256110c...79c834b86`, the diff that the feature proof accepted. The other five files are the feature proof's record. Nothing of #721 appears in the diff, so nothing of #721 is reverted. Main's other changes (#704, #717, #718, #719, #724) are at the head as on `main`.

3. **The affected files, unmutated, in Chromium (local).** The feature proof's set is `tests/list/`, `reduced-motion`, `private-properties`, `core/elevation.spec` and `forced-colors.spec`. At the head, 18 files pass, 1499 rows, where the feature proof had 1491 at `79c834b86`.

4. **The properties still hold, in the three engines.** [Script](checks/merge-recheck-mutations.sh.txt), [output](checks/merge-recheck-mutations.txt).

   | Mutation | Property | Rows | Chromium | Firefox | WebKit |
   | --- | --- | --- | --- | --- | --- |
   | M1 no `--_level` entry | #723 r1 property 1 | the two witness rows | 2 failed | 2 failed | 2 failed |
   | M2 no fallbacks on the drag pair | `repo:RD-164` property 5, in an `mx-list` | `list-item-press.spec.browser` | 4 failed | 4 failed | 4 failed |
   | W2 `border-radius` kept in both rules (#721's) | `repo:RD-164` property 5 | `list-item-press.spec.browser` | 16 failed | 8 failed | 16 failed |
   - **M1 and M2** fail the same rows as in the feature proof, in each engine. M1 removes property 1's mechanism. M2 fails L-10 and L-13 for the two items with `actions`.
   - **W2 is #721's.** It counts as #721's interaction with #725's sheet, because #725 changes the declaration that W2 mutates. Its counts are those of #721's [_Remediation of the recheck_](../../spring-list-press-1/report.md#remediation-of-the-recheck): Chromium and WebKit fail 16 rows (L-1, L-2 without `actions`, L-10 and L-13), and Firefox fails 8 (L-10 and L-13). L-10, as merged from `main`, fails for each of the four items in each engine with #725's `--_level` entry in place.

   **Repeated in the three engines:** M1, M2 and W2. **Read from the feature proof's record:** M3 and M4. They mutate the same `--_level` entry's timing, which the merge doesn't change, and their witness rows pass on the head in `verify`'s three engines.

5. **Baselines.** No proposal is recorded at the head, and the pull request has no `record-baselines` label. The merge changes no visual row's drawing beyond `main`'s, and `verify`'s `chromium` job passes every visual file against the committed images, `forced-colors.visual` among them. The feature proof's reason that the unit owes no proposal still holds. So no `baselines` pass ran.

## Findings

None.

## Scope

**Covered:** the merge's three resolutions against git's automatic merge and §Stacks step 3; #721's commits after `8544a03b6`; #725's diff against `main`, file by file, against its diff before the merge and against the accepted diff; the affected files in Chromium locally; M1, M2 and W2 in the three engines; `verify` on the head.

**Not covered:** #725's content beyond what the merge touches, which the feature proof accepted at `79c834b86`; #721 and main's other units, which were reviewed on their own pull requests; M3 and M4, read from the feature proof.

## Handoff

- **Reviewed:** `c15fdd80d`. `verify` run 49037197350 passed.
- **#725:** accepted at `c15fdd80d`, with no finding.
- **Next:** #723 r1 is tier A, so it still needs the architect's closure acceptance, as the feature proof says. Arming #725 is the coordinator's.
