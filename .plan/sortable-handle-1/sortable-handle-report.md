# The sortable list asks each item for its handle (#593 r2) — implementation report

**Written by the implementer on 2026-12-07,** on the coordinator's task for `reviewer-2` (tier C) of #607's [feature proof](../reviews/sortable-handle-1/feature-proof-claude.md), read at `733b54aa2`. The branch is `material-x/sortable-handle-1` and the pull request is #607. **Governing records:** #593 r2, with decisions at `7199c795d`: [`repo:RD-125`](../decisions/RD-125.md) properties 1, 2 and 6, and `repo:RD-31` property 4's handle. This report adds no change to source or tests. It records the unit's head, `verify`'s state, the rows, the mutations and the size reading, which the branch recorded only in the coordinator's relay.

**Heads.** The repair's head was `6018fd423`, which the feature proof read. `733b54aa2` (the feature proof) and `7199c795d` (the architect's ruling) change only records. `47d328eaa` merges `origin/main` at `97793cc7f` into the branch, with no conflict and no change to a manifest or the lockfile. This report's commit follows it and is the pull request's head.

## What changed

- **`src/list/useSortable.ts`.** The list's `handle` callback for `@ydinjs/drag` asks the item's receiver for its handle (`listItems.get(item)?.handle()`). Before, it queried the item with `handleOf(item)` on each press. `handleOf` is now called only by `sortItem`, which the item runs on its own children in `lead` and `trail`. `sortItem`'s returned record has `handle()`, which returns the handle that the item found at its last update.
- **`src/list/utils.ts`.** `SortableItem` and `ListItemReceiver` have `handle()`.
- **`src/list/ListItemCore.ts`.** The item's receiver passes `handle()` to its sortable record, or returns `null` when the item applies no sortable semantics.
- **`src/list/sortable-list.ts`.** The JSDoc's _Handles_ item says that the item takes its handle when an element enters or leaves its `lead` or `trail` slot, so a page sets `data-handle` on an element before the element goes into the slot (#593 property 3).
- **`RD-125`** has the implementer's dated paragraph on the two cases that #593 r0 didn't name, and the architect's two rulings, at `8101ec6e1` and `7199c795d`.

## #593 r2's exceptions

#593 property 1 excepts two reads that `RD-125` property 2 names, both made by `@ydinjs/drag`'s kernel and decided before `RD-125`. Drag doesn't change for either:

- **drag's test for `[data-drag-ignore]`** on each element of a press's or a key's composed path, up to the handle or the item (`repo:RD-31` property 4), ruled at `8101ec6e1` (#593 Amendment 1).
- **drag's keeping of focus** under [`drag:DRD-9`](../../packages/drag/.plan/decisions/DRD-9.md), the contract's `DRI-12`, ruled at `7199c795d` (#593 Amendment 2). It reads the focused element inside the item through the document's and each open shadow root's `activeElement`, walks that element's ancestors to the item, and focuses or blurs it. The feature proof's `reviewer-1` found this read. The ruling makes it an exception, and no code change is owed.

## Rows

Two rows in `packages/material-x/tests/list/sortable-list.browser.test.ts`, under _mx-sortable-list handle semantics_, are #593 property 2's witness:

- _should drag an item by a handle added after the item joined, and not by its surface_;
- _should drag an item by the handle that replaced the one it joined with_.

No row pins when a `data-handle` toggled on an element that stays in its slot takes effect, as #593 property 2 says.

## Verification

- **Unmutated, Chromium, at `47d328eaa`:** material-x's `tests/list`, `Test Files 9 passed (9)`, `Tests 1002 passed (1002)` ([transcript](checks/chromium.txt)).
- **m1, Chromium, at `47d328eaa`:** the receiver gives drag the handle that the item had when it joined. The two new rows fail and the other 228 rows of the file pass ([transcript](checks/chromium.txt)). The run uses the feature proof's [`probes/run.sh`](../reviews/sortable-handle-1/probes/run.sh), which restores the sources after it. Before this report, the implementer's m1 run was recorded only in the relay.
- **The feature proof's mutations,** at `6018fd423`, in Chromium, Firefox and WebKit ([transcript](../reviews/sortable-handle-1/checks/mutations.txt)): m1 fails the 2 new rows, m2 (no handle from the receiver) fails 3 rows, and m3 (drag gets a disabled item's handle) fails 10 rows, in each engine. None survived.
- **`verify`** run 47810018747 passed on `6018fd423`, the last head with source changes ([transcript](../reviews/sortable-handle-1/checks/ci.txt)). `733b54aa2` and `7199c795d` carry `[noci]`. `verify` on this report's commit, which includes the merge of `main`, is pending when this report is written.
- **Markdown:** `oxfmt`, links checked by a scratch script that resolves each relative link from this file, and `git diff --check`. No linter is configured for Markdown.

## Size

Brotli bytes from `just size-reading`, at `47d328eaa` (after) and at `47d328eaa` with the four files of `src/list` from `origin/main` at `97793cc7f` (before). The full table is in [`checks/size-rows.tsv`](checks/size-rows.tsv). The rows have no limits yet (`repo:RD-24`).

| Row                     | Before | After | Delta |
| ----------------------- | -----: | ----: | ----: |
| `list/list-item`        |   2850 |  2886 |   +36 |
| `list/list-button-item` |   5387 |  5404 |   +17 |
| `list/list-link-item`   |   5627 |  5655 |   +28 |
| `list/sortable-list`    |  10413 | 10425 |   +12 |
| material-x's `complete` |  44492 | 44413 |   −79 |

- **The four list rows that grow** carry `sortItem`'s `handle()`, the item receiver's `handle()` or the list's new `handle` callback.
- **The other 49 rows don't change,** `list/list` and drag's rows included. That is the control: the change is confined to the sortable code of `src/list`.
- **`complete` is 79 bytes smaller.** The reading doesn't show why. No minified figure was read, and no bundle was compared. A second reading at `47d328eaa` gave the same figure in each row.

## Pending

- `verify` on the pushed head.
- The feature proof's acceptance of #607, now that `reviewer-1` is ruled and this report answers `reviewer-2`.
