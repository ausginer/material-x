# `repo:RF-150` (#306): the drop-zone row read too few frames in a loaded WebKit

The implementer's report for `repo:RF-150` at revision 0, the entry's text on `main` at `614c22266`. The entry asks for a reading first.

## The reading

[`checks/rf150-readings.txt`](checks/rf150-readings.txt):

1. The row's failure now names each value, and the frames that it read.
2. Under load, 24 busy processes on 12 cores with a load average of about 31, the row failed in WebKit in a 200-repeat run with `frames read: [true]`. One frame was read, and it painted the drop zone. The order was `['B', 'A', 'C']`. So of the entry's three candidates, it is the first: fewer than two frames before the placeholder goes. No frame failed to paint, and the commit wasn't lost.

**The cause is the row's.** The page committed the move 100 ms after `reorder`, by `setTimeout`. A loaded WebKit draws frames more than 100 ms apart, so the placeholder can go after one frame. The row then reads `read.length > 1` as false, while the list painted the drop zone in every frame that it drew. The list's code plays no part.

## The repair (tests only)

`tests/list/sortable-list.browser.test.ts`: `commitLater` commits the move two animation frames after `reorder`, and not 100 ms after it. The reader of each frame starts in the same `reorder` dispatch, after the commit's listener. So it reads the handler's frame and the next one before the commit runs, whatever a frame's length. The key-move row, _"should paint nothing in any frame while the commit of a key move is pending"_, uses the same helper and the same `read.length > 1`. It passed its baseline 200 repeats under load, and it gets the same message.

**Why the row can't fail again from the load.** The number of frames read no longer depends on how long a frame takes. The bound left is the list's commit wait, `COMMIT_TIMEOUT` of 500 ms in `useSortable.ts`. If two frames together took longer than that, the list would end the wait first, and the row would fail with its message naming the frames. At the load read here, 200 repeats of each row passed.

## Witnesses

- Under the same load in WebKit, the repair passed 200 repeats of each row, and the baseline failed the pointer-drop row.
- Mutation: with the drop zone hidden in every state, the row fails in Chromium with `frames read: [false,false]`.
- Without load, the whole file: Chromium 228 passed, and WebKit 214 passed with 14 skipped.

## Not read

CI's history of the row, Firefox under the same load, and Safari.

## `reviewer-1`: the row reads the first 100 ms of the pending commit (2026-12-07)

**Implemented 2026-12-07 by the implementer,** on the coordinator's task for `reviewer-1` (tier B) of the [feature proof](../reviews/sortable-drop-zone-paint-1/feature-proof-claude.md) committed at `1d9d3e56a`, `repo:RF-150` with decisions at `1d9d3e56a`. The branch merges `origin/main` at `a73c67d11` (`f48414b96`), and the change is `9378d2c4b`. It replaces the repair above, whose commit came two frames after `reorder`, so the row read only the handler and one frame.

**The change.** `commitLater` in `tests/list/sortable-list.browser.test.ts` commits the move in the first frame after a frame that came `PENDING` (100 ms) or more after `reorder`. Each frame, its callback runs before the reader's, because its `reorder` listener is added first. So the reader reads the handler, every frame before the commit, and that frame among them. The row reads:

- **at least two values however long a frame takes,** the handler's and the first frame's, because the commit comes no earlier than the second frame. So the load reading's fix stands: the count doesn't depend on a frame's length;
- **and a last read 100 ms or more after `reorder`,** as the row at `614c22266` did with its 100 ms `setTimeout` commit, so a drop zone that stops painting in the first 100 ms of the commit fails it.

The bound left is the list's `COMMIT_TIMEOUT` of 500 ms. If the frame that ends the 100 ms came after 500 ms, the list would end the wait first, and the row would fail with its message naming the frames. Both drop-zone rows that use the helper, the pointer drop's and the key move's, get the change. No row repeats or retries.

**The mutations,** with the reviewer's [`run.sh`](../reviews/sortable-drop-zone-paint-1/probes/run.sh), one run each, over the file's 11 drop-zone rows ([transcript](checks/reviewer-1-runs.txt)):

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| none | 11 passed | 11 passed | 11 passed |
| hidden: the placeholder has no fill | 7 fail, the pending-commit row with `frames read: [false,false,false,false,false,false,false,false]` | the same 7, eight `false` | the same 7, nine `false` |
| late: the drop zone hidden 50 ms after `reorder` | 1 fails: the pending-commit row, `frames read: [true,true,true,true,false,false,false,false]` | the same row, the same reads | 2 fail: the same row, `[true,true,true,true,false,false,false]`, and _"…after a disconnection during the commit of a key move"_ |

WebKit's second `late` row is the one that the reviewer read under `late` with the file at `614c22266`, a side effect of the mutation's 50 ms timer.

**Other checks.** Chromium, `tests/list`: `Test Files 5 passed (5)`, `Tests 312 passed (312)`. Format, lint and typecheck pass on the changed file.

**Not read.** The row under load again. It wasn't rerun, because a loaded machine would disturb the other slots' runs. The argument above stands in for it: the number of reads is fixed by frames and not by time.
