When a page moves a select to another place, or takes it out of the page, while its menu is open, the menu closes and the select still says that it is open. A screen reader then announces a closed select as expanded, and the look that a page gives an open select stays. When this is done, the select says that it is closed whenever a move or a removal has closed its menu. Size: small.

## What happens

Read at `235c847b7`, for an `mx-select` whose menu is open. The page removes the select or an element around it, or appends either to another parent.

- **The menu closes, and the select keeps `aria-expanded="true"`, `:state(open)` and its active option.** They stay until the menu has opened and closed again.
- **In Firefox and WebKit** this is so with the select focused or not.
- **In Chromium** it is so when the select doesn't have the focus, such as on a page that prevents the default of `mousedown`. A focused select gets a `focusout` first, which closes the menu properly.
- **`moveBefore()`** closes the menu in Firefox, with the same result. In Chromium it leaves the menu open, and the select rightly says so. WebKit 27.2 has no `moveBefore()`.

**The cause:** the select sets the three from its menu's `beforetoggle`, and the browser fires none for a popover that leaves the document while open.

## Why it is a problem

A framework that reorders a list, or a page that moves a panel, can do this to a select that a person has just opened. The page sees no error. The component documents `:state(open)` as _"The menu is open"_. #1014 will keep a tooltip around the select closed while the select has that state, so the tooltip would then stay away from a closed select too.

## Required property

1. **When the page's call that removes or moves the select, or an element around it, has returned, the select says of its menu what the menu is,** and it does while it is out of the document too. A closed menu is `aria-expanded="false"`, no custom state `open`, no active descendant and no active option. An open menu is `aria-expanded="true"`, the state `open` and the active option as the active descendant. Its witnesses are rows for a select with its menu open:
   - **Removed without the focus:** a press opens the menu, on a page that prevents the default of `mousedown`. The page removes the select, and in a second case its parent. The select says that its menu is closed. It fails at `235c847b7`.
   - **Moved without the focus:** opened in the same way, the select is appended to another parent. It says that its menu is closed, which fails at `235c847b7`. `ArrowDown` on the focused select then opens the menu, and the select says that it is open.
   - **Moved with the focus:** a key opens the menu, and the select is appended to another parent. It says that its menu is closed. It fails at `235c847b7` in Firefox and WebKit alone, for the reason above.
   - **`moveBefore()`:** a key opens the menu, and `moveBefore()` moves the select. What the select says agrees with whether its menu matches `:popover-open`. In Firefox it fails at `235c847b7`. In Chromium it holds there, and fails when the select says _closed_ at every disconnection. The row is skipped where the browser has no `moveBefore()`.

The browsers differ in each of these steps, so the repair has a feature proof.

## Evidence

- At `d80bf83bd`: `reviewer-2` of the [feature proof](https://github.com/ausginer/material-x/blob/main/.plan/reviews/owner-review-2026-12-21/feature-proof-unit-6-claude.md) of #996, with section 3 of its [readings](https://github.com/ausginer/material-x/blob/main/.plan/reviews/owner-review-2026-12-21/checks/unit-6-readings.txt). `main`'s source at `be900149d` gives the same states for a focused select, so the fault is older than #996.
- At `235c847b7`: `beforetoggle` in [`useListbox.ts`](https://github.com/ausginer/material-x/blob/main/packages/material-x/src/select/hooks/useListbox.ts), the one place that sets the states.
- At `235c847b7`, on `repo/select-moved-1`: the architect's [probe](https://github.com/ausginer/material-x/blob/repo/select-moved-1/.plan/select-moved-1/probes/moved-while-open.browser.test.ts.txt) and [readings](https://github.com/ausginer/material-x/blob/repo/select-moved-1/.plan/select-moved-1/checks/moved-while-open.txt), in Playwright's Chromium 158, Firefox 159 and WebKit 27.2, on 2026-12-23.
- In the same readings: a [form](https://github.com/ausginer/material-x/blob/repo/select-moved-1/.plan/select-moved-1/probes/moved-while-open.patch.txt) that meets the property in the three engines. The rows of the select and the menu pass with it in Chromium. The form isn't a required text.
- In the same readings: `mx-tooltip`, `mx-rich-tooltip`, `mx-snackbar`, `mx-dialog` and `mx-search-view` don't have this fault.

## Not read

- Safari itself, and a screen reader.
- A framework's own reordering.

Revision 0

— ARCHITECT
