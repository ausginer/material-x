# Where material-x's popovers open: the audit

**Planned and read 2026-12-15 by the architect, on `material-x/popover-anchor-audit-1`,** on the coordinator's task for #731, from `origin/main` at `e148763e1`. The question is whether each popover of material-x, and each documented pairing of a popover with an anchor, is placed at the element that it belongs to, in Chromium, Firefox and WebKit. The audit changes no source, test or documentation. Each failure is a finding of its own.

**Corrected 2026-12-15 by the architect,** on #773's [feature proof](../reviews/popover-anchor-audit-1/feature-proof-claude.md), proof-1 to proof-5, relayed by the coordinator. The proof found two failures that the audit didn't read, now #775 and #776, and the architect read their cause ([fallbacks](checks/fallback-limit.txt)) and a candidate repair ([base place](checks/base-size.txt)). The plan no longer gives 24 24 as the window's corner, and it names the places that only the proof read. The owner answered the plan's question.

**Added 2026-12-15 by the architect,** on the [recheck](../reviews/popover-anchor-audit-1/feature-proof-recheck-claude.md) of #773, proof-6 to proof-8, relayed by the coordinator: [what the recheck added](#what-the-recheck-added).

## What is read

The scope is each element of `packages/material-x/src` that uses `popover`, `showPopover()`, `showModal()` or CSS anchor positioning, and each pairing that a component's page, its stories or its JSDoc shows.

| Popover | Where it belongs | Pairings and places read |
| --- | --- | --- |
| `mx-menu` | Below its button, at the button's inline start, else on a side with room | A native `<button>` with `popovertarget` and `commandfor`; `showPopover()` with no button and the page's rules; `mx-assist-chip` with its page's rule and listener, alone, in a set, and twice under `anchor-scope`; in an app bar, a dialog and a tooltip |
| `mx-select`'s menu | Below its field, at the field's inline start, else on a side with room | Filled and outlined, with supporting text, in a dialog |
| `mx-search-view`, docked | Over the top of the bar that the page names, centred on it | The page's two rules, from a click and from the page's shortcut, with the bar in the page and in an app bar |
| `mx-tooltip` | Centred above its anchor, 4px from it, else below | 13 anchors: a native button, the package's buttons, FABs, navigation item, search bar, split button and chip, a `display: contents` span and a text. The page's documented rules on `impl`. Shown by `show()` and by a hover |
| `mx-rich-tooltip` | At its anchor's bottom inline-end corner, else on a side with room | The same 13 anchors, and the page's documented rule. Shown by `show()` and by a click |
| `mx-snackbar`, `mx-dialog` | In the window | Their defaults and the page's documented rules, with the page scrolled, in a transformed ancestor, and a snackbar in a dialog |
| `mx-top-app-bar`'s scroll marker | At the document's scroll start | With the page scrolled |

The anchored popovers are also read in a right-to-left page, at the window's edges, and after the page scrolls with the popover open. The menu, the select and the search view are also read in a part of the page whose direction isn't the page's, both ways, and the plain tooltip in a right-to-left part.

**The audit's probes don't read these places, and the feature proof does** ([readings](../reviews/popover-anchor-audit-1/checks/unread-places.txt)): the rich tooltip at the window's bottom, after a scroll, and in a part whose direction isn't the page's; the plain tooltip near the window's sides, and in a left-to-right part of a right-to-left page; the full-screen `mx-search-view` and `mx-dialog`; tooltips on `mx-link-button`, `mx-link-icon-button`, `mx-switch-icon-button` and the filter, input and suggestion chips. The proof also reads menus and selects taller than their room ([menus](../reviews/popover-anchor-audit-1/checks/tall-menus.txt), [selects](../reviews/popover-anchor-audit-1/checks/select-low.txt)).

## Readings

The [probe](probes/popover-anchor.browser.test.ts.txt) has 109 readings in each engine ([readings](checks/popover-anchor.txt)), and a [second probe](probes/popover-anchor-causes.browser.test.ts.txt) reads the failures' causes and candidate repairs ([readings](checks/popover-anchor-causes.txt)).

**Placed, in the three engines:**

- the menu at a native button, with both attributes, and at the assist chip by its page's rule, with each chip's menu at its own chip under `anchor-scope`;
- the select's menu at its field, and the docked view on its bar, where the window has room;
- both tooltips at each of the 13 anchors, and by each documented rule of the page;
- the snackbar, the dialog and the app bar's scroll marker in each case;
- every anchored popover in a right-to-left page with room, at the window's bottom or top, and at its anchor after the page scrolls, where it fits whole on a side. For the rich tooltip at the window's bottom and after a scroll, this is the feature proof's reading;
- each other place that only the feature proof read, except a tooltip in a part of the other direction in Firefox, which is a known limit below.

**Failures,** each registered as a finding, whose body is its contract:

- [#768](https://github.com/ausginer/material-x/issues/768), tier A. **A menu or a select's menu near the window's inline end is squeezed** into the space beside its anchor, and its labels are cut, where the other side has room. All three engines.
- [#769](https://github.com/ausginer/material-x/issues/769), tier A. **A left-to-right menu or select in a right-to-left page opens toward the wrong side** in Chromium and WebKit. Firefox misplaces a menu in either mixed direction, which no page says of the menu, or of a left-to-right select.
- [#770](https://github.com/ausginer/material-x/issues/770), tier A. **A docked search view opens partly or wholly outside the window** when its bar is at an edge, low in the window, or scrolled away and the page's shortcut opens it.
- [#771](https://github.com/ausginer/material-x/issues/771), tier B. **A page's `position-area` alone doesn't place a menu opened with no button,** and the menu's documentation says that it does. All three engines.
- [#772](https://github.com/ausginer/material-x/issues/772), tier B. **A tooltip isn't at an anchor that the page takes out of the flow,** and the tooltips' documentation says that it is placed at every anchor. All three engines.
- [#775](https://github.com/ausginer/material-x/issues/775), tier A. **A long select low in the window covers its field and runs past the window** in Chromium, which tries only the first five of the select's nine fallbacks. The feature proof found it.
- [#776](https://github.com/ausginer/material-x/issues/776), tier A. **A long menu low in the window opens in the strip below its button,** with the side above free. All three engines. The feature proof found it.

**Known limits that the readings repeat:** in Firefox, a right-to-left select in a left-to-right page, and a tooltip whose direction isn't the page's, are misplaced, as their pages say (Mozilla's bug 2019601).

## Read, and not a finding

- **`mx-button` and `mx-icon-button` with `repo:RD-171`'s rule and listener:** the menu is at the button in the three engines. Their documentation is #428's.
- **`mx-split-button` with a menu.** Its page documents no such pairing, so this isn't a failure of one. With `source` set to the host, the menu isn't anchored and opens away from the split button, as `RD-171` says of a host without a box. With an `anchor-name` on `::part(trailing-impl)`, the menu is at the trailing button in Chromium and WebKit, and isn't anchored in Firefox. `::part(leading-impl)`, the other part that a nested element exports, fails there too. With the name on `::part(impl)`, the split button's own box, the menu is below the split button at its inline start in the three engines. Material aligns the menu with the trailing button when possible, else with a side of the split button (`m3-spec/pages/components/split-button.md`, _Menu placement_).
- **The rich tooltip with some room at the inline end:** with a long text and 120px beside its anchor, it wraps to 120px wide and 248px tall at its documented corner, and doesn't try the other side. Nothing of it is cut.
- **The sortable list's lifted item** is a popover at the item's own place. The lift rows of `tests/list/list-roles.browser.test.ts` compare its box before and during the lift, and the probe doesn't read it.

## What follows

Each finding is a unit of its own, or goes with one that changes the same files. #768, #769, #775 and #776 change the same placement rules in two stylesheets, and Chromium's limit of five fallbacks binds them together, so one unit takes the four, with #365, which the same rules repair. The owner answered [`repo:RD-178`](../decisions/RD-178.md)'s Q1 (a) on 2026-12-15 ([reading](checks/answered-order.txt)). The unit needs a plan first, because the widths of #768 and the heights of `RD-178` share Chromium's five fallbacks. _(The plan is [menu-placement-1](../menu-placement-1/menu-placement-plan.md), 2026-12-15.)_ #771 and #774 go with #428: they document how a page anchors a menu. #770 needs a plan and an amendment of `repo:RD-113` property 6 first. #731 has nothing else to do.

**A question for the owner, answered (a) on 2026-12-15,** relayed by the coordinator: yes, with the menu at the split button's own box. [#774](https://github.com/ausginer/material-x/issues/774) is the finding. The question was: does the split button's page document how it opens a menu? No page says it today. If it does, the menu is anchored either to the split button's own box, which works in the three engines, or to its trailing button, as Material prefers, which fails in Firefox. The architect recommends the split button's own box, with `repo:RD-171`'s rule on `::part(impl)`.

## What the recheck added

**A menu whose list scrolls can leave the focused item cut in Firefox** (proof-6). It isn't a failure of a place. `mx-menu` and `mx-search-view` move focus by `focus()` and leave the scroll to the browser, and Firefox doesn't scroll to an item of which enough is in view. It cuts an item by up to 24px in a menu and 36px in a search view, with any order of the places ([probe](probes/focus-reveal.browser.test.ts.txt), [readings](checks/focus-reveal.txt)). Rulings:

- **The cut is a finding of its own, [#780](https://github.com/ausginer/material-x/issues/780), tier A,** and a unit of its own, before or after the one that implements `RD-178`. Its cause and its files aren't #776's, and the search view has it with no change of a place.
- **#776's row doesn't read the focus.** It reads that the last item is whole once the list is scrolled to its end. That is what the menu's place and height decide, and it holds in the three engines with `RD-178`'s order alone.
- **The limit isn't accepted as Firefox's.** A repair of a few lines holds in the three engines: the list's scroll position, set from the item's box and the list's ([patch](probes/focus-reveal.patch.txt)), as the select and the tabs do it. _(Corrected 2026-12-15 on [proof-11](../reviews/popover-anchor-audit-1/feature-proof-recheck-2-claude.md): the patch holds for a move from one item to another. It leaves the first item of scrolled results cut in Firefox when <kbd>ArrowDown</kbd> comes from the search view's field, and #780 has a witness for that.)_ `scrollIntoView({ block: 'nearest' })` [doesn't repair it](probes/focus-reveal-into-view.patch.txt).

**In WebKit, a shrunk `mx-menu` loses its scroll position,** as the select's menu does in [#365](https://github.com/ausginer/material-x/issues/365), which now has both. With 30 items, the list is back at the top 500ms after <kbd>End</kbd>, 10 times out of 10. With `RD-178`'s order, it keeps its position each time ([probe](probes/focus-hold.browser.test.ts.txt), [readings](checks/focus-hold.txt)).

**#775's row names the field's top edge** (proof-7), because with its bottom edge 140px from the window's bottom, three options fit below and Chromium passes.

## Limits

- Safari isn't read. WebKit is Playwright's.
- Windows other than 1280x720 aren't read, but for 740x360 with long menus and selects, 260px high with a long select, and the rows that `tests/select/select.browser.test.ts` has. Page zoom, and an anchor in a transformed or nested scrolling container, aren't read, but for those rows.
- In both of the audit's probes, the test page has a padding of 24px. A menu at 24 24 in their readings is one that isn't anchored, at its own place in the page, and not at the window's corner.
- The tooltips' hover, click and `show()` are read. Focus and a touch call the same method.
