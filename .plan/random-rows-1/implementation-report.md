# Three rows that failed at random — implementation report

By the implementer, 2027-01-02, for [#1413](https://github.com/ausginer/material-x/issues/1413) r1 and [#1418](https://github.com/ausginer/material-x/issues/1418) r1, from `981d45702`. Only rows change, and no source of a component does.

**Status: implemented.** All the required properties of both findings are met. The cause of #1418's failure is still unknown, so its press row can fail again. Its message then says which state it found.

## What changed

- **The two rows on a page's `--md-fab-level`** in `navigation-rail.spec.browser.test.ts` end the level's transition with `settleAnimations` before they read the shadow. They waited for one frame before, in which the level could still be 0.
- **The row on the page's own call** in `side-sheet-change.browser.test.ts` gives the frame's field its focus with `focus()` before the change, and presses nothing.
- **The row on the press** keeps its real press and its two conditions. When they don't hold, the message also gives the active element of the frame's document, `hasFocus()` of both documents, and the target of the last `mousedown` in the frame's document, or `none`.

The four values are text in the message and not properties of the compared object. Vitest shortens a long diff, and a first version that compared an object lost the last three of them.

## Rows

Both files, one engine after another:

| File | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `navigation-rail.spec.browser.test.ts` | 138 pass | 138 pass | 138 pass |
| `side-sheet-change.browser.test.ts` | 46 pass | 46 pass | 44 pass, 2 skipped |

The two skipped rows need a browser that stops at a scroller for Tab.

## Witnesses

Each change below was made alone in its file and taken back after the run.

| Finding, property | Change | Engines | Result |
| --- | --- | --- | --- |
| #1413, 1 | The rows as they were, without their wait for a frame | Chromium | Both fail |
| #1413, 1 | The new rows, which have no wait for a frame | All three | Both pass |
| #1413, 2 | `!important` on the rail's `--md-fab-level` of `::slotted([slot='fab'])` | Chromium | Both fail, and the file's other 136 pass |
| #1418, 1 | `setTimeout(() => dialog.focus())` at the end of a change in `useDialogLayer.ts` | Chromium | The row on the page's call fails at both changes, and so do other rows on focus |
| #1418, 2 and 3 | The field is `visibility: hidden` at the press | All three | The press row fails in its setup, at both changes |

The message of the last one, the same in the three engines:

```text
AssertionError: the frame’s active element: body, the frame’s hasFocus(): true, the page’s hasFocus(): true, the frame’s last mousedown: body: expected [ <iframe …(2)></iframe>, false ] to deeply equal [ <iframe …(2)></iframe>, true ]
```

## Limits

- The random failures themselves weren't reproduced here. The architect's readings of both, which the findings name, show how often they come.
- The witnesses of #1413 and of #1418's property 1 ran in Chromium only.
