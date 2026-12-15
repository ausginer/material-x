# The docked search view stays in the window — implementation report

**Implemented on 2026-12-15 by the implementer,** on `material-x/search-view-window-1`, for [#770](https://github.com/ausginer/material-x/issues/770) r2, from the [plan](search-view-window-plan.md) and [`repo:RD-113`](../decisions/RD-113.md) property 6 at `d7be3ac4b`.

## What is implemented

- **The placement,** as the plan's Design has it, in `src/search/search-view.ts`, `search-view.tpl.html` and `styles/view/main.styles.css`. The view reads the anchor's top and centre from `.anchor`, an element of its template that is `hidden` but during a read.
- **The rows:** 37 in `tests/search/search-view-window.browser.test.ts`, for each witness of the issue. The row for a removed view watches `.anchor`.
- **The documentation:** `src/search/search.mdx`, section _Layouts_, and the view's JSDoc.

Choices that the plan didn't name:

- **The `resize` listener is on the window of the host's document,** while the host is connected. It reads only while a docked view is open.
- **A row that the issue doesn't name:** the page scrolls and `layout` docks the view again in one task. It is the only row that fails when `.anchor` keeps its box between reads. The plan says that the box only during a read is what makes the read fresh in Chromium. With the box kept, the [probe](probes/kept-box.browser.test.ts.txt) reads the right place once a frame has passed since the scroll, and the old place in one task with the scroll, in the three engines ([readings](checks/kept-box.txt)). The row fails in Chromium and Firefox with that mutation, and passes in WebKit. Why WebKit passes it wasn't read.

## The stop at `28dbbc0e1`

The first implementation measured the dialog, as the plan then said. Once the page had scrolled under the open view, Chromium gave the bar's old place: with the bar moved from 400 to 150, a narrower window put the view at 400, and so did `layout` docking it. `RD-113`'s ruling of 2026-12-15 and the plan's change answer it. The [probe](probes/repeated-read.browser.test.ts.txt), [its readings](checks/repeated-read.txt) and [the ways that didn't help](checks/repeated-read-attempts.txt) are from before it.

## Verification

- **The final source and rows,** `tests/search`, `tests/core/hidden.browser.test.ts` and `tests/private-properties.browser.test.ts`, without the visual rows: Chromium 680 passed; Firefox 674 passed, 6 skipped; WebKit 673 passed, 7 skipped. The docked rows of `search-view.spec.browser.test.ts` are unchanged.
- **Format, lint and typecheck:** no error. ESLint ignores the CSS and HTML files. `search.mdx` has no formatter.
- **Witnesses** ([readings](checks/witnesses.txt)), as the number of rows that fail:

| Source                                  | Chromium | Firefox | WebKit |
| --------------------------------------- | -------- | ------- | ------ |
| as at 07cf6d937                         | 25       | 25      | 27     |
| as at 28dbbc0e1, which reads the dialog | 4        | 1       | 1      |
| the element keeps its box between reads | 1        | 1       | 0      |
| the insets without bounds               | 18       | 18      | 18     |
| the place never read                    | 6        | 12      | 6      |
| the height not limited by the room      | 3        | 3       | 3      |
| no read at a resize                     | 2        | 3       | 2      |
| no read when layout docks               | 1        | 2       | 1      |
| an open view read again by showModal()  | 1        | 1       | 1      |
| the listener kept after a removal       | 1        | 1       | 1      |
| a view without a box read               | 1        | 1       | 1      |

The first three lines were read with the 37 rows, the unmutated source's included, which fails none. The others were read with 36, before the last row was added. Each mutation but the one above fails a row in each engine.

## Size

`search/search-view` is 224 bytes larger after Brotli than before the unit, 4234 to 4458, and `complete` 186 bytes, 54717 to 54903. The architect's scratch patch read 4467 and 54857. The unit has no ceiling.

## Not run

- The visual rows, which run only in CI. None is expected to change.
- The suites outside the files above, which CI runs.
- Safari, a window with classic scrollbars, page zoom and pinch zoom.
