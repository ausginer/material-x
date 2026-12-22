# The docked search view stays in the window

**Status: decided as the third to sixth amendments of [`repo:RD-113`](../decisions/RD-113.md), property 6, with no question open. Ready for an implementer.** Written by the architect on 2026-12-15, on `material-x/search-view-window-1` from `origin/main` at `d6ff2dd99`, on the coordinator's task for [#770](https://github.com/ausginer/material-x/issues/770). **Changed the same day by the architect,** on the stop that the [report](search-view-window-report.md) returned at `28dbbc0e1`: an element of the view's own is measured, and not the dialog. What the plan said is at the end. **Changed again the same day by the architect,** on #779's [feature proof](../reviews/search-view-window-1/feature-proof-claude.md): `RD-113`'s fourth amendment, and [_The feature proof's findings_](#the-feature-proofs-findings). **Changed a third time the same day by the architect,** on the report's stop at `cd9ab22aa`: the fixture of the two docked visual rows, in item 2 of those findings. **Changed a fourth time on 2026-12-16 by the architect,** on #779's [recheck](../reviews/search-view-window-1/recheck-claude.md): `RD-113`'s fifth amendment, and [_The recheck's findings_](#the-rechecks-findings). **Changed a fifth time the same day by the architect,** on #779's [second recheck](../reviews/search-view-window-1/recheck-2-claude.md): `RD-113`'s sixth amendment, and [_The second recheck's findings_](#the-second-rechecks-findings), which is the work that is left. The issue's body is the contract and has the witnesses, the decision has the properties, and this plan has the readings, the design and the work. Between `e148763e1`, which the issue was read at, and `d6ff2dd99`, nothing changed in `src/search` or `tests/search`.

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

**Chromium's old place after a scroll** ([probe](probes/kept-element.browser.test.ts.txt), [readings](checks/kept-element.txt)). An element that is anchored keeps the scroll offset that its anchor had when the element began to have a box, and takes it anew only when it begins to have one again ([CSS Anchor Positioning, section 3.3](https://www.w3.org/TR/css-anchor-position-1/#scroll)). The dialog has its box for as long as the view is open, so Chromium reads the old place from it. An element that has a box only during the read gives the bar's place in each of the 85 cases in Chromium, which include a view opened again and two reads in one task. It needs no popover, and it can be the same element each time.

**The place after the page's own handling of a change, and a CSS `zoom`** ([probe](probes/place-settles.browser.test.ts.txt), [patch](probes/place-settles.patch.txt), [readings](checks/place-settles.txt)). With the design below, the header is on its bar in the three engines after each way of moving the bar but a timer of 100ms, and in each engine's 1680 cases of a zoom on the page, the body, the view, the bar, or the page and the view. The 219 rows of the view's three files pass with it, but for the skipped ones. What the readings say of the choices:

- **`currentCSSZoom` doesn't hold in the WebKit that runs the rows.** Playwright's WebKit 27.2 on Linux has the property on no element ([readings](checks/page-styles.txt), _C_), so the zoom reads as 1 there and the faults of proof-2 stay. That is a reading of this build and not of Safari, which has the property since 26.4 ([MDN's compatibility data](https://github.com/mdn/browser-compat-data/blob/main/api/Element.json)). `ripple.ts` reads it. The measured width gives the zoom with the property and without it.
- **A read in the next frame alone** leaves Chromium's view 200px off a bar that a `ResizeObserver` moves.
- **`dvh` is multiplied by the zoom,** so `200dvh` gives a view of 600px in a 720px window at a zoom of 1.25. A percentage isn't.
- **With the later reads, a kept box gives the right place in the end.** It is wrong only in the task of the read, in Chromium at an opening and in Chromium and Firefox at a docking. So the row of proof-4 has to read in that task.

**The page's styles on the dialog** ([probe](probes/page-styles.browser.test.ts.txt), [patch](probes/page-styles.patch.txt), [readings](checks/page-styles.txt)). A transform, a filter, `perspective`, `will-change: transform` or containment makes the dialog the containing block of a fixed element inside it, and a transform also moves and scales what is read there. With the measured element in the top layer, the header is on its bar in the three engines:

- with each of 17 styles, in both directions, after an opening, a `resize`, a docking, a second opening and a `resize` during the animation, and with the bar scrolled out above;
- with each of them under a CSS `zoom` of 0.67 and 1.25 on the page or the view, where the height is right too;
- in the task of an opening or a docking after a scroll, with each of the styles that don't animate.

A transform that the page keeps moves the drawn view by that transform alone. The read fires no event that the page sees, moves neither the focus nor the selection, closes no popover of the page's, and leaves Escape and the click on the scrim as they were. The rows of `tests/search` without the visual ones, and the recheck's grid of 1740 cases of a `zoom`, pass with it.

**A read while another popover opens or closes** ([probe](probes/refused-read.browser.test.ts.txt), [runner](probes/run-refused-read.sh.txt), [readings](checks/refused-read.txt)). The page opens the view, opens it again after a scroll, or docks it, in a `beforetoggle` listener of a popover that opens or closes, at the focus that <kbd>Escape</kbd> returns, and at the focus of an `autofocus` element. Each with six styles of the page on the part `impl`, in the three engines, which agree unless the table says otherwise:

| Candidate | Throws | As `showModal()` returns | As drawn | In a page's dialog that opens later |
| --- | --- | --- | --- | --- |
| `234d0e9b5` | Yes | At its last place, or in Firefox outside the window | The same, until the window's size changes | On its bar |
| [A refused read is made in the dialog](probes/refused-read.patch.txt), decided | No | On its bar, but off it with a page's effect on the dialog | On its bar, but for one frame with such an effect when the page acts in a frame callback | On its bar |
| [A refused read is left to the next frames](probes/refused-read-later.patch.txt) | No | At its last place, or in Firefox outside the window | On its bar, but for one frame when the page acts in a frame callback | On its bar |
| [The popover is kept shown](probes/refused-read-kept.patch.txt) | No | On its bar, but for a view with such an effect that the page adds in the same moment | On its bar | **Off its bar by hundreds of pixels,** until the view closes |

With the decided one, the probe of the fifth amendment and the second recheck's have no place off in the three engines, and the rows of the window file, the view's two files, `core/hidden` and `private-properties` pass. [Each witness](probes/refused-read-witnesses.browser.test.ts.txt) that #770 r6 adds gives the same result in the three engines for each candidate.

## Design

What the decision leaves to the implementation, and why this shape:

1. **The place is read from an element of the view's own,** after `showModal()`, in the same task. The template keeps the element in the dialog (`repo:RD-129` property 3). It is a `popover="manual"` that the view shows for the read and hides after it, so it is in the top layer, where no style of the dialog places it or transforms it. The sheet takes away the browser's own insets, margin, padding and border of a popover. It is fixed and 100px wide, takes the anchor that the page names on the dialog, with `position-anchor: inherit`, and lies at the anchor's top and centre. **It has a box only during a read,** which is what makes the read fresh in Chromium, so nothing paints it and it takes no part in the dialog's layout. A closed dialog gives it no box, so the place can't be read before the view opens. The dialog itself isn't measured.

   **A browser refuses to show it while another popover opens or closes.** The read then goes on with the element where it is in the dialog, so for a read the element has a box whether it is shown or not. Being refused ends nothing: the reads of the next two frames always follow, and no other popover is opening or closing in a frame's callbacks unless the page starts one there. The refusal is the only error that the view passes over. A removed view still isn't read (3), and doesn't rely on that. The popover is shown anew for each read and never kept shown, because an element takes an anchor only from a surface below its own in the top layer.

2. **The stylesheet places the dialog by the two lengths read,** the anchor's top and its centre, each inset bounded by the window. **The read is in the window's pixels and the lengths are in the dialog's,** so each is divided by the dialog's zoom, which is the measured element's width over the width that the sheet gives it. That works in each engine, and 100px makes an engine's rounding of the width too small to matter. With plain lengths no engine moves the box with the page's scroll, and the bounds follow the window's size without a script.
3. **Before a read, the bounded `anchor()` is the fallback.** It places the view where the view can't be read, such as one that the page opens while it is `hidden`. A view without a box isn't read, and keeps the place that it had. One that the page has removed isn't read either, because `showPopover()` throws on an element outside the document. `checkVisibility()` of the dialog is false in both cases, and in a closed view.
4. **The dialog's own insets are always bounded,** also while it takes focus. Chromium and WebKit scroll the page to a field that is outside the window when `showModal()` focuses it.
5. **The place is read again** when the window's size changes and when `layout` becomes `docked`, while the view is open. **After each of these and after the opening, it is read in the next frame and in the one after,** which is when the page's own handling has moved the bar. The opening and the docking also read it at once. A resize needs no read in its event, because nothing is painted before the next frame's callbacks. A page that follows the documented `matchMedia` snippet docks an open view after the window's `resize` event, so the resize alone doesn't cover it. No listener on the window is left by a view that is removed. `showModal()` on an open view isn't an opening, and doesn't read the place.
6. **The height** is the lesser of two thirds of the window and the room below the view's top, under the existing `min-block-size`. **The division is outside `min()`,** as `calc(min(200%, (100% - <the top>) * 3) / 3)`, because two thirds of the window inside it can be rounded down. In a 720px window that gives 479.98px in place of 480px, which fails the existing row. Which engine does it depends on the unit: Chromium with the percentage that the sheet has ([readings](../reviews/search-view-window-1/checks/recheck-probes.txt), at the end), and Firefox with `dvh` ([readings](checks/two-thirds.txt)). The percentage is of the window, and a CSS `zoom` doesn't multiply it. **Changed by the architect on 2026-12-21 (#903):** the division is inside `min()`, as `min(200% / 3, 100% - <the top>)`. Safari 27.2 multiplies the numbers of the form above by the zoom, and the view is then too tall. The height can be one layout unit less than two thirds of the window, and the existing row accepts that.
7. **New private properties** that the sheet reads are unset in its `@layer`, as its comment there says.

## Work

For the implementer, on this branch:

1. The placement, in `src/search/styles/view/main.styles.css` and `src/search/search-view.ts`.
2. The rows that the issue's witnesses name, in `tests/search/`. A row that scrolls the page or changes the window restores both. The row for a view that the page removes watches the element that is measured: one that watches the dialog's `getBoundingClientRect` passes whatever the view does.
3. The documentation: the sentence that the issue names in `src/search/search.mdx`, and the view's JSDoc paragraph on the docked view, which says the same in its own words.
4. The report, with the size rows `search/search-view` and `complete`.
5. The status sentence of `RD-113`'s third amendment, once the pull request has its number.

No visual row is expected to change, because the fixtures' docked views have room over their anchors. If one does, the implementer stops and returns it.

**The unit needs a feature proof.** Its mechanism is the top layer, anchor positioning and scrolling, which the engines implement differently.

**Stopping boundary.** If an engine can't hold a property of the decision, the implementer returns with the probe.

## The feature proof's findings

For the implementer, on this branch, from the [proof](../reviews/search-view-window-1/feature-proof-claude.md) at `f8ff7ca4f`. #770 r4 has the witnesses.

1. **Merge `origin/main` first.** Its conflict in `src/search/search-view.ts` is #755's. `repo:RD-176` property 2 applies to the view's `keydown` and `close` listeners, which are added once at construction as `main` has them. The window's `resize` listener isn't on the host or in its tree, so it still follows the connection.
2. **proof-1: the two docked visual rows.** The fixture is what changes, and no baseline does. Ruled again on the [stop](search-view-window-report.md#the-stop-on-the-docked-visual-row) at `cd9ab22aa`, with both rows on one fixture:
   - **Each row draws the docked view open over a page that is already scrolled,** by the 24px that put the frame's top at the window's top. The body keeps its padding, so the rule on `.mx-test-body` goes. The frame stays 1152x800.
   - **The page is scrolled, and the top app bar is in its state `scrolled` with its colour settled, before the view opens.** A docked view stays where it opened, so a scroll after the opening takes the bar from under it. The row waits for the state and not for a number of frames, because an observer sets it.
   - **The screenshot has nothing to scroll.** The report's candidate scrolls the page to its end, at 48px, and the screenshot then scrolls it back to 24px.
   - **The images are the committed `search-view-docked.png` and `search-view-docked-forced-colors.png`,** unchanged. The pull request takes no `record-baselines` label. If `verify` fails on either row, the implementer stops and returns it.
   - The comment on the fixture says why the page is scrolled first, in place of the one on the padding.

   **Why this fixture:** `main`'s source with `main`'s fixture draws both committed images, and so does this unit's source with this fixture, with no pixel different ([readings](checks/docked-visual-scroll.txt), [probe](probes/docked-visual-scroll.browser.test.ts.txt)). So the approved images stay the evidence that the unit doesn't change how a docked view on its bar looks. A view 1px off its bar fails both. New images of a page at rest would also be true, but they would give that evidence up for a change of the fixture alone. A page that is scrolled when the view opens is also an ordinary one for this unit.

   **The forced colors row can't keep the fixture without the padding.** `verify` fails it too, by 1682 pixels. The state of the app bar has no colour there, but Chromium draws the results' text with subpixel antialiasing over a page at rest, and in greyscale over a scrolled one. The report couldn't see it, because this machine draws all text in greyscale.

3. **proof-2: a CSS `zoom`.** It is a property: `RD-113` property 6, its bullet on `zoom`, with _Design_ 2 and 6 here.
4. **proof-3: a bar that the page moves in the same change.** It is a property: `RD-113` property 6, its bullet on when the view takes its place, with _Design_ 5 here. The documentation doesn't change.
5. **proof-4: the fresh read.** The row that docks the view in the task that scrolled the page reads the header in that task, before any frame. After a frame it would pass in every engine with a kept box. It still passes in WebKit with one, and a comment on the row says why: there, the change of `layout` invalidates the element's styles, and WebKit then takes the anchor's new place for a box that it has kept. The `resize` event that the proof names no longer tells the two apart, because the view doesn't read in that event.
6. **The report,** with the mutations of 3 to 5 and the two size rows, and the status sentence of `RD-113`'s fourth amendment.

A recheck by the reviewer follows, as the proof's _Next_ says. It covers the merge too.

## The recheck's findings

For the implementer, on this branch, from the [recheck](../reviews/search-view-window-1/recheck-claude.md) at `c12cc75a8`. #770 r5 has the witnesses.

1. **proof-5: the page's styles on the dialog.** It is a property: `RD-113` property 6, its bullet on the page's effects on the part `impl`, with _Design_ 1 and 3 here. The [patch](probes/page-styles.patch.txt) is what the readings were made with, and not a finished change. The comments in `search-view.ts` and in the sheet say why the element is a popover.
2. **proof-6: the read at once at an opening.** The source is right, and a row for it is what is missing. #770's witness _At once_ has it now.
3. **proof-7: the comment on `max-block-size`.** It gives the reason of _Design_ 6 and names no engine that the expression below it doesn't show.
4. **The comment on `currentCSSZoom` in `search-view.ts`** says that WebKit's doesn't give the zoom for a dialog. The property is missing in Playwright's WebKit, on every element, and Safari has it. The comment says that, or only why the width gives the zoom.
5. **The report,** with the mutations of 1 and 2 and the two size rows, and the status sentence of `RD-113`'s fifth amendment.

The documentation doesn't change. A recheck by the reviewer follows, of what changed.

## The second recheck's findings

For the implementer, on this branch, from the [second recheck](../reviews/search-view-window-1/recheck-2-claude.md) at `234d0e9b5`. #770 r6 has the witnesses.

1. **proof-8: a popover that opens or closes.** It is a property: `RD-113` property 6, its bullet on such a moment, with _Design_ 1 here. The [patch](probes/refused-read.patch.txt) is what the readings were made with, and not a finished change. The comment in `search-view.ts` says when the browser refuses and why the read goes on.
2. **The gap: an `auto` popover passed every row.** It is a property now: `RD-113` property 6, its bullet on what the page sees. The source is right, and the row is what is missing.
3. **A row for the bar and the view in a dialog of the page that opens later.** The source is right. The row keeps the popover from being left shown, which holds every other row.
4. **The report,** with each new row against the source at `234d0e9b5`, against a refused read that is left to the next frames, against the popover kept shown, and against an `auto` popover, and with the two size rows.
5. **The status sentence** of `RD-113`'s sixth amendment, and the pull request's description, which names the fifth amendment as the last.

The documentation doesn't change. A recheck by the reviewer follows, of what changed.

**Stopping boundary.** If a row can't hold in an engine, the implementer returns with the probe and tries no other design.

## Costs and limits

- **Size:** `search/search-view` is 233 bytes larger after Brotli than before the unit, 4234 to 4467, and `complete` 140 bytes, 54717 to 54857. The read from the view's own element is 2 bytes of the first ([readings](checks/kept-element.txt)). The first scratch patch read 130 ([reading](checks/size.txt)), and why the implementation is larger wasn't read. The unit has no ceiling. The popover of the fourth change adds 13 bytes to `search/search-view` and 55 to `complete`, at 4418 and 54936 before it ([readings](checks/page-styles.txt)).
- **The size of the fifth change** is 12 bytes of `search/search-view`, 4432 to 4444 ([readings](checks/refused-read.txt)).
- **An effect of the page on the part `impl`, and an opening or a docking while a popover of the page opens or closes:** the view is off its bar as `showModal()` returns, and on it in the next frame. It is drawn off its bar, for one frame, only when the page does this in a frame callback.
- **One more element in the view's shadow tree,** with no box but during a read, when it is in the top layer.
- **Opening** computes the page's layout up to three times more, and a docking too. Each `resize` event while the view is open does so twice. The size of this wasn't read.
- **A bar low in the window, or below it, gives a view of 240px,** of which the results have 182px and scroll.
- **The view doesn't follow a bar that the page moves later than two frames after the view took its place,** by a scroll or by a change of the page's layout, until the window's size changes. A CSS `zoom` that the page changes under the open view is the same.
- **In Firefox, with the bar in a transformed ancestor,** the view is whole in the window but is off its bar by the transform. Firefox's `anchor()` leaves the transform out, and the shipped rule reads the same `anchor()`.
- **A view opened while `hidden` and shown later** has the fallback's place, which in Firefox is outside the window when the page is scrolled, until the window's size changes.
- **In WebKit, with the bar in a pane,** once both the pane and the page have scrolled under the open view, placing the view again can move the page by the pane's scroll: in 2 of 10 runs with a real change of the window's size. The view is whole in the window and off its bar until the next read. WebKit's scroll anchoring does it, and `overflow-anchor: none` on the page's scrollers stops it ([readings](checks/page-scroll.txt)). The view doesn't work around it. Opening, docking and closing a view don't move the page.
- **Not read:** Safari, a window with classic scrollbars, the browser's page zoom and pinch zoom. A page that takes its scrollbar away as it opens the view was read off its bar at `f8ff7ca4f` in WebKit, and not with the design.

## What the change of 2026-12-15 replaced

- _Design_ 1: _"**The place is read after `showModal()`, in the same task.** The dialog is measured once with the page's anchor rules unbounded: `anchor(top)`, and the physical `left` that centres it, as the stylesheet has them today. Its box is then in the window's coordinates in each engine. Nothing is painted between. A closed dialog has no box, so it can't be read before it opens."_
- _Design_ 2 named no lengths, 4 opened with _"The unbounded style never applies while the dialog takes focus."_, and 5 said nothing of `showModal()` on an open view.
- _Work_ 2 said nothing of the row for a removed view.
- _Costs and limits_ had the first scratch patch's 130 and 148 bytes as the size, and neither the added element nor WebKit's pane.

**The second change of 2026-12-15 replaced:**

- _Design_ 1 gave the element no width, 2 said nothing of a zoom, and 5 read the place once at each time. 6 had `200dvh`.
- _Costs and limits_ said that opening and each `resize` event compute the layout once more, and that the view doesn't follow a bar that the page moves while the view is open.

**The third change of 2026-12-15 replaced** item 2 of _The feature proof's findings_:

> **proof-1: the two docked visual rows.** The fixture is what changes, and no baseline does. In the docked rows the page is no taller than the window, so that a screenshot has nothing to scroll. The frame keeps its size of 1152x800. Without the body's padding above and below it, the header is over its bar in the frame, at the same place as in the committed images (_V_ in the [readings](checks/place-settles.txt)). `verify` passes against the committed images, and the pull request takes no `record-baselines` label. If an image still differs, the implementer stops and returns it.

**The change of 2026-12-16 replaced:**

- _Status_ said _"decided as the third and fourth amendments"_, and that _The feature proof's findings_ is the work that is left.
- _Readings_, on `currentCSSZoom`: _"**`currentCSSZoom` can't be used in WebKit 27.2.** There the dialog has none, or 1, under any zoom, and the faults of proof-2 stay. `ripple.ts` reads it."_
- _Design_ 1 didn't make the element a popover, and 3 said nothing of a removed view.
- _Design_ 6: _"**Firefox rounds `min(100dvh * 2 / 3, …)` down to 479.98px in a 720px window,** which fails the existing row. With the division outside `min()` it gives 480px: `calc(min(200%, (100% - <the top>) * 3) / 3)` ([readings](checks/two-thirds.txt), which have `200dvh`)."_
- _Costs and limits_ had no size of the popover and said of the added element only that it has no box but during a read.

**The second change of 2026-12-16 replaced:**

- _Status_ said _"decided as the third, fourth and fifth amendments"_, and that _The recheck's findings_ is the work that is left.
- _Design_ 1 ended with _"The dialog itself isn't measured."_, and nothing said that a browser can refuse to show the popover.
