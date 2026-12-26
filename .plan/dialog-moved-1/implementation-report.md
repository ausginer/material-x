# A dialog or a search view that a page moves while it is open — implementation report

By the implementer on 2026-12-26, on the coordinator's task for [#1045](https://github.com/ausginer/material-x/issues/1045) r4, by the [plan](dialog-moved-plan.md). The readings are at `2185f89db`, which has `main` at `b29dc48bf`, except those of [the merge of #1141](#the-merge-of-1141-and-proof-1).

**Status: implemented** by #1150, with `main` at `e07b9e516` merged in, which has #1141.

## What there is

- **The hook** is `useCloseOnRemoval`, in `packages/material-x/src/core/utils/`. When the host is disconnected with its dialog open and not modal, it closes the dialog and finishes the dialog's own CSS transitions. Both elements connect it.
- **The rows** are the last `describe` of each element's file, for its two layouts. What they share is in `tests/moved-dialog.fixtures.ts`.
- **The documentation** is in the JSDoc of both elements, `dialog.mdx` and `search.mdx`.

## What the plan didn't foresee

- **The plan's example patch throws for a page's infinite animation.** It calls `finish()` on every animation of the dialog, and `finish()` throws an `InvalidStateError` on an infinite one, such as one that the page gives `::part(impl)`. The page then gets an uncaught error at a move whose exit runs. The hook finishes transitions alone, and one row more for each element and layout reads it.
- **The hook does nothing for a dialog that is closed.** `close()` would do nothing there either, but `getAnimations()` computes the style, which each removal of a closed dialog would pay for.

## The changes that the rows catch

Each was made alone and restored, with both files run whole. The counts are of the rows of both layouts, and the [readings](checks/rows-and-changes.txt) name each row.

| Change | Engine | Failing rows |
| --- | --- | --- |
| no hook in `mx-dialog` | Chromium | 22: its _Moved_ and _Removed_, and the infinite animation |
|  | Firefox | 24: these, and _`moveBefore()`_ |
| no hook in `mx-search-view` | Chromium | 22, as for `mx-dialog` |
|  | Firefox | 24, as for `mx-dialog` |
| the exit left running | Chromium | 12: the box in each _Moved_ of the search view and in `mx-dialog`'s with a parent that reads its layout, and the infinite animation |
|  | Firefox | none: it draws no exit |
| the dialog closed at every disconnection | Chromium | 4: _`moveBefore()`_ |
| the dialog closed only when the host is out of the document | Chromium | 40: _Moved_, and the infinite animation |
|  | Firefox | 44: these, and _`moveBefore()`_ |
| `open` removed in place of `close()` | Chromium | 16: the `close` in _Moved_ and _Removed_ |
| every animation finished, not only transitions | Chromium | 4: the infinite animation |

The change to _only when the host is out of the document_, which the plan expected and hadn't tried, fails _Moved_ as expected. _Closed first_ holds without the hook, as #1045 expects.

## Checks

| Engine   | Passed | Failed | Skipped |
| -------- | -----: | -----: | ------: |
| Chromium |    177 |      0 |       0 |
| Firefox  |    170 |      0 |       7 |
| WebKit   |    167 |      0 |      10 |

These are the two files whole. Of this unit's rows, only _`moveBefore()`_ is skipped, in WebKit, which doesn't have it.

- **In Chromium,** the behavior and spec rows of the dialog, the search and the bottom sheet, and `hidden`, `reduced-motion`, `closing-place`, `first-paint`, `axe`, `traits-baseline` and `slotted-content` pass: 1353 rows, 4 skipped.
- **Format, lint and typecheck** pass on the changed files. The typecheck needed `@ydinjs/core` and `@ydinjs/drag` built again in this slot.
- **The scan for legacy patterns** names two `click` listeners of older rows, and nothing of this unit.
- **Not run:** Safari itself, a screen reader, and the documentation's build, which is CI's.
- **`verify`** is pending on the pull request's head.

## The merge of #1141, and proof-1

On 2026-12-26, after the [feature proof](../reviews/dialog-moved-1/feature-proof-claude.md) of `1d40a1cc1`.

- **`search-view.ts`:** both sides stay. The call of the hook comes first, and after it #1141's `close` listener, which fires the host's `close` only for the dialog's own.
- **`search-view.browser.test.ts`:** the imports of both sides, #1141's `cdp` and this unit's `nextPaint`. No row changed.
- **proof-1 is accepted and repaired.** The hook calls `getAnimations()` without `subtree`. The dialog's own transitions keep its box, and every other motion in it ends with the box. A comment says so.
- **What a page sees is what the proof read.** Neither the merge nor the repair changes what a move or a removal does.

In Chromium, the two files pass, 184 rows, 7 of them from #1141. All behavior rows of the dialog and the search pass: 301, with 4 skipped. Of the changes above, the two of the loop were repeated on the repaired hook, and fail the same rows: 12 with the exit left running, and 4 with every animation finished. Lint, format and typecheck pass.

## Size

`aube exec just size` in `packages/material-x`, Brotli bytes, with and without the hook on the same tree, with `main` at `e07b9e516`. No other row changes.

| Row                  | Before | After |
| -------------------- | -----: | ----: |
| `dialog/dialog`      |   3781 |  3862 |
| `search/search-view` |   5627 |  5648 |
| `complete`           |  59631 | 59702 |

## Next

The recheck of the merge and of proof-1. The text for `.agents/docs/accessibility.md` is a unit of its own, as the plan says.
