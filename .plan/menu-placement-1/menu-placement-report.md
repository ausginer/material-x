# Where `mx-menu` and the select's menu open: the report

**Implemented 2026-12-16 by the implementer, on `material-x/menu-placement-1`,** by the [plan](menu-placement-plan.md), in #805. The source is `91a9b024e` with the 1px bound of the commit that carries this report, on `origin/main` at `6cda2cc2c`, which has #777 and #798. `--field` still names the field's box without its supporting text.

**The unit stopped once, and the architect ruled.** On `91a9b024e`, the list lost up to 40px of its scroll position in WebKit, in a window where no side has room for three items. The plan's [ruling](menu-placement-plan.md#the-ruling-on-a-window-where-no-side-has-room-for-three-items) bounds the base place to 1px over the room, and both sheets have that bound now. [The section below](#webkit-where-no-side-has-room-for-three-items) has the loss and the readings after the repair. Nothing is open.

## What differs from the plan's patch

- **The select has no fallback list and no `--fit` of its own.** The patch gives it the menu's five and a `--fit` under the page's bound. The browser reaches `--fit` only where the base place's height is larger than the room below, so the page's bound is larger than that room too, and `min(100%, bound)` is `100%`. That is the menu's own `--fit`, and the menu's list applies to the select's menu as it is. `--_menu-min-block-size` then had one use and is written there.
- **The largest width, the width and the base place are the patch's.** The largest height is the ruling's, `min(max(100%, three items), 100% + 1px)`, and the select's has the page's bound as well.

## WebKit, where no side has room for three items

- **The failure, on `91a9b024e`:** #775's row in a window 260px high failed in WebKit in CI's [run](https://github.com/ausginer/material-x/actions/runs/49804543505). After `End`, the last option wasn't whole. The row passed on this machine, and in CI's [run](https://github.com/ausginer/material-x/actions/runs/49814608063) on `f622d12f0`, whose stylesheets and rows still had the loss, because it read the list at once after the key.
- **The reading** ([positions](checks/fit-position.txt), [probe](probes/fit-position.browser.test.ts.txt)): up to 500ms after `End`, the list is 32px before its end in the select and 40px before it in the menu. It happens with the pointer on an item in each run, and with the pointer away in most. With room for three items, the position holds in each run.
- **The cause:** it is #365's. The base place is as high as three items, 136px, and `--fit` is as high as the room, 104px or 96px. WebKit lays the menu out in its base place again and cuts the position to what that height allows. The loss is the difference of the two heights. Before this unit, the whole position was lost there.
- **The repair:** the base place is at most 1px higher than the room. WebKit then cuts at most 1px, and the last item stays whole.
- **The rows** ([readings](checks/small-room-rows.txt)): #775's two rows press `End` with the pointer on an option and read 500ms later, and the menu has a new row, #365 property 6. In the window without room for three items, both elements' rows fail in WebKit on `91a9b024e`'s stylesheets, and pass 20 times in a row with the bound. With the bound removed from one sheet alone, that element's row fails.
- **Rejected: a repair that fails in Firefox** ([patch](probes/equal-heights.patch.txt)): the base place is as high as the room, like `--fit`, and an inset of 1px on a side without room for three items makes a longer menu overflow it. Every row passes in Chromium and WebKit, and WebKit keeps the position in all 72 readings. In Firefox 11 rows fail, because a menu low in the window stays in the strip below. An inset of 2px, 20px or 100px changes nothing there. Firefox resolves the inset's percentage as the others do, so its overflow check seems to leave insets out.

## Rows

- **`tests/menu/menu.browser.test.ts`** has a new `describe`, _mx-menu placement_, with the rows of #768, #769, #776 and #365 properties 5 and 6. **`tests/select/select.browser.test.ts`** has the rows of #768, #769 and #775, and #365's rows without their expected failures and skips. The `End` row reads the boxes after the opening's animations, as #365 property 3 says. Both files read the places through the new `tests/menu/menu-place.ts`.
- **Rows that no finding asks for:** a select is no higher than a page's bound that is lower than three options (`RD-178` property 3); a menu without an anchor is no wider than the window, which the `0px` of `anchor-size()` gives; and a right-to-left menu in a left-to-right page is at its own inline start.
- **Before the change,** each finding's rows fail in the engines that the finding names ([rows](checks/rows-before.txt), and [those of the ruling](checks/small-room-rows.txt)):

| Rows | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| #768, the menu | 10 of 10 | 10 of 10 | 10 of 10 |
| #768, the select | 8 of 8 | 6 of 8 | 6 of 8 |
| #776, the two low buttons | 2 of 2 | 2 of 2 | 2 of 2 |
| #775, the changed row and the two new ones | 3 of 3 | 0 of 3, before the ruling | 2 of 3 |
| #769, a left-to-right menu and select in a right-to-left page | 2 of 2 | Not run | 2 of 2 |
| #365 property 5, the menu's two rows | 0 of 2 | 0 of 2 | 2 of 2 |
| #365 property 6, the menu's row | 0 of 1 | Not run | 1 of 1 |
| #365, the select's five rows | 0 of 5 | 0 of 5 | 4 of 5 |

The two #768 rows of the select that pass in Firefox and WebKit are those at 300px, as #768 says. #365's fifth row, an `ArrowDown` with the pointer away from the menu, passes in WebKit on some runs, as #365 says. A row with two items and room below passes before the change too. Firefox's own rows read its misplacement and pass before and after. #775's two new rows weren't run in Firefox on the old stylesheets after the ruling changed them.

- **After it,** the browser and spec rows of `tests/menu/` and `tests/select/` pass in Chromium, 526 of them, and CI's run on the pull request gives the other engines. The menu's 60px rows of #768 failed in CI on `91a9b024e` by their own setup: the button had its system font's width, and on the runner the menu fitted at its inline start. The button now has a width of its own, and the rows fail on the old stylesheets in the three engines as before. The two rows that WebKit skipped pass 20 times in a row there. Before the ruling, 8 other files whose rows open a menu or read every component passed unchanged in Chromium.
- **Witnesses** ([readings](checks/mutations.txt)): each rule, removed or replaced alone, fails rows of its own in Chromium. The height's rule fails #365's two menu rows in WebKit. For the select, the same mutation in WebKit fails #365's `End` row alone of the five. The old stylesheets are the witness of the others. These were read before the ruling, and the 1px bound has its own mutations, above.
- **No row reads the 20px of the largest width,** because the test runner hides scrollbars. The plan's [probe](probes/scrollbar.node.ts.txt) reads it.

## Size

In Brotli bytes, from `just size`. Repeated builds of each state give the same numbers.

| Entry           | Before → after      |
| --------------- | ------------------- |
| `menu/menu`     | 4544 → 4614 (+70)   |
| `select/select` | 9326 → 9331 (+5)    |
| `complete`      | 54764 → 54723 (-41) |

49 of the 56 entries change, by −41 to +70 bytes, though most of them have neither stylesheet. The build names the private CSS properties of all stylesheets with short letters in one sequence, and the unit removes one property, so the names after it move. The 1px bound is +53 bytes in `menu/menu`, −6 in `select/select` and +65 in `complete`, and changes no other entry.

## Limits

- **The machine ran out of memory during the local runs,** which it shared with other sessions' work. Runs whose browser was killed were run again. In the last WebKit runs of the select's file, rows that this unit doesn't touch timed out after 45 to 225 seconds. The same file had passed whole in WebKit before that, on the same rules.
- **The visual rows** pass in CI's Chromium with the baselines as they are.
- **Not read:** what the plan lists.
