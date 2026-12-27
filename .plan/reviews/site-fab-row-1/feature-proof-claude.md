# The extended FAB's rows wait for the end of its motion (#1001, #1000 r0): feature proof

**Files were read at:** `b0d746809`, the head of `repo/site-fab-row-1`, in slot `r`. **Diff reviewed:** `origin/main...b0d746809`, whose only change outside records is `packages/site/tests/rows/components.node.test.ts`.

**Governing record:** #1000 r0, read with `.scripts/finding.ts 1000 r0`. **The implementer's record:** [`repair.txt`](../../site-fab-row-1/checks/repair.txt).

**Verdict: accepted at `b0d746809`.** The three properties of #1000 hold in the three engines, and `verify` passes on this head. Two findings, both Tier C, block nothing. One witness isn't met as written, and the architect judges it.

| Finding | Tier | Claim |
| --- | --- | --- |
| `fp-1` | C | A fault that starts after the FAB's motion has ended mostly no longer fails the first row, and one such fault fails only the way by touch |
| `fp-2` | C | `framesWhileOpening` can no longer be false, so it doesn't show that a frame of the opening was read |

## `fp-1`: a fault that starts after the motion has ended passes the first row

- **Behavior.** The old rows read 800 ms after each step. The repaired rows read two frames after the motion's end. A fault that begins between those two moments was seen before, and now mostly isn't.
- **Evidence** ([readings](checks/readings.txt), section 2, Chromium). The old row was read by a pointer that hovers, and it fails for all four.

  | Fault of the page | The first row, five ways | The row of a released mouse |
  | --- | --- | --- |
  | The icon moves 3 px, 600 ms after the FAB opens | passes | fails |
  | A label beside it moves 6 px, 600 ms after | passes | fails |
  | The FAB closes by itself 500 ms after it opens | passes | fails |
  | The FAB opens again 500 ms after it closes | fails by touch alone | **passes** |

- **Whom it reaches.** Nobody that I know of: the page's script, `unfolding.ts`, has no timer. Only a later change can bring such a fault.
- **What it touches.** #1000 asks for this moment of reading, in property 1, and refuses a longer fixed wait. So the repair does what the contract says, and the contract doesn't name what is lost. **Routed to the architect:** whether this loss is accepted.

## `fp-2`: `framesWhileOpening` can no longer be false

- **Behavior.** The comparison is `frames.length > 2`. The watch records once when it starts and once in each frame, and the wait takes two frames or more. So there are always three records, also when no frame was drawn while the FAB opened. Then _"its icon still"_ and the edges are compared at the start and the end alone, and the row doesn't say so.
- **Evidence.** In WebKit under the load, by the keyboard, a copy that waits for one frame has at most two records for two of the three FABs, in 3 runs of 3 (section 4). So no frame of those openings was recorded. The head passes there. With an icon that moves 8 px and returns while the FAB opens, the head under that load reports it for some FABs and not for others, and by touch 2 runs of 3 pass (section 5). By touch the old row's `framesWhileOpening` was true under the load too, so there the repair loses nothing. Without the load, the rows fail for this icon in each engine, although in WebKit only one FAB of the three shows it.
- **What it violates.** #1000 says that what the rows compare stays. The comparison stays in the text and has lost its effect. As a failure for late frames it was part of #1000's own defect, so its old behavior isn't wanted back.
- **If it stays.** On a busy machine, a passing move of the icon can go unseen in one run. Runs without such a load still see it.
- **Required property.** Either the row shows that it read the opening, or it doesn't claim to.

## The coordinator's questions

- **Do the rows still fail when the FAB is wrong? Yes, in the three engines.** Both rows fail for each fault that exists when the motion ends: _Right_ and _Left_ open to the other side, _Down_ opens to the right, the open box is 8 px off, the icon is 3 px off, and a label beside the FAB moves 6 px. In Chromium they also fail for a label that moves by a slow transition of its own. The fault of _Down_ fails the row of a released mouse only at its third FAB, so that row still reaches all three.
- **Does a wait hide a real fault? Only as `fp-1` and `fp-2` say.** A FAB whose motion never ends fails at the row's time limit, 60 s, without its `extended` value, because no reading was made.
- **Is the queue's failure this one? Yes, by its values.** Run 51311568067, job 158514802082, in WebKit: the one failed test of the job is the first row by a pointer that hovers. `grows` and `labelDrawn` are false for _Down_, and everything else is right, `closesAgain` included. That is the difference that #1000 gives for its three jobs, and the one of a late frame in its readings. The log shows neither a frame's time nor `extended`, so the late frame is concluded there too, and not read.
- **The witness with 8 failures of 9: I would accept it.** I repeated it and also got 8 of 9: in run 2, the way by a pointer that hovers passed. With #1000's own two runs, that makes 8 runs before the repair. The keyboard and touch failed in 8 of 8, and the pointer in 6 of 8. The load makes a frame late by chance, so a pass before the repair says nothing about the repair. The repaired row passed in its three ways in 6 runs of 6, 3 of them mine. The first part of the witness, which doesn't depend on chance, fails before the repair and passes after it in each engine: I repeated it, before the repair by a pointer that hovers alone. What is wrong is the contract's _"3 runs of 3"_ for a condition of chance. The architect decides whether to reword it.
- **The row of a released mouse, which now stops at the first difference: right.** A passing row still compares all nine releases. A failing one no longer shows the later releases, which costs information and no detection. It keeps property 2: a FAB that never opens or never closes fails this row after 13 to 18 s of its 120 s.

## The properties

- **Property 1 holds.** Each part of the wait is needed. Without the wait for the motion's end, the first row fails with the 1.5 s unfolding. Without the wait for `extended`, it fails when the page sets the value 1.5 s late, and the head passes there.
- **The frame after the end is needed in one condition only.** A copy that waits for one frame passes with the 1.5 s unfolding in the three engines, so the first part of the witness doesn't cover it. In WebKit under the load it fails, by the keyboard, in 3 runs of 3, each time by `framesWhileOpening` and never by an old box. The implementer's record doesn't have this mutation.
- **Property 2 holds** in both rows and the three engines, within the time limits. Without the limit of 5 s, the row ends at its own time limit instead.
- **Property 3 holds.** The first line of each such failure lists `extended` at each reading.

## Runs

- **`verify`, run 51319002404 on `b0d746809`:** passes. `components.node.test.ts` passes in `chromium`, `firefox` and `webkit`.
- **Chromium, unmutated, locally:** the whole file, 200 of 200.
- **Mutations repeated in the three engines:** the 1.5 s unfolding, on the old and the new rows; the page that never opens and that never closes a FAB; the wait without each of its four parts; `extended` set late; and the five faults that exist at the motion's end. The old row ran there by a pointer that hovers alone, the limit of 5 s by the keyboard alone. The passing move of the icon ran in the three engines too, in Firefox and WebKit by the keyboard and touch.
- **Chromium alone:** the four late faults, the slow label and the motion that never ends.
- **WebKit alone, under the load:** the old and the new first row, and the copy that waits for one frame, 3 runs each.
- **Read from the implementer's record:** Chromium with its GPU process stopped.
- **Not read:** the row of a released mouse under the load, which #1000 doesn't ask for.
- **Baselines:** there is no proposal, and none is owed: no source or visual row changes.

The probes are [the faults of the page](probes/mutations.mjs.txt) and [the runner](probes/run.sh.txt).
