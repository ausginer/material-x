# The docked search view stays in the window — implementation report

**Implemented on 2026-12-15 by the implementer,** on `material-x/search-view-window-1`, for [#770](https://github.com/ausginer/material-x/issues/770) r2, from the [plan](search-view-window-plan.md) and [`repo:RD-113`](../decisions/RD-113.md) property 6 at `d7be3ac4b`. **Changed the same day** for #770 r4 and the plan's [_The feature proof's findings_](search-view-window-plan.md#the-feature-proofs-findings) at `6a95926b0`.

**One point is open: the docked visual row doesn't match its committed image with the fixture that the plan rules.** See [_The stop on the docked visual row_](#the-stop-on-the-docked-visual-row).

## What is implemented

- **The placement,** as the plan's Design has it, in `src/search/search-view.ts`, `search-view.tpl.html` and `styles/view/main.styles.css`. The view reads the anchor's top and centre from `.anchor`, an element of its template that is `hidden` but during a read.
- **The rows:** 45 in `tests/search/search-view-window.browser.test.ts`, for each witness of the issue. The row for a removed view watches `.anchor`.
- **The documentation:** `src/search/search.mdx`, section _Layouts_, and the view's JSDoc.

Choices that the plan didn't name:

- **The `resize` listener is on the window of the host's document,** while the host is connected. It reads only while a docked view is open, in the two frames after the event.

## The feature proof's findings

- **The merge of `origin/main`** at `325b52aae` is `39a29e7ae`. Its one conflict was the imports of `search-view.ts`. The `keydown` and `close` listeners are `main`'s, added once at construction, and the window's `resize` listener follows the connection.
- **proof-1:** the docked rows' page has no padding above and below the frame. The header is over its bar, at the same place as in the committed images, and the docked row's image still differs. That is the stop below.
- **proof-2:** the lengths that the view reads are divided by the dialog's zoom, which is the measured element's width over 100px. The height's bound is `200%`. Four rows.
- **proof-3:** the place is read in the next frame and in the one after, after an opening, a docking and a `resize` event. An opening and a docking also read it at once. Four rows.
- **proof-4:** the row that docks the view in the task that scrolled the page reads the header in that task. Its comment says why WebKit passes it when the element keeps its box.

## The stop on the docked visual row

**`search-view-docked.png` can't match the ruled fixture.** In the committed image the page is scrolled by 24px, because the screenshot scrolled it, so the top app bar is in its state `scrolled` and has that state's colour. The ruled fixture has nothing to scroll, so the app bar has its colour at rest. The plan's reading _V_ is of places, and not of colours. The plan has the implementer stop here, and no baseline was changed. The fixture on the branch is the ruled one.

Read on this machine, with each unequal pixel counted ([readings](checks/docked-visual-rows.txt), [probe](probes/docked-visual-rows.browser.test.ts.txt)):

| Fixture | `search-view-docked.png` | `search-view-docked-forced-colors.png` |
| --- | --- | --- |
| as ruled | 53874, in rows 0 to 264 | 1743, in rows 4 to 268 |
| the body's padding kept, and the page scrolled to its end before the view opens | 1587, in rows 22 to 41 | 1713, in rows 22 to 41 |

Rows 22 to 41 are the line of text in the bar, where this machine may draw the glyphs unlike GitHub's runner. That cause wasn't read. The second fixture is a candidate for the architect and isn't on the branch. It keeps the app bar's state `scrolled`, and the screenshot has nothing left to scroll. In the forced colors row the two fixtures differ by 30 pixels outside those rows, and why wasn't read. Only `verify` can say whether either passes.

## The stop at `28dbbc0e1`

The first implementation measured the dialog, as the plan then said. Once the page had scrolled under the open view, Chromium gave the bar's old place: with the bar moved from 400 to 150, a narrower window put the view at 400, and so did `layout` docking it. `RD-113`'s ruling of 2026-12-15 and the plan's change answer it. The [probe](probes/repeated-read.browser.test.ts.txt), [its readings](checks/repeated-read.txt) and [the ways that didn't help](checks/repeated-read-attempts.txt) are from before it.

## Verification

At the final source and rows, in Chromium:

- **`tests/search`, `tests/core/hidden.browser.test.ts` and `tests/private-properties.browser.test.ts`,** without the visual rows: 688 passed. The docked rows of `search-view.spec.browser.test.ts` are unchanged.
- **Format, lint and typecheck:** no error. ESLint ignores the CSS and HTML files. `search.mdx` has no formatter.
- **Witnesses** ([readings](checks/findings-witnesses.txt)), as the number that fail of the 163 rows of the window file and the view's spec file:

| Source                                                | Rows that fail |
| ----------------------------------------------------- | -------------- |
| as at f8ff7ca4f, with main merged                     | 8              |
| unmutated                                             | 0              |
| resize read once in the next frame                    | 1              |
| no later reads: the place is read in the event        | 4              |
| no read in the next frames at an opening or a docking | 2              |
| no read at once at an opening or a docking            | 1              |
| no listener for the resize                            | 4              |
| the lengths not divided by the zoom                   | 3              |
| 200dvh for 200%                                       | 1              |
| the element keeps its box between reads               | 1              |
| an open view read again by showModal()                | 1              |
| the listener kept after a removal                     | 1              |
| a view without a box read                             | 1              |

At `f8ff7ca4f`, each of the eight rows for proof-2 and proof-3 fails. The row for a frame callback is the one that fails when a resize reads only in the next frame, as #770 asks.

**Before the findings,** the three engines ran the first 37 rows, with the mutations of the sheet's bounds and height ([readings](checks/witnesses.txt)). The feature proof repeated them.

## Size

After Brotli, in bytes, at `origin/main` at `325b52aae` and with this branch's `src/search`:

| Row                  | `main` | This branch | Difference |
| -------------------- | ------ | ----------- | ---------- |
| `search/search-view` | 4120   | 4418        | 298        |
| `complete`           | 54648  | 54936       | 288        |

Before the findings the two differences were 224 and 186. Rows whose source didn't change differ by up to 54 bytes between the two builds, so a part of `complete`'s difference may be that. The unit has no ceiling.

## Not run

- The visual rows as such, which run only in CI. The stop above has what was read of the docked ones here.
- Firefox and WebKit after the findings, which CI runs.
- The suites outside the files above, which CI runs.
- Safari, a window with classic scrollbars, the browser's page zoom and pinch zoom.
