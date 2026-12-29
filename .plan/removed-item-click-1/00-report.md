# An item that its own `click` listener removes, and the menu's text on `popover="manual"`

The unit repairs #1242 at revision 1 and #1247 at revision 1, on `material-x/removed-item-click-1` from `main` at `0788e76a6`.

## #1242

**The repair** is in `packages/material-x/src/core/utils/useCloseOnItemClick.ts`. The host's listener finds the clicked item in the event's path, and no longer among the items that the slot has when the `click` reaches the host. The browser sets the path when the dispatch starts, so the path has the item whatever a listener has done to it since.

- **The clicked item is the last node before the popover's slot in the path that isn't a slot.** The nodes between it and the popover's slot are the slots that forward it, so an item that reaches the menu through a composing element's slot closes it, and an item inside other slotted content doesn't, as before.
- **The hook takes the slot and the items' class** in place of a function that returns the items.
- **It adds no listener and keeps no state.** The architect's trial has a capture listener that notes whether an item was clicked. A `click` that a listener makes during another one would overwrite that note, and a capture listener above the host runs before it.

**The witnesses** are the rows that name #1242 in `tests/menu/menu.browser.test.ts` and `tests/fab-menu/fab-menu.browser.test.ts` of `packages/material-x`, each by a press and by `Enter`. Two more rows of `menu.browser.test.ts` hold the first point above. The [readings](checks/witnesses.txt), of 14 rows in each engine:

| Source | Fails |
| --- | --- |
| The unit's | None |
| `0788e76a6` | Each row on a removed item without a cancellation. The rows on an item that is replaced in a microtask fail as the finding's table says |
| M1: the `click` of a removed item always closes | The four rows on a canceled `click` |
| M2: a forwarding slot isn't passed over | The row on an item that a slot forwards |
| M3: any item in the path before the slot closes | The row on an item inside other content |

**The documentation of the two elements doesn't change.** It says that an item's `click` closes them unless a listener cancels or stops it, which is now true for a removed item too.

## #1247

`menu.mdx`, _Opening and placement_, and the class description in the JSDoc of `mx-menu` limit the close by a dialog and by fullscreen to a menu without `popover="manual"`, and say that a menu with it stays open. The text has no row, as the finding says. The implementer didn't run the finding's probe.

## Runs

| Engine | Files | Passed | Skipped | Failed |
| --- | --- | --- | --- | --- |
| Chromium | `tests/menu`, `tests/fab-menu`, `tests/select`, `tests/parent-child.node.test.ts`, `tests/axe.browser.test.ts` | 1205 | 5 | 0 |
| Firefox | The two files with the new rows | 317 | 2 | 0 |
| WebKit | The two files with the new rows | 317 | 2 | 0 |

The visual rows run only in CI. Safari itself and a screen reader weren't read.
