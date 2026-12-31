# A docked search view low in a zoomed window: implementation report

**Implemented on 2026-12-22 by the implementer,** on `material-x/search-view-room-1` from `main` at `a016182f9`, for [#920](https://github.com/ausginer/material-x/issues/920) r1. [`repo:RD-113`](../decisions/RD-113.md) property 6 governs it. No decision and no source changes.

**The row** is _"should end at the window’s bottom with 30 results and an anchor low in the window"_, in `packages/material-x/tests/search/search-view-window.browser.test.ts`, with the other rows under a CSS `zoom`. The root element has a `zoom` of 1.5, and the anchor's top is 300px from the top of a window 720px tall. The row reads the dialog's bottom, within 0.05px of the window's.

## Readings

Each is a run of the whole file in one engine, with the row in the working tree on `a016182f9`. The mutation is #920's: `100dvh` for the `100%` of the room in the view's `max-block-size`, in `packages/material-x/src/search/styles/view/main.styles.css`.

| Engine | Without the mutation | With the mutation | The view's bottom with the mutation |
| --- | --- | --- | --- |
| Chromium | 60 passed | 1 failed and 59 passed | 779.984375px |
| Firefox | 60 passed | 1 failed and 59 passed | 780px |
| WebKit | 60 passed | 1 failed and 59 passed | 780px |

The new row is the one that fails in each engine. The other 59 rows don't detect the mutation.

**Not read:** Safari. #920 leaves it to the first scheduled run after the merge.
