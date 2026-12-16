# The docked search view stays in the window — implementation report

**Implemented on 2026-12-15 by the implementer,** on `material-x/search-view-window-1`, for [#770](https://github.com/ausginer/material-x/issues/770) r2, from the [plan](search-view-window-plan.md) and [`repo:RD-113`](../decisions/RD-113.md) property 6 at `d7be3ac4b`. **Changed the same day** for #770 r4 and the plan's [_The feature proof's findings_](search-view-window-plan.md#the-feature-proofs-findings) at `6a95926b0`.

**Changed again the same day** for the plan's ruling at `2f4c6059b` on the two docked visual rows. See [_The stop on the docked visual row_](#the-stop-on-the-docked-visual-row).

**Changed a third time on 2026-12-16** for #770 r5 and the plan's [_The recheck's findings_](search-view-window-plan.md#the-rechecks-findings) at `32cb46cfc`. See [_The recheck's findings_](#the-rechecks-findings).

**Changed a fourth time the same day** for #770 r6 and the plan's [_The second recheck's findings_](search-view-window-plan.md#the-second-rechecks-findings) at `0b2017643`. See [_The second recheck's findings_](#the-second-rechecks-findings).

## What is implemented

- **The placement,** as the plan's Design has it, in `src/search/search-view.ts`, `search-view.tpl.html` and `styles/view/main.styles.css`. The view reads the anchor's top and centre from `.anchor`, an element of its template. It is a `popover="manual"` that the view shows for the read and hides after it.
- **The rows:** 58 in `tests/search/search-view-window.browser.test.ts`, for each witness of the issue.
- **The documentation:** `src/search/search.mdx`, section _Layouts_, and the view's JSDoc.

Choices that the plan didn't name:

- **The `resize` listener is on the window of the host's document,** while the host is connected. It reads only while a docked view is open, in the two frames after the event.

## The feature proof's findings

- **The merge of `origin/main`** at `325b52aae` is `39a29e7ae`. Its one conflict was the imports of `search-view.ts`. The `keydown` and `close` listeners are `main`'s, added once at construction, and the window's `resize` listener follows the connection.
- **proof-1:** both docked rows open the view over a page that is already scrolled to the frame's top, by 24px, with the top app bar in its state `scrolled` and its colour settled. The body keeps its padding, and no baseline changed.
- **proof-2:** the lengths that the view reads are divided by the dialog's zoom, which is the measured element's width over 100px. The height's bound is `200%`. Four rows.
- **proof-3:** the place is read in the next frame and in the one after, after an opening, a docking and a `resize` event. An opening and a docking also read it at once. Four rows.
- **proof-4:** the row that docks the view in the task that scrolled the page reads the header in that task. Its comment says why WebKit passes it when the element keeps its box.

## The recheck's findings

- **The merge of `origin/main`** at `cb0f253de` is `3c8e3fd6c`. It had no conflict.
- **proof-5:** the measured element is a popover, so it is in the top layer during the read. The sheet takes away the browser's insets, margin, padding and border of a popover. Four rows: after an opening animation from a `transform` that moves the dialog has ended, after one that scales it has ended, with a `filter`, and with a `filter` after a `resize` event that follows a move of the bar. The animation of the first two is long and the row ends it, so each read of the opening runs while it plays.
- **proof-6:** one row closes the view, scrolls the page, opens the view again and reads the header as `showModal()` returns.
- **proof-7:** the comment on `max-block-size` says that two thirds of the window can be rounded down inside `min()`, and names no engine.
- **`currentCSSZoom`:** the comment says only why the width gives the zoom.

**What differs from the plan,** in two rows for a view that the page removes:

- **The row for the `resize` listener watches the dialog's `checkVisibility()`,** and not `.anchor`. A removed view has no box, so a read now ends at that call. With the row as it was, a listener that stays after the removal passed every row in Chromium.
- **A row is new for a view that the page removes in the task that opened it.** The reads of the next two frames find it removed, and `showPopover()` would throw there. The plan's _Design_ 3 has the property, and no row had it.

Each new row and each changed one fails with the mutation that it is for, in the three engines ([readings](checks/recheck-witnesses.txt)), as the number that fail of the 169 rows of the window file and the view's spec file:

| Source | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| unmutated | 0 | 0 | 0 |
| src/search as at c12cc75a8 | 4 | 4 | 4 |
| the measured element is hidden, and not a popover | 4 | 4 | 4 |
| no read at once at an opening | 1 | 1 | 1 |
| no read at once at a docking | 1 | 1 | 1 |
| the browser's styles of a popover are kept | 29 | 34 | 28 |
| the element keeps its box between reads | 1 | 1 | 0 |
| the lengths not divided by the zoom | 3 | 3 | 3 |
| a view without a box is read | 1 | 1 | 1 |
| a removed view is read | 1 | 1 | 1 |
| the listener stays after a removal | 1 | 1 | 1 |

- **The four rows of proof-5** are the ones that fail in the second and the third line.
- **The row of proof-6** is the one that fails with no read at once at an opening.
- **The element that keeps its box** passes in WebKit, as #770 and the row's comment say.

## The second recheck's findings

- **The merge of `origin/main`** at `a1a4504b2` is `df989747e`. It had no conflict, and changed nothing in `packages/`.
- **proof-8:** the view gives the measured element a box for the read, whether the browser shows it as a popover or refuses to. The refusal is the only error that the view passes over. Five rows: a view opened again in a `beforetoggle` listener and at the focus that <kbd>Escape</kbd> returns, `layout` docking it again in such a listener, the bar that the page then moves, and a `filter` on the part `impl`.
- **The gap:** one row has an `auto` popover in the open view, which is still open after a `resize` event.
- **A surface that opens later:** one row has the bar and the view in a modal dialog that the page opens after the view is in the page.

Nothing differs from the plan. The comment in `search-view.ts` on a removed view no longer says that showing its popover throws, because the read now passes over that error. A removed view still isn't read, and its row still holds that.

Each new row fails with the mutation that it is for, in the three engines ([readings](checks/second-recheck-witnesses.txt)), as the number that fail of the 176 rows of the window file and the view's spec file:

| Source | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| unmutated | 0 | 0 | 0 |
| src/search as at 234d0e9b5 | 5 | 5 | 5 |
| a refused read is left to the next frames | 3 | 3 | 3 |
| the popover is kept shown, with a box only during a read | 1 | 1 | 1 |
| an auto popover | 1 | 1 | 1 |
| a refused element gets no box | 3 | 3 | 3 |
| the measured element is not a popover | 5 | 5 | 5 |
| the element keeps its box between reads | 1 | 1 | 0 |
| a removed view is read | 1 | 1 | 1 |

- **As at `234d0e9b5`,** the five rows of proof-8 fail. The row for the `auto` popover and the row for the later dialog hold there, as #770 says.
- **A refused read that is left to the next frames** fails the three rows that read the place at once. So does a refused element that gets no box.
- **The popover that is kept shown** fails only the row for the later dialog, and **the `auto` popover** only the row for the page's popover.
- **The last three lines** repeat mutations of the first recheck, because the lines of the read that they change are new. In the first of them, the fifth row is the new one with a `filter`. WebKit passes the element that keeps its box, as before.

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

At `d7b6978d9`, in Chromium:

- **`tests/search`, `tests/core/hidden.browser.test.ts` and `tests/private-properties.browser.test.ts`,** without the visual rows: 701 passed. The docked rows of `search-view.spec.browser.test.ts` are unchanged.
- **Format, lint and typecheck:** no error. ESLint ignores the CSS and HTML files. `search.mdx` has no formatter.
- **Witnesses after the feature proof's findings** ([readings](checks/findings-witnesses.txt)), as the number that fail of the 163 rows of the window file and the view's spec file:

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

The line _no read at once at an opening or a docking_ counts the docking's row alone. The row for the opening is the recheck's, above.

**Before the findings,** the three engines ran the first 37 rows, with the mutations of the sheet's bounds and height ([readings](checks/witnesses.txt)). The feature proof repeated them.

## Size

After Brotli, in bytes, at `d7b6978d9` with the `src/search` of `origin/main` at `a1a4504b2`, and with this branch's `src/search`:

| Row                  | `main` | This branch | Difference |
| -------------------- | ------ | ----------- | ---------- |
| `search/search-view` | 4110   | 4444        | 334        |
| `complete`           | 54764  | 54877       | 113        |

The second recheck's findings are 12 bytes of `search/search-view`, over 4432 with the `src/search` of `234d0e9b5`, as the plan read. `complete` is 43 bytes smaller than the 54920 there.

At the recheck's head the two differences were 298 and 288, read over `325b52aae`. Rows whose source didn't change differ by up to 36 bytes between the two builds, so a part of each difference may be that. The unit has no ceiling.

## Not run

- The visual rows as such, which run only in CI. The section on the docked visual row has what was read of the docked ones here.
- Firefox and WebKit for the files other than the window file and the view's spec file, which CI runs.
- The suites outside the files above, which CI runs.
- Safari, a window with classic scrollbars, the browser's page zoom and pinch zoom.
