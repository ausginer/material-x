# #878 (Closes #853), the extended FAB's directions: recheck of the feature proof

**Files read at `9d7a707c3`**, the head of `repo/site-fab-directions-1` and of #878, in slot k. The remediation `5587e0c9e..9d7a707c3` is read against `reviewer-1` and `reviewer-2` of the [feature proof](directions-feature-proof-claude.md) at `09d02709d`. Written by the reviewer on 2026-12-20, on the coordinator's task.

**Governing records:** [#853](https://github.com/ausginer/material-x/issues/853) r1, read with `node .scripts/finding.ts`, and the decision at `5587e0c9e`: [`repo:RD-191`](../../decisions/RD-191.md) properties 2 and 3. The [plan](../../site-owner-findings-1/site-owner-findings-plan.md)'s _The directions' proof_, which says what the recheck reads. The implementer's [report](../../site-owner-findings-1/directions-report.md), _Remediation of the feature proof_, and its [transcript](../../site-owner-findings-1/checks/directions-remediation.txt).

**Verdict: not accepted at `9d7a707c3`.** `reviewer-1` and `reviewer-2` are repaired. #853 r1's rows pass: the pens' rows in Chromium, and the others in Chromium, Firefox and WebKit. `verify` passed on this head, and each mutation that the plan names fails its rows in its engines. The remediation adds one defect: in the three engines, a mouse that enters a FAB with its button held makes the next click toggle the FAB, which then stays open after the mouse leaves (`recheck-1`).

| Finding | Tier | Whose |
| --- | --- | --- |
| `recheck-1`: after a mouse enters a FAB with its button held and then clicks it, the FAB stays open when the mouse leaves | A | the implementer |

## Scope

- **Read:** the diff `5587e0c9e..9d7a707c3` of `packages/site`: `unfolding.ts`, the rule `.entry-row .variant-instance > *` in `components.styles.css`, and #853's describe in `components.node.test.ts` (`movePen`, the two pens' ways, `it.runIf`). Also the report's remediation section, its transcript and config, the plan's ruling, and #853 r1 with its amendment.
- **From CI:** `verify` run [50531873399](https://github.com/ausginer/material-x/actions/runs/50531873399) on `9d7a707c3`. Every job passed, except `records` and `deploy`, which were skipped. It is a `pull_request` run, so it tests `9d7a707c3` merged with `main` at `06323d474`. In each engine's job, `components.node.test.ts` reads 126 rows: in `chromium` all pass, with #853's six. In `firefox` and `webkit`, 124 pass and the two pens' rows are skipped. #853's describe passes there with the built row and the rows of a pointer that hovers, the keyboard and touch.
- **The affected files:** `components.node.test.ts`, the one row file that the unit changes and the file that tests the component pages.
- **Ran locally,** one engine at a time ([transcript](checks/directions-recheck-mutations.txt)):
  - `components.node.test.ts` unmutated in Chromium, through `just test` with a fresh build: 126 of 126 rows passed.
  - #853's rows unmutated after the mutations' last build: Chromium 6 of 6, Firefox 4 of 4, WebKit 4 of 4, with the pens' two rows skipped in the last two.
  - four mutations, each with a fresh build (below).
  - one probe in the three engines: a mouse that enters a FAB with its button held, and a plain mouse ([code](probes/directions-recheck-mouse.ts.txt)). It ran on the head's build and on the build of mutation P1.
- **The machine was shared.** Slot i was building when the Chromium run started. No row timed out, and each failure below is an assertion of the row's reading.
- **Baselines:** no proposal is owed. The site has no visual rows and no baselines, the pull request has no `record-baselines` label, and the unit changes no file of `material-x`. Nothing was inspected.
- **Not covered:** a real pen and a real touch screen; a FAB that scrolls under a mouse that doesn't move; Safari; a screen reader; the size of the components' script.

## The proof's findings

| Finding | Reading at `9d7a707c3` |
| --- | --- |
| `reviewer-1` | **Repaired.** The rule of an entry's row gives the instance's first element `text-align: start`. #853's rows of a pointer that hovers, the keyboard and touch pass in Firefox and WebKit, in CI and locally, so the _Left_ FAB opens to the left there and its icon moves by at most 0.5px. Mutation R1 removes the declaration and fails these three rows in Firefox and WebKit, on `iconDrift` and `staysAtItsEdges` for _Left_ only, which is the proof's reading at `09d02709d`. In Chromium, R1 fails no row: Chromium computes the inherited `text-align` as `start`, as the proof read, and the rule's comment says that the declaration is for Firefox and WebKit. |
| `reviewer-2` | **Repaired, as the architect ruled.** `unfolding.ts` reads a pointer as one that hovers when its `pointerenter` has `buttons` 0, whatever its type (line 28). A `pointerdown` while the FAB isn't hovered makes the next `click` toggle it (lines 49 to 59). The rows of a pen that hovers and of a pen that can't hover pass in Chromium, in CI and locally. Each reads before, at each frame while the FAB opens, open, and after it closes. The row of a pen that can't hover reads the FAB open after the pen has lifted and moved away, and closed after the second touch, lift and move away, as #853 r1's witness asks. Mutation P1 fails that row, and P2 fails the row of a pen that hovers. |

## Mutations

| Mutation | Engines | Rows that fail | Fields |
| --- | --- | --- | --- |
| P1: `unfolding.ts` as at `1c7e351c6`, which reads only a touch as a pointer that can't hover | Chromium | the pen that can't hover | `grows`, `labelDrawn` for the three FABs |
| P2: every pen read as a pointer that can't hover | Chromium | the pen that hovers | `grows`, `labelDrawn` for the three FABs |
| R1: no `text-align: start`, `reviewer-1`'s repair removed | Firefox, WebKit | the pointer that hovers, the keyboard, touch | `iconDrift`, `staysAtItsEdges` for _Left_ |
| R1 | Chromium | none, as above |  |
| M4: a press toggles nothing | Chromium | touch, the pen that can't hover | `grows`, `labelDrawn` for the three FABs |
| M4 | Firefox, WebKit | touch | `grows`, `labelDrawn` for the three FABs |

**Repeated in the three engines:** R1, the mutation that removes the mechanism of `reviewer-1`'s repair, which is layout that engines compute differently, and M4, because the code that tells a touch apart changed and pointer and touch are what engines implement differently. P1 and P2 run in Chromium only: #853 r1 names Chromium for the pens' row, the one engine whose automation has a pen. Each reading matches the implementer's transcript.

**Read from the implementer's record:** nothing else. The proof's mutations 1, 2, 3, 5 and 6 aren't repeated, because the remediation doesn't change their mechanisms: the room, the call of the script, the keyboard's focus, the direction and the writing mode. Their readings at `09d02709d` stand.

## Findings

### After a mouse enters a FAB with its button held and then clicks it, the FAB stays open when the mouse leaves: `recheck-1`, tier A

- **Current behavior.** On `/components/extended-fab/` at 1280 by 900, in Chromium, Firefox and WebKit, the probe's mouse presses on the row's `ul.variant-row` above the _Left_ FAB. It moves onto the FAB with the button held and releases it there. The FAB's `pointerenter` has `buttons` 1, and the FAB stays closed while the mouse is over it. A click then opens it. The mouse moves to the window's corner, and the FAB stays open. The mouse moves over it again and clicks it, and the FAB stays open after the mouse leaves once more. The same probe's plain mouse opens the FAB while it is over it, a click changes nothing, and the FAB closes when the mouse leaves.
- **Where it comes from.** `unfolding.ts` at `9d7a707c3`: `pointerenter` sets `isHovered` to `buttons === 0` (line 28). A `pointerdown` while `isHovered` is false makes the next `click` toggle `isPressed` (lines 49 to 59), and the FAB is open while `isPressed` is true, after the mouse leaves too. A later press by a mouse that entered with no button down doesn't toggle it. On the build of mutation P1, which is `unfolding.ts` as at `1c7e351c6`, the same sequence opens the FAB on the release and closes it when the mouse leaves, in the three engines. So the remediation introduces the defect.
- **Why it is a problem.** `RD-191` property 3: _"it opens while a pointer that can hover is over it or while it has the keyboard's focus, and closes after"_. A mouse can hover. After this sequence, the FAB stays open with no pointer over it and without the keyboard's focus. A mouse that hovers over it and clicks it doesn't close it. While the released mouse is over it, the FAB is closed. A visitor can produce the sequence by selecting text and releasing the button over a FAB, or by a press that slips onto it.
- **Evidence.** The probe's readings in the [transcript](checks/directions-recheck-mutations.txt), _Unmutated, after a fresh build_ and _the mouse probe on this build_ under P1, with each FAB's events. The [code](probes/directions-recheck-mouse.ts.txt).
- **Not routed before the review.** The implementer's report names the first half under _Not read_: such a mouse _"doesn't hover by this reading, so the FAB stays closed until the mouse enters again with no button held, or presses it"_. It doesn't say that the press then holds the FAB open after the mouse leaves. The plan's ruling doesn't cover the case, and [findings.md](../../../.agents/docs/findings.md#writers) asks for the architect's ruling on a departure before the review.
- **Whose.** The implementer's: property 3 states the behavior for a pointer that can hover. #853 r1's witness names no pointer that enters with a button held, so no row fails. Whether the witness adds one is the architect's call.
- **Required property.** In Chromium, Firefox and WebKit, a FAB that a mouse has pressed is closed after the mouse leaves it, unless it has the keyboard's focus. This holds whatever buttons the mouse held when it entered the FAB.

## Next

The implementer repairs `recheck-1`. The architect decides whether #853's witness adds a row for a mouse that enters with a button held. A recheck then reads that repair, #853's rows and `verify` on the new head.
