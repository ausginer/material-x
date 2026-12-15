# The docked search view stays in the window — implementation report

**Implemented on 2026-12-15 by the implementer,** on `material-x/search-view-window-1`, for [#770](https://github.com/ausginer/material-x/issues/770) r2, from the [plan](search-view-window-plan.md) and [`repo:RD-113`](../decisions/RD-113.md) property 6 at `d7be3ac4b`. **Changed the same day** for #770 r4 and the plan's [_The feature proof's findings_](search-view-window-plan.md#the-feature-proofs-findings) at `6a95926b0`.

**Changed again the same day** for the plan's ruling at `2f4c6059b` on the two docked visual rows. See [_The stop on the docked visual row_](#the-stop-on-the-docked-visual-row).

## What is implemented

- **The placement,** as the plan's Design has it, in `src/search/search-view.ts`, `search-view.tpl.html` and `styles/view/main.styles.css`. The view reads the anchor's top and centre from `.anchor`, an element of its template that is `hidden` but during a read.
- **The rows:** 45 in `tests/search/search-view-window.browser.test.ts`, for each witness of the issue. The row for a removed view watches `.anchor`.
- **The documentation:** `src/search/search.mdx`, section _Layouts_, and the view's JSDoc.

Choices that the plan didn't name:

- **The `resize` listener is on the window of the host's document,** while the host is connected. It reads only while a docked view is open, in the two frames after the event.

## The feature proof's findings

- **The merge of `origin/main`** at `325b52aae` is `39a29e7ae`. Its one conflict was the imports of `search-view.ts`. The `keydown` and `close` listeners are `main`'s, added once at construction, and the window's `resize` listener follows the connection.
- **proof-1:** both docked rows open the view over a page that is already scrolled to the frame's top, by 24px, with the top app bar in its state `scrolled` and its colour settled. The body keeps its padding, and no baseline changed.
- **proof-2:** the lengths that the view reads are divided by the dialog's zoom, which is the measured element's width over 100px. The height's bound is `200%`. Four rows.
- **proof-3:** the place is read in the next frame and in the one after, after an opening, a docking and a `resize` event. An opening and a docking also read it at once. Four rows.
- **proof-4:** the row that docks the view in the task that scrolled the page reads the header in that task. Its comment says why WebKit passes it when the element keeps its box.

## The stop on the docked visual row

**Both docked rows failed at `cd9ab22aa`, with the fixture that the plan first ruled,** which had no padding above and below the frame. `verify` run 49529584482 counts 54799 pixels in `search-view-docked.png` and 1682 in `search-view-docked-forced-colors.png`. This report first named the first row alone.

- **`search-view-docked.png`:** in the committed image the page is scrolled by 24px, because the screenshot scrolled it, so the top app bar has the colour of its state `scrolled`. A page without the padding has nothing to scroll, and the app bar has its colour at rest.
- **`search-view-docked-forced-colors.png`:** the state has no colour there. Chromium draws the results' text with subpixel antialiasing over a page at rest, and in greyscale over a scrolled one. This machine draws all text in greyscale, so the first readings here didn't show it ([readings](checks/docked-visual-rows.txt), [probe](probes/docked-visual-rows.browser.test.ts.txt)). That is also why they count unequal pixels in rows 22 to 41, the bar's line of text, with every fixture.

**The candidate that this report proposed isn't the fixture.** It kept the padding and scrolled the page to its end, at 48px. The report said that the screenshot then has nothing left to scroll, which is wrong: the screenshot scrolls the page back to 24px.

**The plan's second ruling is what the rows have now:** the page is scrolled by 24px before the view opens, and the screenshot scrolls nothing ([the architect's readings](checks/docked-visual-scroll.txt)). Read again here with the rows' own code, in a scratch copy of the file whose two docked rows count the unequal pixels of their first capture, with the architect's [font configuration](probes/docked-visual-scroll.fonts.conf.txt) ([readings](checks/docked-visual-fixture.txt)):

| Fixture | `search-view-docked.png` | `search-view-docked-forced-colors.png` |
| --- | --- | --- |
| as ruled, in each of 3 runs | 0 | 0 |
| the same, without the scroll before the view opens | 75233 | 7339 |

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

- The visual rows as such, which run only in CI. The section on the docked visual row has what was read of the docked ones here.
- Firefox and WebKit after the findings, which CI runs.
- The suites outside the files above, which CI runs.
- Safari, a window with classic scrollbars, the browser's page zoom and pinch zoom.
