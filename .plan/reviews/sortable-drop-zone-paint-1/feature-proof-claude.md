# The sortable list's drop-zone rows commit two frames after the proposal (#623, `repo:RF-150`, #306): feature proof

**Files were read at:** `266ee2ed7`, the head of `material-x/sortable-drop-zone-paint-1`, detached in slot `e`, clean, after core and the other packages were built. **Diff reviewed:** `614c22266..266ee2ed7`, one commit: the drop-zone block of `packages/material-x/tests/list/sortable-list.browser.test.ts`, the implementer's [report](../../sortable-drop-zone-paint-1/rf150-report.md) and its [readings](../../sortable-drop-zone-paint-1/checks/rf150-readings.txt).

**Governing records:** `repo:RF-150`, read with `.scripts/entry.sh`, revision 0. #306 has no `tier:` label, so the entry's text on `main` is the contract, with decisions at `614c22266`. `RF-127`'s property, which the row stands for, is _"paint the drop zone in each frame while the commit of a pointer drop is pending"_.

**Lens:** feature proof of a test-only unit under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The question is whether the row's result now depends only on the code, and whether it still catches what it caught. Nothing is repaired. The evidence is in [`checks/`](checks/) and [`probes/run.sh`](probes/run.sh).

**Verdict: not accepted at `266ee2ed7`.**

- **`RF-150`'s cause is named and removed.** The page committed 100 ms after `reorder`, and a loaded WebKit can draw one frame in that time. The commit now waits two animation frames, so the number of reads no longer depends on a frame's length.
- **The failure message names each value and the frames read,** as the entry's direction asks.
- **`reviewer-1`, tier B.** The repaired row now reads the `reorder` handler and one frame. A drop zone that stops painting 50 ms into a pending commit passes it in Chromium, Firefox and WebKit. The row before the repair caught that loss in each engine. The unit's only deliverable is this instrument, and it no longer guards the part of `RF-127`'s property past the first frame.
- **`verify` run 47843324264 passes on the head**, and the branch merges `main` with no conflict.

## Scope

**Covered.**

- The diff against `RF-150`'s _Required property_ and _The direction_.
- **The drop-zone rows in Chromium, Firefox and WebKit,** one engine at a time, at the head, under two source mutations, and with the file at `614c22266` under one of them ([transcript](checks/runs.txt)).
- **The merge with `main` at `ac309bf46`.** #607 and #620 also changed the file. `git merge-tree` reports no conflict. On the merged tree in Chromium, `sortable-list.browser.test.ts` passes, `Tests 230 passed (230)`.
- `verify` on the head ([CI](checks/ci.txt)).

**Not covered.**

- **The reproduction under load.** It wasn't repeated: 24 busy processes on a machine that other slots share would disturb their runs. The implementer's [readings](../../sortable-drop-zone-paint-1/checks/rf150-readings.txt) show one run of the baseline under load with `frames read: [true]`. 200 repeats of each repaired row passed there.
- Safari, and CI's history of the row.

## `RF-150`'s required property

_"The row's result depends only on the code. Either a reproduction names the cause and the cause is repaired, or the record states why the row can't fail again."_

- **The reproduction names the cause.** With the failure message, the loaded WebKit run read `frames read: [true]`. One read painted, and the order was right. Of the entry's three candidates, the first holds: fewer than two frames before the placeholder goes.
- **The repair.** `commitLater` nests two `requestAnimationFrame` callbacks around `insertBefore`. The reader of each frame starts in the same `reorder` dispatch, after the commit's listener.
  - **Reads 0 and 1.** `readFrames` reads once at once, in the handler, then once after the first frame's callbacks.
  - **The commit.** In the second frame, the commit's callback runs before the reader's, and the placeholder goes.
  - So the row reads two values whatever a frame's length, and `severalFrames` holds. The hidden-drop-zone mutation's message confirms the count: `frames read: [false,false]`.
- **What still bounds it.** The list's `COMMIT_TIMEOUT` of 500 ms (`useSortable.ts:165`). If two frames took longer than that, the list would end the wait first, and the message would show it. The report says so.

## Mutations

**Repeated in the three engines.** Each run covers the file's 11 drop-zone rows.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| hidden: the placeholder has no fill (`main.styles.css`) | 7 fail, the pending-commit row with `frames read: [false,false]` | the same 7 | the same 7 |
| late: `useSortable.ts` hides the drop zone 50 ms after `reorder`, while the commit is pending | **none fail** | **none fail** | **none fail** |
| late, with the file as at `614c22266` (the 100 ms commit) | 1 fails: the pending-commit row, `[true, true, …]` | the same 1 | 2 fail: the same row, and _"…after a disconnection during the commit of a key move"_ |

- **The implementer's record:** the hidden mutation in Chromium, with `frames read: [false,false]`, which matches.
- **WebKit's second row under late with the old file** isn't the pending-commit row. It reads a pointer drag that starts after a key move's commit. The likely reason, not confirmed, is that the key move's 50 ms timer fires once that drag has started. It is a side effect of the mutation and not part of this finding.

## Findings

### `reviewer-1`: the repaired row reads one frame of the pending commit, and misses a drop zone that stops painting after it (tier B)

- **Finding.** At the head, the pending-commit row's reads are the `reorder` handler's and one frame's. The commit lands in the second frame, before the reader's next read.
  - The `late` mutation lets the drop zone paint at the handler and in the first frame, then hides it 50 ms after `reorder`, while the commit is still pending. The row passes it in Chromium, Firefox and WebKit.
  - With the row as at `614c22266`, whose commit came 100 ms after `reorder`, the same mutation fails it in each engine: `expected [ true, true, … ]`, because a frame after 50 ms read no paint.
- **Why it is a problem.** The row stands for `RF-127`'s property, that the drop zone paints in each frame while a pointer drop's commit is pending, for as long as the list waits, up to 500 ms. The repair removed the load dependence by shortening the pending commit to two frames. In doing so, it stopped reading every frame after the first. A loss of paint later in a pending commit would now pass in each engine. The unit's only deliverable is this instrument, and the instrument is weaker than before. The engines rule makes a surviving mutation of the mechanism a finding.
- **Required property.** The pending-commit row reads more than one frame after the handler, however long a frame takes, and the `late` mutation fails it in each engine. Or the record states that the row covers only the first frame, and why that is enough.
