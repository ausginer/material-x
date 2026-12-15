# The docked search view stays in the window

**Status: decided as the third amendment of [`repo:RD-113`](../decisions/RD-113.md), property 6, with no question open. Ready for an implementer.** Written by the architect on 2026-12-15, on `material-x/search-view-window-1` from `origin/main` at `d6ff2dd99`, on the coordinator's task for [#770](https://github.com/ausginer/material-x/issues/770). The issue's body is the contract and has the witnesses, the decision has the properties, and this plan has the readings, the design and the work. Between `e148763e1`, which the issue was read at, and `d6ff2dd99`, nothing changed in `src/search` or `tests/search`.

## Readings

**What the issue left open: why Firefox ignores the clamp.** Firefox computes `anchor()` from the anchor's place in the unscrolled page, and moves the drawn box by the scroll afterwards. With the bar at 1860 in a page scrolled to 1500, `clamp(0px, anchor(top), 100% - 240px)` gives 480, and the view is drawn at -1020, which is 480 less 1500. With the bar at 16 it gives 16, and the view is drawn at -1484. So no expression in the inset can bound the drawn box there ([readings](checks/css-candidates.txt), _clamp_, _scrolled middle 30_ and _above_).

**What the issue didn't name: the page scrolls under an open view.** As shipped, the view goes with its bar. A real wheel over the results scrolls the page once the results are at their end. In Chromium and Firefox the view's top, with the search field, leaves the window after a few more turns ([readings](checks/wheel.txt)). With the page scrolled by another 900px, a view at 100 is at -800 in Chromium and Firefox and at -18 in WebKit. With the clamp, Chromium still moves the open view out of the window, because it computes `anchor()` once and then moves the drawn box with the scroll.

**The stylesheet alone** ([probe](probes/css-candidates.browser.test.ts.txt), [readings](checks/css-candidates.txt)). Four candidates, and none holds in the three engines:

| Candidate | Where it fails |
| --- | --- |
| Clamped `anchor()` insets | Firefox, whenever the page is scrolled and the bound applies. Chromium, when the page scrolls under the open view. 30 results pass the window's bottom in the three engines |
| The same, with `max-block-size: stretch` | Firefox and Chromium, as above. The results move the view in Firefox and WebKit, and pass the window's bottom in Chromium |
| `position-try-fallbacks` to the window's edges | The three engines keep the first position with the bar above the window. The number of results decides the view's position |
| `position-area: span-bottom` with the height as a percentage of the area | The three engines with the bar above. Chromium and WebKit with the bar at the bottom or below |

**The decided placement** ([probe](probes/window-placement.browser.test.ts.txt), [readings](checks/window-placement.txt)). 15 places of the bar in a left-to-right page and 14 in a right-to-left one, in the three engines. They include a bar in a scrolled pane, in a page scrolled sideways, in a fixed app bar and in a transformed ancestor. The view is whole in each, as it opens and when opened again, and the page doesn't move in any. In the left-to-right page the view is also whole with 0 and 30 results, after the page scrolls by 200px and 900px under it, and in a 700x400 window.

**The existing rows.** With a scratch patch of the design, `tests/search` and `tests/core/hidden.browser.test.ts` pass in the three engines ([readings](checks/size.txt)). The patch isn't on the branch.

## Design

What the decision leaves to the implementation, and why this shape:

1. **The place is read after `showModal()`, in the same task.** The dialog is measured once with the page's anchor rules unbounded: `anchor(top)`, and the physical `left` that centres it, as the stylesheet has them today. Its box is then in the window's coordinates in each engine. Nothing is painted between. A closed dialog has no box, so it can't be read before it opens.
2. **The stylesheet places the dialog by the two lengths read,** each bounded by the window. With plain lengths no engine moves the box with the page's scroll, and the bounds follow the window's size without a script.
3. **Before a read, the bounded `anchor()` is the fallback.** It places the view where the view can't be read, such as one that the page opens while it is `hidden`. A view without a box isn't read, and keeps the place that it had.
4. **The unbounded style never applies while the dialog takes focus.** Chromium and WebKit scroll the page to a field that is outside the window when `showModal()` focuses it.
5. **The place is read again** when the window's size changes and when `layout` becomes `docked`, while the view is open. A page that follows the documented `matchMedia` snippet docks an open view after the window's `resize` event, so the resize alone doesn't cover it. No listener on the window is left by a view that is removed.
6. **The height** is the lesser of two thirds of the window and the room below the view's top, under the existing `min-block-size`. **Firefox rounds `min(100dvh * 2 / 3, …)` down to 479.98px in a 720px window,** which fails the existing row. With the division outside `min()` it gives 480px: `calc(min(200dvh, (100% - <the top>) * 3) / 3)` ([readings](checks/two-thirds.txt)).
7. **New private properties** that the sheet reads are unset in its `@layer`, as its comment there says.

## Work

For the implementer, on this branch:

1. The placement, in `src/search/styles/view/main.styles.css` and `src/search/search-view.ts`.
2. The rows that the issue's witnesses name, in `tests/search/`. A row that scrolls the page or changes the window restores both.
3. The documentation: the sentence that the issue names in `src/search/search.mdx`, and the view's JSDoc paragraph on the docked view, which says the same in its own words.
4. The report, with the size rows `search/search-view` and `complete`.
5. The status sentence of `RD-113`'s third amendment, once the pull request has its number.

No visual row is expected to change, because the fixtures' docked views have room over their anchors. If one does, the implementer stops and returns it.

**The unit needs a feature proof.** Its mechanism is the top layer, anchor positioning and scrolling, which the engines implement differently.

**Stopping boundary.** If an engine can't hold a property of the decision, the implementer returns with the probe.

## Costs and limits

- **Size:** `search/search-view` is 130 bytes larger after Brotli, 4234 to 4364, and `complete` 148 bytes, with the scratch patch ([reading](checks/size.txt)). The unit has no ceiling.
- **Opening** computes the page's layout once more, and so does each `resize` event while the view is open.
- **A bar low in the window, or below it, gives a view of 240px,** of which the results have 182px and scroll.
- **The view doesn't follow a bar that the page moves while the view is open,** by a scroll or by a change of the page's layout, until the window's size changes.
- **In Firefox, with the bar in a transformed ancestor,** the view is whole in the window but is off its bar by the transform. Firefox's `anchor()` leaves the transform out, and the shipped rule reads the same `anchor()`.
- **A view opened while `hidden` and shown later** has the fallback's place, which in Firefox is outside the window when the page is scrolled, until the window's size changes.
- **Not read:** Safari, a window with classic scrollbars, page zoom and pinch zoom.
