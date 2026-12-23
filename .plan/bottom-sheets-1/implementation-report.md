# `mx-bottom-sheet` — implementation report

By the implementer, on the coordinator's task for #682, by the steps of the [plan](bottom-sheets-plan.md#work). `origin/material-x/component-hooks-1` at `b7b5e810b` (#1009) is merged into the branch at `dd5cc0b85`, without a conflict.

## Step 1: `Drag.timeStamp`

**Status: implemented, and not finished. One row of drag fails, and it contradicts [`drag:DRD-83`](../../packages/drag/.plan/decisions/DRD-83.md) property 2.** An architect decides between the options [below](#the-contradiction).

**What there is.** The session writes `timeStamp` beside `x` and `y`: at the press or the key, at each move and at the release. `draggable`'s documentation, the package's `README.md` and the [contract](../../packages/drag/.plan/contract.md) state the field and which hook a sample reaches. The two injections of `bench/compare.ts` that find the session's writes by their text have the new line.

**The rows** are in `tests/authoring.browser.test.ts`, under `drag:DRD-83`: a real pointer drag, and a command. A listener on the window holds the task for 5 ms before the kernel reads the event, so the hook's time differs from the event's. Each change below was made alone and restored, in Chromium:

| Change                                              | Failing row  |
| --------------------------------------------------- | ------------ |
| `performance.now()` at each move and at the release | pointer drag |
| no write after the press                            | pointer drag |
| no write at the release                             | pointer drag |
| `performance.now()` for a command                   | command      |
| `0` for a command                                   | command      |

**Size,** `aube exec just size` in `packages/drag`, Brotli bytes, before and after. The ceilings and the control are at the readings after.

| Row                         | Before | After |
| --------------------------- | -----: | ----: |
| draggable alone             |   2142 |  2171 |
| draggable + lift            |   3997 |  4022 |
| example: resize handle      |   3213 |  3238 |
| example: drop zone          |   4636 |  4665 |
| example: canvas group       |   3211 |  3236 |
| freeDrag                    |   5068 |  5098 |
| freeDrag + bounds + landing |   5543 |  5570 |
| sortable + y                |   6758 |  6787 |
| sortable + xy               |   6707 |  6732 |
| complete                    |   7644 |  7649 |

**Checks,** in Chromium: drag's whole suite has 1380 rows passing, 1 skipped and 1 failing, the one below. `tests/list/sortable-list.browser.test.ts` and `sortable-list-item-order.browser.test.ts` of material-x pass on the rebuilt drag, 242 rows. Format, lint and typecheck pass on drag's changed files, and material-x typechecks. No other engine ran.

### The contradiction

`DRD-83` property 2 says of the field: _"It is a number, so a sample allocates nothing more."_ `DRI-17` says that the kernel allocates nothing per pointer sample. The row _should allocate per sample only the CSS string a lifted write needs_, in `tests/hot-path.browser.test.ts`, fails with the field. It reads the bytes that the kernel allocates per move, and its limit is 16.

| Kernel | Bytes per move, one figure per run | Row |
| --- | --- | --- |
| with the field as `DRD-83` has it | 18.7, 20.0, 18.0, 18.1, 18.0 | fails, 5 of 5 |
| the same, without the writes at the move and the release | 8.2, 8.2, 8.6 | passes, 4 of 4 in other runs |
| `timeStamp` as a getter on the `Drag`, over the last event, which the session keeps | 7.6, 6.6, 9.7 | passes, 4 of 4 in other runs |

The difference is about 10 bytes per move, and the sampler files it under the session's `#move`. **My reading, not measured apart:** `clientX` and `clientY` are integers here, which V8 holds without an allocation, and `event.timeStamp` is a fraction, for which each read makes a number object of about 12 bytes.

The row is tagged `measurement`, so CI reports it and doesn't fail on it. Its limit isn't changed.

**The options, for the architect:**

- **A getter over the last event.** The hooks read the same values, and the new rows pass with it. A sample allocates nothing more, and only a behavior that reads the time pays for the number. The `Drag` then keeps the last event alive as long as it is kept itself. _draggable alone_ reads 2180 B, 9 B more than the field, and _complete_ 7661 B, 12 B more. It was a trial and isn't in the tree.
- **The field, with its cost accepted.** `DRD-83` property 2, `DRI-17` and the row's limit change. One small object per move is short-lived, and its effect on a frame wasn't measured.

## Step 2: what it needs

- **The decision above,** only if the drag's release is to be written against its final form. Both options give a behavior the same `Drag.timeStamp`, so steps 2 and 3 can be written before it.
- `dialog/hooks/useDialogEvents.ts` holds the host's `cancel` and `close` and moves to `core/utils/` unchanged. The focus of an opening is still in `Dialog.showModal()`, with `focuses()` beside the class, and becomes the second shared function.
- The layer with the held closing is new code. No file of `core/utils/` has a part of it.
