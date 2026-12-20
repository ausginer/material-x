# #878 (Closes #853), the extended FAB's directions: third recheck of the feature proof

**Files read at `ba1cade58`**, the head of `repo/site-fab-directions-1` and of #878, in slot k. The repair `68291d87b..ba1cade58` is read against `recheck-1` of the [second recheck](directions-feature-proof-recheck-2-claude.md) at `6852e3ae5`, and the merge of `main` at `68291d87b`. Written by the reviewer on 2026-12-20, on the coordinator's task.

**Governing records:** [#853](https://github.com/ausginer/material-x/issues/853) r3, read with `node .scripts/finding.ts 853 r3`, and the decision at `ad69f7f7e`: [`repo:RD-191`](../../decisions/RD-191.md) properties 2 and 3, which don't change. The [plan](../../site-owner-findings-1/site-owner-findings-plan.md)'s _The directions' second recheck_, which reads property 3 from a pointer's state over the FAB and says what this recheck reads. The implementer's [report](../../site-owner-findings-1/directions-report.md), _Second repair of the recheck_, and its [transcript](../../site-owner-findings-1/checks/directions-recheck-2-repair.txt).

**Verdict: accepted at `ba1cade58`.** `recheck-1` is closed in each of its sequences: a press beside the FAB, a press on it that slips off and back, and a press on it released outside, in Chromium, Firefox and WebKit and for the three FABs. #853 r3's rows pass: the pens' rows in Chromium, and the others in the three engines, locally and in `verify`. Each mutation that the ruling names fails its rows in its engines. The merge of `main` keeps both sides. `verify` [50617239566](https://github.com/ausginer/material-x/actions/runs/50617239566) passed on this head. No finding is open.

| Finding | Tier | Whose |
| ------- | ---- | ----- |
| None    |      |       |

## Scope

- **Read:** the diff `68291d87b..ba1cade58` of `packages/site`: `unfolding.ts` (no press is kept, and every `pointerup` over the FAB reads its pointer as one that hovers) and #853's describe in `components.node.test.ts` (`RELEASES`, `holdOver` and the row of a mouse released over a button, at 120s). Also the merge `68291d87b`, the report's section, its transcript, the plan's ruling, and #853 r3 with its amendments.
- **The merge.** `68291d87b` merges `main` at `687fd89a5` into `ad69f7f7e`. Each of the 80 files that only `main` changed since the merge base `ac951dbd1` is `main`'s, and each of the 34 that only the branch changed is the branch's. In `components.node.test.ts`, the merge removes no line of either parent: #853's describe and #851's are both kept. `[name].astro` differs from `main` by exactly the branch's lines, and `components.styles.css` removes no line of `main`. In the plan, the merge differs from `main` only in the status line, which names unit 4's second recheck, unit 1's #861 and unit 2's ruling, and differs from the branch only by `main`'s _Unit 2's ruling_ and its sentence in R7.
- **From CI:** `verify` run [50617239566](https://github.com/ausginer/material-x/actions/runs/50617239566) on `ba1cade58`. Every job passed, except `records` and `deploy`, which were skipped. It is a `pull_request` run, so it tests the head merged with `main` as it was when the run started, and `components.node.test.ts` reads 143 rows there: in `chromium` all pass, and in `firefox` and `webkit` 141 pass and the pens' two rows are skipped. #853's describe passes in each, 7 rows. #878 is `MERGEABLE`.
- **The affected files:** `components.node.test.ts`, the one row file that the repair changes and the file that tests the component pages.
- **Ran locally,** one engine at a time ([transcript](checks/directions-recheck-3-mutations.txt)):
  - `components.node.test.ts` unmutated in Chromium, through `just test` with a fresh build: 139 of 139 rows passed.
  - #853's rows unmutated on that build: Firefox 5 of 5, WebKit 5 of 5, with the pens' two rows skipped. After the mutations, with the files restored and a fresh build: Chromium 7 of 7.
  - six mutations, each with a fresh build (below).
  - one probe in the three engines ([code](probes/directions-recheck-3-releases.ts.txt)), on the unmutated build.
- **The machine was shared** with other slots. No row timed out, and each failure below is an assertion of the row's reading.
- **Baselines:** no proposal is owed. The site has no visual rows and no baselines, the pull request has no `record-baselines` label, and the repair changes no file of `material-x`. Nothing was inspected.
- **Not covered:** a real mouse, pen or touch screen; a pen or a touch that presses on a FAB, slides off and comes back; a device with both a mouse and a touch screen, where a touch opens a FAB and a mouse then hovers and clicks it; Safari; a screen reader.

## The recheck's finding

| Finding | Reading at `ba1cade58` |
| --- | --- |
| `recheck-1` | **Repaired.** `unfolding.ts` reads a pointer over the FAB as one that hovers from its `pointerenter` with `buttons` 0 (line 30) or from its `pointerup` (lines 56 to 59), until its `pointerleave`. It keeps no record of a press, as the ruling reads property 3. The row of a mouse released over a button passes in the three engines with its three ways. The reviewer's probe, independent of the row, reads in the three engines and for the three FABs: the second recheck's sequence, a press on the FAB that slips off and back, opens the FAB on the release, and closes it after the click and the leave and after the hover, click and leave that follow. A press on the FAB released outside it leaves the FAB closed, so the FAB doesn't get the `pointerup` from outside. A press beside it released over it opens it, and the leave closes it. |

## Mutations

| Mutation | Engines | Rows that fail | Ways whose fields fail, for the three FABs |
| --- | --- | --- | --- |
| S6: `unfolding.ts` as at `6852e3ae5` | Chromium, Firefox, WebKit | the mouse released over a button | `slip`: `openAfterRelease`, `grows`, `openAfterClick`, `closedAfterLeaving`, `openAfterHoverAndClick`, `closedAfterLeavingAgain`. `outside`: `openAfterClick`, which the FAB that `slip` leaves open carries |
| S6, with `slip` removed from `RELEASES` | Chromium, Firefox, WebKit | the mouse released over a button | `outside`: the six fields above |
| N1: `unfolding.ts` as at `9d7a707c3`, with no `pointerup` listener | Chromium, Firefox, WebKit | the mouse released over a button | `beside` and `outside`: the six fields above. `slip`: `openAfterClick`, carried from `beside` |
| P1: `unfolding.ts` as at `1c7e351c6`, only a touch read as a pointer that can't hover | Chromium | the pen that can't hover | `grows`, `labelDrawn` |
| P2: every pen read as a pointer that can't hover | Chromium | the pen that hovers | `grows`, `labelDrawn` |
| M4: a press toggles nothing | Chromium | touch, the pen that can't hover | `grows`, `labelDrawn` |
| M4 | Firefox, WebKit | touch | `grows`, `labelDrawn` |

**Repeated in the three engines:** S6 in both forms and N1, the mutations that remove the repair's mechanism or restore an earlier one, which is pointer input; and M4, because the code that tells the pointers apart changed again. P1 and P2 run in Chromium only: #853 r3 names Chromium for the pens' row, the one engine whose automation has a pen. Each reading matches the implementer's transcript.

**S1, the second recheck's mutation,** read every `pointerup` over the FAB as a pointer that hovers. At `ba1cade58` that is the code itself (lines 56 to 59), so S1 changes nothing here. Its opposite is S6 and N1: S6 brings back the history of a press and fails `slip` and `outside`, and N1 removes the `pointerup` listener and fails `beside` and `outside`. The row now tells the reading of a `pointerup` from each earlier form.

**Read from the implementer's record:** nothing else. The repair changes no CSS, so the first recheck's R1 stands, and the proof's mutations 1, 2, 3, 5 and 6 stand as that recheck read them.

## Findings

None. The reviewer looked for a sequence that the row doesn't read and that the reading of a `pointerup` gets wrong, and found none in the three engines: a press on the FAB released outside it, the second recheck's slip, and the witness's press beside it.

## Next

The coordinator may arm #878 for merging, at `ba1cade58` or at the head that carries this record, as [`coordinator.md`](../../../.agents/docs/coordinator.md#arm-a-pull-request) says.
