# #1058, a wavy circular progress indicator after two changes in one frame: feature proof

**Files were read at:** `75d4b9114`, the head of `material-x/circular-wave-2` (#1064). The code is `4009d6d8e`'s, and the commit after it changes only records. **Change reviewed:** against its base `4e34f649e`.

**Governing records:** #1058 r2, [`repo:RD-129`](../../decisions/RD-129.md) with its ruling of 2026-12-24, `repo:RD-88` property 4, and the unit's [record](../../circular-wave-2/README.md).

**Lens:** feature proof.

**Verdict: accepted at `75d4b9114`.** #1058's properties 1 to 4 hold, and `verify` passes on that head. One finding, `proof-1`, is about a number in the pull request's description. It blocks nothing.

## Scope

- **Read:** the whole diff, the indicator's source and template, its test files, the ruling, `CONTRIBUTING.md`'s _Shadow tree structure_, `repo:RD-136` property 11 and the element's plan.
- **Ran locally, one engine at a time** ([readings](checks/feature-proof.txt)):
  - the affected files, unmutated, in Chromium: 8 files, 408 rows, all pass;
  - four mutations in the three engines;
  - my own probe in the three engines, [without](probes/review-1064.browser.test.ts.txt) and [with](probes/review-1064-reduced.browser.test.ts.txt) reduced motion;
  - the unit's own probe: property 4's 300 rounds in Firefox, with the repair and without it, and its later-frame readings in the three engines;
  - the sizes of the base and of the head, built in one tree.
- **From CI:** [run 51608589701](https://github.com/ausginer/material-x/actions/runs/51608589701) on `75d4b9114` passes in every job that ran. The affected files pass in its `firefox` and `webkit` jobs, and `static` has the lint and the typecheck. `axe.browser.test.ts` is skipped in both, and passes locally in Chromium.
- **Baselines:** the unit records no proposal and changes no drawing at rest, so no inspection is owed. The visual rows are CI's.
- **Not covered:** Safari itself, and the third change during the second, which is #1065's.

## The properties

| #1058 | Reading |
| --- | --- |
| 1, the wave | Holds in the three engines. Its three rows fail without the repair in Chromium and Firefox |
| 2, the ring | Holds in the three engines. Its row fails in Chromium and Firefox when the wave wins every tie |
| 3, a change in a later frame | Holds. The troughs at ten steps are the same with the repair and without it, in each engine |
| 4, the rows of _amplitude's change_ | Holds. 197 of 300 rounds in Firefox tied, and none read the flat arc. Without the repair, 103 of 300 tied, and all 103 read it |

**The probe reads sequences that the rows don't have.** Each round makes one to five changes in one task: of the value, of `wavy`, and of the element's place in the document, some with a microtask between them, after a wait of none, one or two frames, or 120 ms.

- 160 rounds in each engine end in the shape that is due. Without the repair, 28 of the 160 end flat in Chromium, and none in WebKit.
- 100 rounds in each engine under reduced motion end in the shape that is due.
- An indicator that is taken out, changed and put back on a running clock keeps the right shape for the 2.3 s that the probe reads.

## The mutations

All four were repeated in the three engines, and none is read from the implementer's record. The numbers are failed rows of `circular-progress-indicator.browser.test.ts`.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1. No `append` | 3 | 3 | 0 |
| M2. The wave's `<animate>` is always moved to the end | 1 | 1 | 1 |
| M3. No reading of reduced motion | 2 | 2 | 2 |
| M4. Every change takes 1 ms | 3 | 3 | 3 |

- **M1 passes in WebKit, and the contract says why:** its clock moves within a frame, so no two changes tie.
- **M2 fails another row in WebKit,** _should start a change back from the current wave_, because it moves the `<animate>` that still runs. The repair moves only the one that it begins.

## The rulings

- **The disable of `ydin/no-added-nodes` is what the ruling allows:** one line, one rule, with its reason. It is the package's only one. Both elements stay in the template under the arc's path, so `repo:RD-129` property 1 and `CONTRIBUTING.md`'s rule hold.
- **#1065 is separate.** The jump that it describes is the same with the repair and without it.

## The size

**The 73 bytes aren't the change's own.** The line adds 12 bytes to the minified bundle.

| Row                  | Base   | Head   | Change |
| -------------------- | ------ | ------ | ------ |
| The entry, Brotli    | 3753   | 3768   | +15    |
| `complete`, minified | 362099 | 362111 | +12    |
| `complete`, gzip     | 79248  | 79255  | +7     |
| `complete`, Brotli   | 56856  | 56761  | −95    |

CI's size report on the pull request has the same Brotli numbers. In a bundle of this size, Brotli's result moves by more than the change: one space at 19 other places of the base's bundle moves it by −8 to −118 bytes, and the same call there by −132 to +59.

## Findings

### proof-1 (tier C): the description's numbers for `complete` come from another branch's core

- **Current behavior:** #1064's description says that `complete` goes from 56799 B to 56872 B. At its base and its head it goes from 56856 B to 56761 B, here and in CI.
- **Why it is a problem:** it reports a growth of the whole package that the change doesn't cause.
- **Evidence:** the built `packages/core/utils/spring.js` in the implementer's worktree isn't the one that this branch's source builds. It has a getter and a method that the branch doesn't have, and the worktree was on `core/springs-together-1` before. A bundle over that build, without the repair, is 56799 B.
- **Required property:** the size that the description gives for `complete` is one that the branch's own source gives. The entry's numbers are right.

## Recheck after the merge of `main`, 2026-12-25

**Files were read at:** `182957953`, the merge of `8bbc48fc7` into `5c982c3b3`. **Scope:** the merge alone, against the four conditions of the [acceptance](https://github.com/ausginer/material-x/issues/1058#issuecomment-8038296791).

**Verdict: the merge is accepted at `182957953`.** The four conditions hold, and the recheck has no new finding.

| Condition | Reading |
| --- | --- |
| 1, the move | Holds. [`useArcShape`](../../../packages/material-x/src/progress-indicator/hooks/useArcShape.ts) appends the `<animate>` that it begins just before `beginElement()`, with the comment and the one-line disable unchanged |
| 2, the documentation | Holds. The function has this branch's text on the time before the connection, and #1009's sentence is gone |
| 3, the witness | Holds. Without the move, the three rows of property 1 fail in Chromium, and the other 52 rows of the file pass |
| 4, `verify` | Holds. [Run 51791655074](https://github.com/ausginer/material-x/actions/runs/51791655074) passes on `182957953`, with its `chromium`, `firefox` and `webkit` jobs. This recheck's commit after it changes only records |

**What the merge changed by hand,** read by making the merge again and comparing: the conflict in `circular-progress-indicator.ts`, which takes `main`'s side whole, the hook, and the unit's record. In `src/` of the whole package, the branch differs from `main` only in the hook. Its tests are the ones accepted at `75d4b9114`.

**Ran locally, one engine at a time** ([readings](checks/recheck-merge.txt)):

- The affected files, unmutated, in Chromium: 10 files, 414 rows, all pass. Firefox and WebKit are read from the run above, where the affected files pass. `axe.browser.test.ts` is skipped in both.
- M1 and M2 on the merged code, in the three engines. They fail the same rows as before the merge: M1 fails 3, 3 and 0, and M2 fails 1, 1 and 1, in Chromium, Firefox and WebKit.
- This review's probe in the three engines, with and without reduced motion: no wrong shape in 160 and 100 rounds. Without the move, 26 of the 160 are wrong in Chromium.

**Not repeated:** M3 and M4, because the merge changes neither line, and the 300 rounds of property 4 in Firefox. No mutation is read from the implementer's record. The merge adds no baselines proposal, so no inspection is owed.

**`proof-1` is closed:** the description has had the review's numbers since the acceptance. They are the sizes before the merge. On the merged base, CI reads 3773 B to 3772 B for the entry and 57488 B to 57396 B for `complete`.
