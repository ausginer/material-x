# Menus that close before the page's listeners: the implementer's report

Written on 2026-12-29, on `material-x/menus-close-first-1`, for #1170 r10, #1225 r3, #1242 r3 and #1247 r1, by [the plan](menus-close-first-plan.md) and [`repo:RD-280`](../decisions/RD-280.md). All four are done.

## What changed

- **`useCloseOnItemClick.ts`** closes the menu in the capture phase on the host. It finds the item on the event's path, as #1257 did, and reads `disabled` and `keepopen` there. It checks that the popover is open, because `hidePopover()` throws on an `mx-menu` that was never connected.
- **`useFocusReturn.ts`,** new, for `mx-menu` alone: `RD-280` properties 5 and 6.
- **`core/traits/keep-open.ts`,** new: the trait of `keepopen`, on `mx-menu-item` and `mx-fab-menu-item`.
- **`useItemClickFocus.ts`** is gone.
- **The documentation** of both menus, their items and `mx-rich-tooltip`, with #1247's text.

**One text differs between the two menus.** For a dialog that opens with no item's `click`, or from an item with `keepopen`, `menu.mdx` says to call `hidePopover()` first. `mx-fab-menu` has no such method, and `focus()` before the dialog does nothing while an item has the focus. So `fab-menu.mdx` keeps the advice that it had: `focus()` at the dialog's `close` event. Each has a row.

## What was unread

- **A FAB menu whose page stops each repeat of a held <kbd>Space</kbd>** ([readings](checks/held-space.txt), [probe](probes/held-space.browser.test.ts.txt)): `RD-196` property 7.2's second limit stands as it is written, in the three engines. When the page also clicks the item at the first `keydown`, the release presses the FAB once. The FAB menu has closed by then, so that press opens it again. Without that `click` the FAB gets none.
- **Not read:** Safari itself, a screen reader, a closed shadow root.
- **From the code, not run:** a closing `mx-menu` is drawn until its exit ends. When the element that opened it can't take the focus any more, the item can keep the focus for that time, as on `main`. The row for property 5.4 reads after the exit. The feature proof read it since: the time is shorter, and [the next change](#after-the-feature-proof) lets no key activate the item in it.

## The rows that went or changed

**`menu.browser.test.ts`**

| Row | Now | Reason |
| --- | --- | --- |
| should stay open when a listener cancels the click | Inverted, with the listener on the item | Property 1 |
| should stay open when a listener on the item stops the click | Inverted | Property 1 |

**`fab-menu.browser.test.ts`.** "The tasks" are those that an item's `click` waited for.

| Row | Now | Reason |
| --- | --- | --- |
| should stay open with focus on the item when the item's click is canceled, or stopped (2) | Inverted: closes, with focus on the FAB | Property 3 |
| should stay open, or close, by a second Enter or Escape before the tasks (4) | Gone | There is no such time |
| should stay open by a repeat of the key before the tasks (2) | Gone | The same. The held key has its rows below |
| should stay open with focus on the item when a keydown listener clicks it at Enter and its click is canceled | Gone | The cancellation keeps nothing open. The case is a limit of property 7 |
| should close by Enter, or Space, at the FAB after the tasks of a canceled click (2) | Uses `keepopen` | The canceled `click` only kept the FAB menu open |
| should open by Enter, or Space, at the FAB after the tasks of a click that closed it (2) | Without the wait for the tasks | There are none |
| should stay open by Enter between the two tasks of a canceled click | Gone | There is no such time. It passed with the trial |
| should keep focus on the FAB by Tab before the tasks of a canceled click | Gone | There is no such time |
| should stay open by the release of a held Space whose keydown the page stops and turns into a canceled click | Gone | There is no such time. It passed with the trial only because the release opened the FAB menu again, which is the limit above |
| should stay open by a held Enter after a click whose listener cancels it and removes, hides or makes inert the item, or removes it in a task (4, #1224) | One row: an item with `keepopen` whose listener focuses the FAB | The four were ways to have the focus on the FAB of an open FAB menu. An item that leaves no longer brings it there |
| should stay open by a held Enter when focus leaves the FAB and comes back (#1224) | Stays closed, after an item's `click` | The rule is about the FAB, open or closed |
| should stay open by a held Enter, and close by a new press, when the page stops each keydown (2, #1224) | Stays closed, and opens by a new press | The same |
| should stay open by a held Space whose keydown the page turns into a removed item's click (#1224) | Stays closed | The same |
| should leave focus where a listener on the item puts it, while it stays open | Uses `keepopen` | The stopped `click` only kept the FAB menu open |

`traits-baseline.browser.test.ts` and its snapshot have the new trait.

## Verification

- **The unit's rows** pass in Chromium, Firefox and WebKit. On `main`'s source, 37 of the 51 rows on the four issues and `keepopen` fail in Firefox and in WebKit ([output](checks/implementation-witnesses.txt)). In Chromium the same witnesses fail. The rest hold on `main` too, and a mutation below fails for those that the issues ask for.
- **The five directories of the plan,** with the forwarded children, axe, the default keywords, the parent–child rows and the press targets, pass in Chromium: 1917 passed, 18 skipped. Their other files weren't run in Firefox and WebKit.
- **Typecheck, lint and format** pass. The legacy scan names three `click` listeners of tests, which are what the rows test.
- **The node project** passes but for _should pack every shape file_, which ran into its 5 s timeout here. Nothing of this unit is in it. With a timeout of 120 s it passes.

**Mutations,** in Chromium:

| Mutation | Rows that fail |
| --- | --- |
| The listener in the bubbling phase | 17, for both menus |
| The close in a microtask | 4, for <kbd>Enter</kbd> in `mx-menu` |
| The item looked up among the slot's elements | The capturing listener that removes it, for both menus |
| Any item on the path counts | The item inside other content, for both menus |
| No check of `disabled` | The press on a disabled item |
| `keepopen` read at the press | 7, the capturing listener that sets it among them, for both menus |
| No check that the popover is open | The item of a menu that isn't connected |
| Focus returned at each close | The focus that a script moved outside |
| No walk into the shadow trees | 9, the split button's among them |
| The element of an earlier opening kept | The second opening with nothing focused |
| No `preventScroll` | The row on scrolling |
| No rule for a held key | 7, #1224's |
| `keepopen` not read | 12, for both menus, the item that its listener removes among them |
| The menu also closes at the release of the press | The `click` that a capturing listener on the document stops, for both menus. It is a wide mutation: every row that opens the FAB menu by a press fails too |
| A closed `mx-menu` keeps its box | The disabled opener, and the second opening with nothing focused |

**Two of the unit's rows were wrong at first.** Their capturing listener on the document was there before the menu opened, and heard the `click` that opens it. They passed on `main`'s source, which showed it. They are repaired, and fail there now.

## After the feature proof

Written on 2026-12-30, from `a6382b99c`, for [what the feature proof left](menus-close-first-plan.md#what-the-feature-proof-left), with #1225 at revision 4.

- **proof-2, `RD-280` property 5.4 as amended:** `useMenuKeyboard.ts` calls an item's `click()` only while the menu is open. It still cancels the key of a closed menu, so the key does nothing at the button that has the focus again.
- **proof-1, text:** `menu.mdx`, `fab-menu.mdx` and the JSDoc of both menus say that a `keydown` listener that calls an item's `click()` cancels the key, why, and what goes wrong otherwise. A probe in Chromium, which isn't kept, read the example of the FAB menu: `Enter` opens it again, and it stays closed when the listener cancels the key. The architect's [readings](checks/after-the-close.txt) have the one of `mx-menu`.
- **proof-3, text:** the sentences on a dialog in `menu.mdx` and in the JSDoc of `mx-menu` speak of the default `popover="auto"`, and say what a menu with `popover="manual"` does. The comment in the page's code example says it too.
- **proof-4:** a row for `mx-fab-menu` with a script's `click()`.
- **Item 5 of the plan's list** waited for the repair of #1280, and is done [below](#after-the-repair-of-1280).

**New rows,** and the mutations that fail them ([output](checks/after-the-proof.txt)):

| Row | Mutation | Engine |
| --- | --- | --- |
| `mx-menu`: one `click`, and the menu stays closed, by Enter and by Space when a `keydown` listener on the item clicks it (2) | No check that the menu is open | Chromium, WebKit |
| The same, for Enter | A closed menu leaves the key | Chromium |
| `mx-menu`: one `click` by a held Enter, with a button that is disabled by then | No check that the menu is open | WebKit alone. The row passes in Chromium with the mutation |
| `mx-fab-menu`: closed, with focus on the FAB, when the listener of an item runs at a script's `click()` | The close in a microtask | Chromium |

**Runs:** the menu and select tests, the FAB menu's behavior file and axe pass in Chromium: 1159 passed. `menu-closing.browser.test.ts` passes in WebKit too, because the held Enter shows its fault only there. Typecheck, lint and format pass. The legacy scan names the same three `click` listeners of tests as before.

**Not run:** Firefox, for these rows, and the FAB menu's new row in WebKit.

## After the recheck

Written on 2026-12-30, from `a76499afb`, for [what the recheck left](menus-close-first-plan.md#what-the-recheck-left), with #1170 at revision 11.

- **recheck-1, `RD-280` property 9:** `useMenuKeyboard.ts` leaves a key alone that is canceled when it reaches the menu, as it leaves one with a modifier.
- **Text, the fifth limit of property 7:** `menu.mdx`, `fab-menu.mdx` and the JSDoc of both menus say that with `keepopen` the menu stays open, and that `Enter` or `Space` that isn't canceled activates the item a second time. Those of `mx-menu` also say that the listener is on the item, and why.
- **Item 5 of [the earlier list](menus-close-first-plan.md#what-the-feature-proof-left)** waited for the repair of #1280, and is done [below](#after-the-repair-of-1280).

**New rows,** in `menu-closing.browser.test.ts`, and the mutations that fail them ([output](checks/after-the-recheck.txt)):

| Row | No check of the cancellation, in Chromium, Firefox and WebKit | The check at Enter and Space alone, in Chromium | The check at the other keys alone, in Chromium |
| --- | --- | --- | --- |
| One `click`, and the menu stays open, by Enter and by Space on an item with `keepopen` whose `keydown` listener cancels the key and clicks it (2) | Fail | Pass | Fail |
| No `click`, the menu open and focus on the item, by Enter that a `keydown` listener on the item cancels | Fails | Passes | Fails |
| The same, by ArrowDown | Fails | Fails | Passes |

**Runs:** `menu-closing.browser.test.ts` passes in the three engines, 39 rows in each. The menu and select tests pass in Chromium: 767 passed, 5 skipped. Typecheck, lint and format pass, and the legacy scan finds nothing.

**Not run:** the other menu and select tests in Firefox and WebKit, and the FAB menu's tests, because only its text changed. The new text on the FAB menu, and the reason why the listener is on the item, rest on the architect's [readings](checks/canceled-key.txt).

## After the repair of #1280

Written on 2026-12-30, from `77c59e4b2`, which merges `main` with the repair of #1280 (`91d28e383`). This closes item 5 of [what the feature proof left](menus-close-first-plan.md#what-the-feature-proof-left).

- **The two rows have the limit of 10 s:** _should have focus on its FAB by focus() at the close event of a dialog that … opens_, for an item with `keepopen` and for a script. They wait with `expectClosed`, which #1280's repair gives that limit through `waitForState`. So the merge alone was enough, and no line of the test file changes beside it.
- **The limit is what they need** ([output](checks/after-1280.txt)). In WebKit, with no frame for 1.5 s from the start of each wait, both rows pass in two of two runs, and both fail in two of two runs with the limit of 1 s.

**Runs:** the FAB menu's behavior file passes in Chromium, WebKit and Firefox, 218 of 218 in each. That includes the row with a script's `click()`, which the implementer hadn't run in Firefox and WebKit. Typecheck passes.

**Not run:** the pause in Chromium and Firefox, because the script stops WebKit's process only, and the other tests after the merge, which are `verify`'s.
