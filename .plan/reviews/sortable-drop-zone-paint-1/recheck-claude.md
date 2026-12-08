# The drop-zone rows' pending commit lasts until a frame 100 ms after the proposal (#623, `repo:RF-150`, #306): recheck of `reviewer-1`

**Files were read at:** `3179430e6`, the head of `material-x/sortable-drop-zone-paint-1`, in slot `c`, clean, after `aube install` and `just _package-builds`. **Diff reviewed:** `1d9d3e56a..3179430e6`. It contains the merge of `main` at `a73c67d11` (`f48414b96`), the change `9378d2c4b` to `commitLater` in `packages/material-x/tests/list/sortable-list.browser.test.ts`, and the implementer's [report](../../sortable-drop-zone-paint-1/rf150-report.md) for `reviewer-1`, with its [transcript](../../sortable-drop-zone-paint-1/checks/reviewer-1-runs.txt).

**Lens:** whether `reviewer-1` of the [feature proof](feature-proof-claude.md) is closed: the late mutation is re-run, and the row's reads are checked when a frame is long. The rest of the feature proof isn't reopened. The evidence is in [`checks/recheck-runs.txt`](checks/recheck-runs.txt), [`checks/recheck-ci.txt`](checks/recheck-ci.txt) and [`probes/recheck.sh`](probes/recheck.sh).

**Verdict: accepted at `3179430e6`. `reviewer-1` is closed, and the recheck has no findings.**

## The change

- **`commitLater` waits for a frame at least 100 ms after `reorder`, then commits in the frame after it.** Each frame, its callback runs before the reader's, because its `reorder` listener was added first. So the reader reads:
  - in the handler;
  - in each frame before the commit;
  - in the last frame before the commit, which came 100 ms or more after `reorder`.
- **The read count still doesn't depend on a frame's length.** The commit comes no earlier than the second frame, so the row reads at least the handler and one frame, which is `RF-150`'s repair.
- **The coverage matches the row at `614c22266`,** whose `setTimeout` committed 100 ms after `reorder`, and that row caught the late mutation. Losses from 100 ms to the list's 500 ms `COMMIT_TIMEOUT` are outside both rows. That was so before this unit, and `reviewer-1` didn't ask for more.

## Mutations

**Repeated in the three engines,** one engine at a time and one run each, with [`run.sh`](probes/run.sh) over the file's 11 drop-zone rows. "Slow" adds a 150 ms busy wait in a frame callback registered before `commitLater`'s, so the first frame after `reorder` is longer than `PENDING`.

| Run | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| none | 11 passed | CI: passed | CI: passed |
| hidden: the placeholder has no fill | 7 fail, the pending-commit row with eight `false` | the same 7, eight `false` | the same 7, seven `false` |
| late: the drop zone hidden 50 ms after `reorder` | **1 fails:** the pending-commit row, `[true,true,true,true,false,false,false,false]` | **2 fail:** the same row with the same reads, and _"…after an accepted key move"_ | **1 fails:** the same row, `[true,true,true,true,true,false,false,false,false]` |
| hidden, slow | 7 fail, the pending-commit row with `[false,false]` | the same, `[false,false]` | the same, `[false,false]` |
| late, slow | 11 passed | 11 passed | 11 passed |

- **The implementer's record matches** in each engine on the pending-commit row. The extra rows differ. The implementer saw Firefox fail only that row, and WebKit also fail _"…after a disconnection during the commit of a key move"_. Here Firefox also failed _"…after an accepted key move"_, and WebKit failed only the one row. Each extra row reads a pointer drag that starts after a key move. The likely cause, not confirmed, is the mutation's 50 ms timer from the key move firing during that drag. That is a side effect of the mutation and the same one the feature proof noted.
- **With a long frame, the row reads the handler and that frame,** `[false,false]`, and the commit lands in the next frame. The frame is the 100 ms read. `reviewer-1`'s property asked for _"more than one frame after the handler"_. In this case the row reads one, but that frame comes after 100 ms, which is what the property was for. The report states that bound, so the property's second alternative holds.
- **"Late, slow" passing is not a miss.** The 50 ms timer can't run inside the busy frame, so that frame paints the drop zone. Then the commit removes the placeholder in the next frame's callbacks, before that frame renders. No frame renders an unpainted drop zone, so nothing in the row's property is lost.

## Other checks

- **`verify` run 47936723348 on `3179430e6` concluded success,** read after it completed ([CI](checks/recheck-ci.txt)).
  - `scope` chose full mode.
  - `sortable-list.browser` ran 230 rows in Chromium, and 230 in Firefox and in WebKit, 14 skipped in each.
- **The merge with current `main`, `de4f4ed88`, has no conflict.**
  - `main`'s changes since the merge base include `useRovingTabindex.ts`.
  - On the merged tree, built, Chromium passes `sortable-list.browser`: `Tests 230 passed (230)`.

**Not covered.** The row under real load, which neither side reran, because it would disturb the other slots' runs. The slow-frame probe stands in for it, for one long frame.
