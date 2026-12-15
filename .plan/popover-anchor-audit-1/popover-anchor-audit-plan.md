# Where material-x's popovers open: the audit

**Planned and read 2026-12-15 by the architect, on `material-x/popover-anchor-audit-1`,** on the coordinator's task for #731, from `origin/main` at `e148763e1`. The question is whether each popover of material-x, and each documented pairing of a popover with an anchor, is placed at the element that it belongs to, in Chromium, Firefox and WebKit. The audit changes no source, test or documentation. Each failure is a finding of its own.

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

## Readings

The [probe](probes/popover-anchor.browser.test.ts.txt) has 109 readings in each engine ([readings](checks/popover-anchor.txt)), and a [second probe](probes/popover-anchor-causes.browser.test.ts.txt) reads the failures' causes and candidate repairs ([readings](checks/popover-anchor-causes.txt)).

**Placed, in the three engines:**

- the menu at a native button, with both attributes, and at the assist chip by its page's rule, with each chip's menu at its own chip under `anchor-scope`;
- the select's menu at its field, and the docked view on its bar, where the window has room;
- both tooltips at each of the 13 anchors, and by each documented rule of the page;
- the snackbar, the dialog and the app bar's scroll marker in each case;
- every anchored popover in a right-to-left page with room, above or below at the window's bottom or top, and at its anchor after the page scrolls.

**Failures,** each registered as a finding, whose body is its contract:

- [#768](https://github.com/ausginer/material-x/issues/768), tier A. **A menu or a select's menu near the window's inline end is squeezed** into the space beside its anchor, and its labels are cut, where the other side has room. All three engines.
- [#769](https://github.com/ausginer/material-x/issues/769), tier A. **A left-to-right menu or select in a right-to-left page opens toward the wrong side** in Chromium and WebKit. Firefox misplaces a menu in either mixed direction, which no page says of the menu, or of a left-to-right select.
- [#770](https://github.com/ausginer/material-x/issues/770), tier A. **A docked search view opens partly or wholly outside the window** when its bar is at an edge, low in the window, or scrolled away and the page's shortcut opens it.
- [#771](https://github.com/ausginer/material-x/issues/771), tier B. **A page's `position-area` alone doesn't place a menu opened with no button,** and the menu's documentation says that it does. All three engines.
- [#772](https://github.com/ausginer/material-x/issues/772), tier B. **A tooltip isn't at an anchor that the page takes out of the flow,** and the tooltips' documentation says that it is placed at every anchor. All three engines.

**Known limits that the readings repeat:** in Firefox, a right-to-left select in a left-to-right page, and a tooltip whose direction isn't the page's, are misplaced, as their pages say (Mozilla's bug 2019601).

## Read, and not a finding

- **`mx-button` and `mx-icon-button` with `repo:RD-171`'s rule and listener:** the menu is at the button in the three engines. Their documentation is #428's.
- **`mx-split-button` with a menu.** Its page documents no such pairing, so this isn't a failure of one. `source` set to the host puts the menu at the window's corner, as `RD-171` says of a host without a box. With an `anchor-name` on `::part(trailing-impl)`, the menu is at the trailing button in Chromium and WebKit, and at 24 24 in Firefox. `::part(leading-impl)`, the other part that a nested element exports, fails there too. With the name on `::part(impl)`, the split button's own box, the menu is below the split button at its inline start in the three engines. Material aligns the menu with the trailing button when possible, else with a side of the split button (`m3-spec/pages/components/split-button.md`, _Menu placement_).
- **The rich tooltip with some room at the inline end:** with a long text and 120px beside its anchor, it wraps to 120px wide and 248px tall at its documented corner, and doesn't try the other side. Nothing of it is cut.
- **The sortable list's lifted item** is a popover at the item's own place. The lift rows of `tests/list/list-roles.browser.test.ts` compare its box before and during the lift, and the probe doesn't read it.

## What follows

Each finding is a unit of its own, or goes with one that changes the same files: #768 and #769 change the same two stylesheets, and #771 changes the section of the menu's page and the JSDoc that #428 changes. #770 needs a plan and an amendment of `repo:RD-113` property 6 first. #731 has nothing else to do.

**A question for the owner:** does the split button's page document how it opens a menu? No page says it today. If it does, the menu is anchored either to the split button's own box, which works in the three engines, or to its trailing button, as Material prefers, which fails in Firefox. The architect recommends the split button's own box, with `repo:RD-171`'s rule on `::part(impl)`.

## Limits

- Safari isn't read. WebKit is Playwright's.
- Windows other than 1280x720, page zoom, and an anchor in a transformed or nested scrolling container aren't read, but for the rows that `tests/select/select.browser.test.ts` has.
- The tooltips' hover, click and `show()` are read. Focus and a touch call the same method.
