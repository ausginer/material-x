# #878 (Closes #853), the extended FAB's directions: second recheck of the feature proof

**Files read at `6852e3ae5`**, the head of `repo/site-fab-directions-1` and of #878, in slot k. The repair `d23a7fccd..6852e3ae5` is read against `recheck-1` of the [recheck](directions-feature-proof-recheck-claude.md) at `9d7a707c3`. Written by the reviewer on 2026-12-20, on the coordinator's task.

**Governing records:** [#853](https://github.com/ausginer/material-x/issues/853) r2, read with `node .scripts/finding.ts 853 r2`, and the decision at `d23a7fccd`: [`repo:RD-191`](../../decisions/RD-191.md) properties 2 and 3, which don't change. The [plan](../../site-owner-findings-1/site-owner-findings-plan.md)'s _The directions' recheck_, which says what this recheck reads. The implementer's [report](../../site-owner-findings-1/directions-report.md), _Repair of the recheck_, and its [transcript](../../site-owner-findings-1/checks/directions-recheck-repair.txt).

**Verdict: not accepted at `6852e3ae5`.** #853 r2's rows pass: the new row of a mouse whose button is held, and the others, in Chromium, Firefox and WebKit, and the pens' rows in Chromium. Each mutation that the ruling names fails its rows in its engines. `recheck-1` is repaired only for the witness's sequence, a press that began beside the FAB. In the three engines, a mouse whose press began on the FAB, and which slips off and comes back before it releases, leaves the FAB closed while the mouse is over it, and the next click holds it open after the mouse leaves. `verify` has no run on this head: #878 conflicts with `main`, and `verify`'s `pull_request` trigger makes no run for a pull request with a conflict.

| Finding | Tier | Whose |
| --- | --- | --- |
| `recheck-1`, still open: after a mouse whose press began on a FAB slips off, comes back and releases, the FAB is closed while the mouse is over it, and stays open after a click and a leave | A | the implementer |

## Scope

- **Read:** the diff `9d7a707c3..6852e3ae5` of `packages/site`: `unfolding.ts` (`pressingPointer` and the `pointerup` listener) and #853's describe in `components.node.test.ts` (the row of a mouse whose button is held, `edges` and `isSame` moved to the describe). Also the report's section, its transcript, config and probe, the plan's ruling, and #853 r2 with its amendments.
- **From CI:** no run. The last `verify` run on the branch, [50605449022](https://github.com/ausginer/material-x/actions/runs/50605449022), passed on `d23a7fccd`, which changed records only, so it doesn't test the repair. On 2026-12-20 at 10:22, GitHub reports #878 as `CONFLICTING` (`mergeStateStatus` `DIRTY`). `git merge-tree` of the head with `origin/main` at `c246f4efe` (#879) conflicts in `site-owner-findings-plan.md` and `components.node.test.ts`. `verify.yml` runs on `pull_request`, which makes no run for a pull request that can't merge. **The verdict for Firefox and WebKit from CI is pending,** and the local runs below are the only reading in those engines.
- **The affected files:** `components.node.test.ts`, the one row file that the repair changes and the file that tests the component pages.
- **Ran locally,** one engine at a time ([transcript](checks/directions-recheck-2-mutations.txt)):
  - `components.node.test.ts` unmutated in Chromium, through `just test` with a fresh build: 127 of 127 rows passed.
  - #853's rows unmutated on that build: Firefox 5 of 5, WebKit 5 of 5, with the pens' two rows skipped. After the mutations, with `unfolding.ts` restored and a fresh build: Chromium 7 of 7.
  - five mutations, each with a fresh build (below).
  - one probe in the three engines ([code](probes/directions-recheck-2-slip.ts.txt)), on the unmutated build and on the build of mutation S1.
- **The machine was shared** with other slots, at a load average of about 22. No row timed out, and each failure below is an assertion of the row's reading.
- **Baselines:** no proposal is owed. The site has no visual rows and no baselines, the pull request has no `record-baselines` label, and the repair changes no file of `material-x`. Nothing was inspected.
- **Not covered:** a real mouse, pen or touch screen; a pen or a touch that presses on a FAB, slides off and comes back; Safari; a screen reader.

## The recheck's finding

| Finding | Reading at `6852e3ae5` |
| --- | --- |
| `recheck-1` | **Repaired for a press that began beside the FAB, and not for a press that began on it.** The new row passes in the three engines, and N1, which is `unfolding.ts` as at `9d7a707c3`, fails it there on each of its fields except `pressedBeside`, `staysAtItsEdges` and `iconDrift`. The same symptom follows from another sequence that the row doesn't read: below. |

## Mutations

| Mutation | Engines | Rows that fail | Fields |
| --- | --- | --- | --- |
| N1: `unfolding.ts` as at `9d7a707c3`, `recheck-1` unrepaired | Chromium, Firefox, WebKit | the mouse whose button is held | `openAfterRelease`, `grows`, `openAfterClick`, `closedAfterLeaving`, `openAfterHoverAndClick`, `closedAfterLeavingAgain` for the three FABs |
| P1: `unfolding.ts` as at `1c7e351c6`, only a touch read as a pointer that can't hover | Chromium | the pen that can't hover | `grows`, `labelDrawn` for the three FABs |
| P2: every pen read as a pointer that can't hover | Chromium | the pen that hovers | `grows`, `labelDrawn` for the three FABs |
| M4: a press toggles nothing | Chromium | touch, the pen that can't hover | `grows`, `labelDrawn` for the three FABs |
| M4 | Firefox, WebKit | touch | `grows`, `labelDrawn` for the three FABs |
| S1: every `pointerup` over the FAB reads its pointer as one that hovers (`if (true)` for `pointerId !== pressingPointer`) | Chromium, Firefox, WebKit | **none: survived** |  |

**Repeated in the three engines:** N1, the mutation that removes the repair's mechanism, which is pointer input; M4, because the code that tells the pointers apart changed again; and S1, the reviewer's, because the reviewer doubts what the comparison that it removes guards. P1 and P2 run in Chromium only: #853 r2 names Chromium for the pens' row, the one engine whose automation has a pen. N1, P1, P2 and M4 match the implementer's transcript.

**Read from the implementer's record:** nothing else. The repair changes no CSS, so the first recheck's R1 stands, and the proof's mutations 1, 2, 3, 5 and 6 stand as that recheck read them.

**S1 survived.** With S1, every row of #853 passes in the three engines. On S1's build, the probe's sequence below opens each FAB on the release and closes it when the mouse leaves, in the three engines. No row of #853 r2 reads a press whose `pointerup` comes from the pointer that pressed the FAB after it has left and come back, so no row tells the comparison from its absence.

## Findings

### After a mouse whose press began on a FAB slips off, comes back and releases, the FAB is closed while the mouse is over it, and a click then holds it open after the mouse leaves: `recheck-1`, tier A, still open

- **Current behavior.** On `/components/extended-fab/` at 1280 by 900, in Chromium, Firefox and WebKit, for each of the three FABs: the probe's mouse moves over the FAB, which opens. It presses, moves 12px above the FAB's box with the button held, which closes it, moves back to the FAB's centre and releases. **The FAB is closed while the mouse is over it with no button held.** A click opens it. The mouse moves to the window's corner, and the FAB stays open. The mouse moves over it again and clicks it, and the FAB stays open after the mouse leaves once more. The FAB's events are the same in the three engines: `pointerenter mouse b0`, `pointerdown b1`, `pointerleave b1`, `pointerenter b1`, `pointerup b0` with the same `pointerId`, and a `click` that targets the FAB.
- **Where it comes from.** `unfolding.ts` at `6852e3ae5`: the `pointerdown` on the FAB sets `pressingPointer` to the mouse's `pointerId` (line 54). The `pointerenter` with `buttons` 1 sets `isHovered` to false (line 32). The `pointerup` comes from the same pointer, so `isHovered` stays false (lines 61 to 68). The next `pointerdown` sets `togglesOnClick` to `!isHovered`, which is true (line 53), and its `click` sets `isPressed` (lines 69 to 76), which holds the FAB open after the mouse leaves. A later press by the hovering mouse doesn't toggle it. On S1's build, the same sequence opens the FAB on the release and closes it when the mouse leaves.
- **Why it is a problem.** `RD-191` property 3: _"it opens while a pointer that can hover is over it or while it has the keyboard's focus, and closes after"_. The architect's ruling on `recheck-1` reads it for a mouse: once the mouse is over the FAB with no button held, the FAB is open, and it is closed after the mouse leaves, unless it has the keyboard's focus. After the release, the FAB is closed with the mouse over it. After the click and the leave, it is open with no pointer over it and without the keyboard's focus, and a hover, click and leave don't close it. The first recheck's required property says that this holds _"whatever buttons the mouse held when it entered the FAB"_. A visitor can make the sequence with a press on a FAB that slips off it and back before the release, as when the visitor changes their mind during a press.
- **Evidence.** The probe's readings in the [transcript](checks/directions-recheck-2-mutations.txt), _Unmutated: the probe_ in each engine, and _S1_ for the same probe on S1's build. The [code](probes/directions-recheck-2-slip.ts.txt).
- **Not routed before the review.** The report's _Not read_ names a pen that presses beside a FAB and slides onto it. It doesn't name a press that began on the FAB, left and came back. The ruling's witness reads a press that began beside the FAB, and the row passes.
- **Whose.** The implementer's: property 3, as the ruling reads it for a mouse, states the behavior. #853 r2's witness names no press that leaves the FAB and comes back, so no row fails. Whether the witness adds one is the architect's call.
- **Required property.** In Chromium, Firefox and WebKit, a FAB is open while a mouse is over it with no button held, and closed after the mouse leaves, unless it has the keyboard's focus. This holds whether the mouse's last press began beside the FAB or on it, and whether it left the FAB before its release.

## Next

The implementer repairs `recheck-1` for a press that began on the FAB, and merges `main`, so that `verify` can run. The architect decides whether #853's witness adds a row for that sequence. A recheck then reads the repair, #853's rows, S1 and `verify` on the new head.
