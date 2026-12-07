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
