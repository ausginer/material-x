# Where `mx-menu` and the select's menu open: the report

**Implemented 2026-12-16 by the implementer, on `material-x/menu-placement-1`,** by the [plan](menu-placement-plan.md), in #805. The source is `91a9b024e`, on `origin/main` at `6cda2cc2c`, which has #777 and #798. `--field` still names the field's box without its supporting text.

**The unit stopped at the plan's first stopping point: a witness fails after the change.** In WebKit, the list loses up to 40px of its scroll position in a window where no side has room for three items. It needs the architect's ruling, and [the section below](#open-webkit-where-no-side-has-room-for-three-items) has the readings.

## What differs from the plan's patch

- **The select has no fallback list and no `--fit` of its own.** The patch gives it the menu's five and a `--fit` under the page's bound. The browser reaches `--fit` only where the base place's height is larger than the room below, so the page's bound is larger than that room too, and `min(100%, bound)` is `100%`. That is the menu's own `--fit`, and the menu's list applies to the select's menu as it is. `--_menu-min-block-size` then had one use and is written there.
- **The largest sizes, the width and the base place are the patch's.**

## Open: WebKit, where no side has room for three items

- **The failure:** #775's row in a window 260px high fails in WebKit in CI's [run](https://github.com/ausginer/material-x/actions/runs/49804543505) on `91a9b024e`. After `End`, the last option isn't whole. The row passes on this machine, because it reads the list before the position is lost.
- **The reading** ([positions](checks/fit-position.txt), [probe](probes/fit-position.browser.test.ts.txt)): up to 500ms after `End`, the list is 32px before its end in the select and 40px before it in the menu. It happens with the pointer on an item in each run, and with the pointer away in most. With room for three items, the position holds in each run.
- **The cause:** it is #365's. The base place is as high as three items, 136px, and `--fit` is as high as the room, 104px or 96px. WebKit lays the menu out in its base place again and cuts the position to what that height allows. The loss is the difference of the two heights. Before this unit, the whole position was lost there.
- **`RD-178` says that a position holds too in such a window.** These readings contradict that sentence.
- **A repair in CSS that fails in Firefox** ([patch](probes/equal-heights.patch.txt)): the base place is as high as the room, like `--fit`, and an inset of 1px on a side without room for three items makes a longer menu overflow it. Every row passes in Chromium and WebKit, and WebKit keeps the position in all 72 readings. In Firefox 11 rows fail, because a menu low in the window stays in the strip below. An inset of 2px, 20px or 100px changes nothing there. Firefox resolves the inset's percentage as the others do, so its overflow check seems to leave insets out. It isn't in the source.

## Rows

- **`tests/menu/menu.browser.test.ts`** has a new `describe`, _mx-menu placement_, with the rows of #768, #769, #776 and #365 property 5. **`tests/select/select.browser.test.ts`** has the rows of #768, #769 and #775, and #365's rows without their expected failures and skips. The `End` row reads the boxes after the opening's animations, as #365 property 3 says. Both files read the places through the new `tests/menu/menu-place.ts`.
- **Rows that no finding asks for:** a select is no higher than a page's bound that is lower than three options (`RD-178` property 3); a menu without an anchor is no wider than the window, which the `0px` of `anchor-size()` gives; and a right-to-left menu in a left-to-right page is at its own inline start.
- **Before the change,** each finding's rows fail in the engines that the finding names ([rows](checks/rows-before.txt)):

| Rows | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| #768, the menu | 10 of 10 | 10 of 10 | 10 of 10 |
| #768, the select | 8 of 8 | 6 of 8 | 6 of 8 |
| #776, the two low buttons | 2 of 2 | 2 of 2 | 2 of 2 |
| #775, the changed row and the two new ones | 3 of 3 | 0 of 3 | 0 of 3 |
| #769, a left-to-right menu and select in a right-to-left page | 2 of 2 | Not run | 2 of 2 |
| #365, the menu's two rows | 0 of 2 | 0 of 2 | 2 of 2 |
| #365, the select's five rows | 0 of 5 | 0 of 5 | 4 of 5 |

The two #768 rows of the select that pass in Firefox and WebKit are those at 300px, as #768 says. #365's fifth row, an `ArrowDown` with the pointer away from the menu, passes in WebKit on some runs, as #365 says. A row with two items and room below passes before the change too. Firefox's own rows read its misplacement and pass before and after.

- **After it,** both files pass on this machine in the three engines, and in CI in Chromium and Firefox. In CI's WebKit, #775's row above fails. The menu's 60px rows of #768 failed there too, by their own setup: the button had its system font's width, and on the runner the menu fitted at its inline start. The button now has a width of its own, and the rows fail on the old stylesheets in the three engines as before. The two rows that WebKit skipped pass 20 times in a row there. The other rows of `tests/menu/` and `tests/select/` pass unchanged in Chromium, and so do 8 other files whose rows open a menu or read every component.
- **Witnesses** ([readings](checks/mutations.txt)): each rule, removed or replaced alone, fails rows of its own in Chromium. The height's rule fails #365's two menu rows in WebKit. For the select, the same mutation in WebKit fails #365's `End` row alone of the five. The old stylesheets are the witness of the others.
- **No row reads the 20px of the largest width,** because the test runner hides scrollbars. The plan's [probe](probes/scrollbar.node.ts.txt) reads it.

## Size

In Brotli bytes, from `just size`. Repeated builds of each state give the same numbers.

| Entry           | Before → after       |
| --------------- | -------------------- |
| `menu/menu`     | 4544 → 4561 (+17)    |
| `select/select` | 9326 → 9337 (+11)    |
| `complete`      | 54764 → 54658 (-106) |

49 of the 56 entries change, by −106 to +45 bytes, though most of them have neither stylesheet. The build names the private CSS properties of all stylesheets with short letters in one sequence, and the unit removes one property, so the names after it move.

## Limits

- **The machine ran out of memory during the local runs,** which it shared with other sessions' work. Runs whose browser was killed were run again. In the last WebKit runs of the select's file, rows that this unit doesn't touch timed out after 45 to 225 seconds. The same file had passed whole in WebKit before that, on the same rules.
- **The visual rows** pass in CI's Chromium with the baselines as they are.
- **Not read:** what the plan lists.
