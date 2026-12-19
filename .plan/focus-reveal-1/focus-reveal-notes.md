# Focus reveal in the menu and the search view (#780)

The implementer's notes for #780 r1. The body names no decision. Base: `origin/main` at `4cc1edc5f`.

## What changed

- `packages/material-x/src/core/utils/revealItem.ts`: `revealItem(list, item)` scrolls the list by the least whole number of pixels that brings the item's box within the list's view, by the list's `scrollTop` alone (property 3). It reads a scale of the list from its rendered size, as `@ydinjs/core`'s `ActiveDescendant` does, so a key pressed during the menu's opening scale reveals the item where the end of the entry shows it. The distance is rounded up because an engine can round the scroll position down.
- `mx-menu`: the `keydown` listener calls it on its own slot after `focus()`, for ArrowDown, ArrowUp, Home, End and a typed character (property 1).
- `mx-search-view`: `useRovingTabindex`'s `onKeyFocus` calls it on the results, and so does the field's `keydown` listener after it focuses the first item (property 2). The recorded patch did only the first, which left that item cut.

## Witnesses

- `packages/material-x/tests/menu/menu.browser.test.ts`, _should keep the whole item that End and Home focus within the list, with 1px to 24px to scroll (#780)_: 1280x720, 15 items, the button's bottom at 68px.
- `packages/material-x/tests/search/search-view.browser.test.ts`, _mx-search-view results that scroll (#780)_: a docked view of 30 one-line `mx-list-button-item`s in a 1280x760 window. One row walks ArrowDown to the last item and ArrowUp back, the other presses ArrowDown in the field with the results scrolled by 30px. Both read to within 1px.

[`checks/witnesses.txt`](checks/witnesses.txt) has the readings in Firefox. All three rows fail at `e148763e1`, run in a worktree at that commit with [`probes/at-e148763e1.patch.txt`](probes/at-e148763e1.patch.txt). That patch adds the rows, and the menu's row brings a copy of the helpers that the file didn't have then. All three pass at the branch's head. They also fail in Firefox on this base with the two components' source changes taken out. In Chromium they pass with the repair and without it, as the issue reads. The `tests/menu`, `tests/search` and `tests/select` files pass in Chromium: 444 rows, 5 skipped.

## Size

`just size`, brotlied, base and head: `menu/menu` 4.6 kB to 4.76 kB; `search/search-view` 4.44 kB to 4.56 kB; `select/select` 9.48 kB to 9.53 kB (it imports the menu); `complete` 55.22 kB to 55.37 kB. No limit is exceeded.

## Cases the contract doesn't name

- **A composing element whose slot scrolls in place of the menu's.** The menu scrolls its own slot, which doesn't scroll then, so Firefox's cut can remain for `mx-menu-item`s that come through such a slot. The menu doesn't read the composing element's slot, and `mx-select` reveals its options with `ActiveDescendant` and not through the menu's keys.
- **One arithmetic in two packages.** `revealItem` repeats `ActiveDescendant`'s private reveal, with rounding added. Moving it to `@ydinjs/core` would add an export to that package, which this unit leaves to the architect.
