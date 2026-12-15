# The docked search view stays in the window — implementation report

**Returned at the plan's stopping boundary on 2026-12-15, by the implementer.** The [plan](search-view-window-plan.md) is implemented on `material-x/search-view-window-1` over `07cf6d937`, for [#770](https://github.com/ausginer/material-x/issues/770) r1. Chromium doesn't hold one bullet of [`repo:RD-113`](../decisions/RD-113.md) property 6 with the plan's read, so there is no pull request, and the decision's status stays unimplemented.

## What Chromium doesn't hold

Property 6 says that the view takes its place from the anchor when the window's size changes and when `layout` docks it while it is open. Once the page has scrolled under the open view, Chromium reads the anchor's old place from the dialog. Firefox and WebKit read the new one.

- **A bar at 400, the view opened, the page scrolled by 250, then the window narrowed:** the bar is at 150 and Chromium puts the view at 400. The same happens when `layout` docks a full-screen view after the scroll.
- **The view closed, the page scrolled and the view opened again in one task:** Chromium reads the old place too. With a frame between the close and the scroll, this wasn't read.
- **The view is still whole in the window,** because the bounds apply to whatever was read. It is off its bar.

The [probe](probes/repeated-read.browser.test.ts.txt) and [its readings](checks/repeated-read.txt) cover five kinds of bar, in the page, in a pane, fixed, sticky and transformed, in both directions. Chromium seems to keep the scroll offset that it had for the dialog when the dialog's box was made. The specification of anchor positioning has such a remembered offset, and Chromium's source wasn't read. These didn't make the read fresh in Chromium: `display: none` or `position: absolute` on the dialog before the read in the same task, and the view's width held as a length between reads, so that no style of the open dialog used an anchor function. Reading with `position: absolute` is wrong in the three engines in other cases. [Their readings](checks/repeated-read-attempts.txt) are from earlier forms of the probe.

**A read that holds in the probe:** a new element for each read, in place of the dialog. It is a `popover="manual"` appended to the dialog with `position-anchor: inherit`, shown, measured and removed in one task. It read the bar's place in each case in Chromium and WebKit, and in Firefox in each but the transformed bar, which the plan's limits already name. Focus and the results' scroll position stayed. It isn't implemented: the plan's Design says that the dialog is measured, and the element is an exception to what the template holds, for the time of a read (`repo:RD-129`).

**For the architect:** whether the read moves to such an element, or the property excludes a place read after a scroll in Chromium. Two rows wait for the answer and aren't in the suite, because they fail in Chromium. They pass in Firefox and WebKit: the anchor's new place is covered when the window narrows after the page scrolled, and when `layout` docks the view after it.

## What is implemented

- **The placement,** as the plan's Design has it, in `src/search/search-view.ts` and `src/search/styles/view/main.styles.css`.
- **The rows:** 34 in `tests/search/search-view-window.browser.test.ts`, for each witness of the issue.
- **The documentation:** `src/search/search.mdx`, section _Layouts_, and the view's JSDoc.

Choices that the plan didn't name:

- **`showModal()` on an open view doesn't read the place again,** because the property names the three moments of a read. A page's shortcut can call it twice.
- **The `resize` listener is on the window of the host's document,** while the host is connected. It reads only while a docked view is open.

## Verification

- **The final source and rows,** `tests/search`, `tests/core/hidden.browser.test.ts` and `tests/private-properties.browser.test.ts`, without the visual rows: Chromium 677 passed; Firefox 671 passed, 6 skipped; WebKit 670 passed, 7 skipped. The docked rows of `search-view.spec.browser.test.ts` are unchanged.
- **Format, lint and typecheck:** no error. ESLint ignores the CSS file. `search.mdx` has no formatter.
- **Witnesses** ([readings](checks/witnesses.txt)): at `07cf6d937`, 24 of the 34 rows fail in Chromium, 24 in Firefox and 26 in WebKit. Each of nine mutations fails a row in the three engines, with one exception: an open view read again by `showModal()` passes in Chromium, which reads the old place there for the reason above.

## Size

`search/search-view` is 231 bytes larger after Brotli, 4234 to 4465, and `complete` 160 bytes, 54717 to 54877. The plan's scratch patch read 130 and 148. Why they differ wasn't read. The unit has no ceiling.

## Not run

- The visual rows, which run only in CI. No pull request is open, so CI hasn't run them.
- The suites outside the files above.
- Safari, a window with classic scrollbars, page zoom and pinch zoom.
