# The docked search view's height on a zoomed page: implementation report

**Implemented on 2026-12-21 by the implementer,** on `material-x/search-view-zoom-1` from `main` at `2174350cd`, for [#903](https://github.com/ausginer/material-x/issues/903) r1. [`repo:RD-113`](../decisions/RD-113.md) property 6 governs it, and no decision changes.

**The Safari run that #903 asks for is not started.** It waits for the owner's answer on spending one of his two runs. Until it is read, no reading shows the repair in Safari 27.2.

## What is implemented

- **The declaration:** the docked view's `max-block-size` is `min(200% / 3, 100% - <the top>)`, with the `clamp()` that it had, and its comment says the three things that #903 lists. No other declaration changes.
- **The tolerance:** the row _"should be two thirds of the window with many results, which scroll"_ of `search-view.spec.browser.test.ts` accepts a height within 0.05px, in both directions. Its other two values are compared exactly.
- **The note** at the end of item 6 of _Design_ in the [plan of #770](../search-view-window-1/search-view-window-plan.md).

## Verification

At `69028ca15`, in Chromium:

- **The three files of the view** in `tests/search`, `search-view-window.browser.test.ts`, `search-view.spec.browser.test.ts` and `search-view.browser.test.ts`: 243 passed. The window file is unchanged.
- **With `199%` for `200%`,** both cases of the row with the tolerance fail, with 477.59375px where 480px is expected. The window file's row under the zoom fails too, with the same height. The other 174 rows of the window file and the spec file pass.
- **Format, lint and typecheck:** no error. ESLint ignores the CSS file.

These rows don't show the repair, because the three engines of `verify` pass the row under the zoom with and without it.

## Size

After Brotli, in bytes, with the sheet of `2174350cd` and with this one. Each was built and read twice, with the same result:

| Row                  | `main` | This branch | Difference |
| -------------------- | ------ | ----------- | ---------- |
| `search/search-view` | 4579   | 4569        | -10        |
| `complete`           | 55448  | 55588       | +140       |

The other 54 rows don't move. The view's sheet, `main.css.js`, is the only built module that differs, and it is 12 bytes smaller before compression. So the 140 bytes of `complete` come from how Brotli compresses the whole bundle, and not from added code. The rows have no limit yet.

## Not run

- Safari, as above.
- Firefox and WebKit, the visual rows and the other suites, which CI runs.
