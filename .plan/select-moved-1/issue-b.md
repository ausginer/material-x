The documentation shows a page how to keep a split button's look in step with its menu, by an event of the menu, and says that this works whatever closes the menu. When the page moves or removes the menu while it is open, the menu closes and sends no event, so the split button stays expanded. When this is done, the documentation says so, and says what the page does then. Size: small.

## What happens

Read at `235c847b7`.

- **`split-button.mdx`** sets the split button's `open` from the menu's `toggle`, _"so that the trailing button is expanded while the menu is open, and collapsed once it closes, whatever closes it"_.
- **A page that follows it** and moves the element around the split button and its open menu to another parent has a closed menu, and a trailing button with `aria-expanded="true"`, in Chromium, Firefox and WebKit. The menu fired neither `beforetoggle` nor `toggle` when it closed. It stays so until the menu has opened and closed again.
- **`moveBefore()`** leaves the menu open in Chromium and Firefox, and the split button rightly expanded. WebKit 27.2 has no `moveBefore()`.
- **`menu.mdx` and `menu.ts`** say that the two events report when the menu opens and closes, with no exception. The pages of the tooltips and the snackbar state theirs.

**The cause:** the browser fires neither event for a popover that leaves the document while open.

## Why it is a problem

A page author who follows the documentation gets a button that a screen reader announces as expanded over a closed menu, and is told that it can't happen. #1014 will keep a tooltip around a split button closed while `open` is set, so the tooltip would stay away too.

## Required property

Nothing is added to `mx-menu` or `mx-split-button`. The menu is the browser's popover and its events are the browser's, and `open` is the page's. The tooltips and the snackbar state the same limit and add nothing for it.

1. **`packages/material-x/src/button/split-button.mdx`, in _Opening a menu_,** where it says what `toggle` sets, says that a menu that is removed from the document while it is open, alone or with an element around it, closes and fires no `toggle`, that a move other than by `moveBefore()` is such a removal, and that the page then sets the split button's `open` to `false` itself. It no longer says _"whatever closes it"_ without that exception. Witness: the page is read.
2. **The menu's documentation says that a menu that is removed from the document while it is open closes and fires neither event, and that a move other than by `moveBefore()` is such a removal.** The places are _Opening and placement_ in `packages/material-x/src/menu/menu.mdx`, and the class's _Opening_ in `menu.ts` in the same directory. The `@event` lines of `beforetoggle` and `toggle` in `menu.ts` name the exception. Witness: the two files are read.

## Evidence

- At `235c847b7`: [`split-button.mdx`](https://github.com/ausginer/material-x/blob/main/packages/material-x/src/button/split-button.mdx), [`menu.mdx`](https://github.com/ausginer/material-x/blob/main/packages/material-x/src/menu/menu.mdx) and [`menu.ts`](https://github.com/ausginer/material-x/blob/main/packages/material-x/src/menu/menu.ts).
- At `235c847b7`, on `repo/select-moved-1`: section 3 of the architect's [readings](https://github.com/ausginer/material-x/blob/repo/select-moved-1/.plan/select-moved-1/checks/moved-while-open.txt), with their [probe](https://github.com/ausginer/material-x/blob/repo/select-moved-1/.plan/select-moved-1/probes/moved-while-open.browser.test.ts.txt), in Playwright's Chromium 158, Firefox 159 and WebKit 27.2, on 2026-12-23.
- #1017 is the same event of the browser in the select, which has its menu inside itself and is repaired in its code.

## Not read

- Safari itself, and a screen reader.

Revision 0

— ARCHITECT
