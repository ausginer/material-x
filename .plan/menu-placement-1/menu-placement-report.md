# Where `mx-menu` and the select's menu open: the report

**Implemented 2026-12-16 by the implementer, on `material-x/menu-placement-1`,** by the [plan](menu-placement-plan.md), in #805. The source is `ddce63a75` with the select's bound of the commit that carries this report, on `origin/main` at `6cda2cc2c`, which has #777 and #798. `--field` still names the field's box without its supporting text.

**The architect ruled twice after the plan.** First, the unit stopped. On `91a9b024e`, the list lost up to 40px of its scroll position in WebKit, in a window where no side has room for three items. The plan's [ruling](menu-placement-plan.md#the-ruling-on-a-window-where-no-side-has-room-for-three-items) bounds the base place to 1px over the room. [The section below](#webkit-where-no-side-has-room-for-three-items) has the loss and the readings after the repair.

Second, the [feature proof](../reviews/menu-placement-1/feature-proof-claude.md) found at `ddce63a75` that a select's menu goes past the page's bound when the room grows. The plan's [second ruling](menu-placement-plan.md#the-ruling-on-the-selects-bound-when-the-room-changes) puts the bound on the options' scroll container. [The section on it](#the-selects-bound-when-the-room-changes) has the readings, and the rows of proof-2 and the text of proof-3 are repaired. The proof's recheck is open.

## What differs from the plan's patch

- **The select has no fallback list, no `--fit` and no largest height of its own.** The patch gives it the menu's five, a `--fit` under the page's bound and a largest height. The menu's own rules apply to the select's menu as they are, and the page's bound is on the options' scroll container inside it, as the second ruling says. `--_menu-min-block-size` then had one use and is written there.
- **The largest width, the width and the base place are the patch's.** The largest height is the first ruling's, `min(max(100%, three items), 100% + 1px)`, in the menu's sheet alone.

## WebKit, where no side has room for three items

- **The failure, on `91a9b024e`:** #775's row in a window 260px high failed in WebKit in CI's [run](https://github.com/ausginer/material-x/actions/runs/49804543505). After `End`, the last option wasn't whole. The row passed on this machine, and in CI's [run](https://github.com/ausginer/material-x/actions/runs/49814608063) on `f622d12f0`, whose stylesheets and rows still had the loss, because it read the list at once after the key.
- **The reading** ([positions](checks/fit-position.txt), [probe](probes/fit-position.browser.test.ts.txt)): up to 500ms after `End`, the list is 32px before its end in the select and 40px before it in the menu. It happens with the pointer on an item in each run, and with the pointer away in most. With room for three items, the position holds in each run.
- **The cause:** it is #365's. The base place is as high as three items, 136px, and `--fit` is as high as the room, 104px or 96px. WebKit lays the menu out in its base place again and cuts the position to what that height allows. The loss is the difference of the two heights. Before this unit, the whole position was lost there.
- **The repair:** the base place is at most 1px higher than the room. WebKit then cuts at most 1px, and the last item stays whole.
- **The rows** ([readings](checks/small-room-rows.txt)): #775's two rows press `End` with the pointer on an option and read 500ms later, and the menu has a new row, #365 property 6. In the window without room for three items, both elements' rows fail in WebKit on `91a9b024e`'s stylesheets, and pass 20 times in a row with the bound. The bound is in the menu's sheet alone since the second ruling. Without it there, both elements' rows fail in WebKit, and no other row of the two files does ([readings](checks/bound-rows.txt)).
- **Rejected: a repair that fails in Firefox** ([patch](probes/equal-heights.patch.txt)): the base place is as high as the room, like `--fit`, and an inset of 1px on a side without room for three items makes a longer menu overflow it. Every row passes in Chromium and WebKit, and WebKit keeps the position in all 72 readings. In Firefox 11 rows fail, because a menu low in the window stays in the strip below. An inset of 2px, 20px or 100px changes nothing there. Firefox resolves the inset's percentage as the others do, so its overflow check seems to leave insets out.

## The select's bound when the room changes

- **The failure, at `ddce63a75`:** a select that opened where no side has room for three options, with a bound of 120px, had a menu 604px high after the window grew. The browser keeps the menu in `--fit`, which had no bound. With a bound of `none`, the menu low in the window was a strip of 40px below its field.
- **The repair:** the largest height of `.menu slot` is the page's bound less the menu's padding. The menu is then as high as its bounded content in each place. The select's largest height of the menu is gone, and `--_menu-item-height` left the sheet's `@layer`.
- **The rows** ([readings](checks/bound-rows.txt)): #775's three rows of property 3 fail in Chromium on `ddce63a75`'s stylesheets, and pass in Chromium and WebKit with the repair. Without the bound on the container, the two rows where the window grows and the row of a bound lower than three options fail in both. The row of `none` passes without it, because it reads that `none` is no bound. The architect's [readings](checks/bound.txt) have the failure in Firefox and WebKit too.

## Rows

- **`tests/menu/menu.browser.test.ts`** has a new `describe`, _mx-menu placement_, with the rows of #768, #769, #776 and #365 properties 5 and 6. **`tests/select/select.browser.test.ts`** has the rows of #768, #769 and #775, and #365's rows without their expected failures and skips. The `End` row reads the boxes after the opening's animations, as #365 property 3 says. Both files read the places through the new `tests/menu/menu-place.ts`.
- **The order near the inline end** (proof-2): a menu 4px from the window's inline end, with room above and below, opens below. Without `flip-inline`, the row fails in Chromium in both directions. The list of places is the menu's alone, so the select has no such row.
- **Rows that no finding asks for:** a select is no higher than a page's bound that is lower than three options (`RD-178` property 3); a menu without an anchor is no wider than the window, which the `0px` of `anchor-size()` gives; and a right-to-left menu in a left-to-right page is at its own inline start.
- **Before the change,** each finding's rows fail in the engines that the finding names ([rows](checks/rows-before.txt), and [those of the ruling](checks/small-room-rows.txt)):

| Rows | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| #768, the menu | 10 of 10 | 10 of 10 | 10 of 10 |
| #768, the select | 8 of 8 | 6 of 8 | 6 of 8 |
| #776, the two low buttons | 2 of 2 | 2 of 2 | 2 of 2 |
| #775, the changed row and the two of properties 1 and 2 | 3 of 3 | 0 of 3, before the first ruling | 2 of 3 |
| #775, the three rows of property 3, at `ddce63a75` | 3 of 3 | Not run | Not run |
| #769, a left-to-right menu and select in a right-to-left page | 2 of 2 | Not run | 2 of 2 |
| #365 property 5, the menu's two rows | 0 of 2 | 0 of 2 | 2 of 2 |
| #365 property 6, the menu's row | 0 of 1 | Not run | 1 of 1 |
| #365, the select's five rows | 0 of 5 | 0 of 5 | 4 of 5 |

The two #768 rows of the select that pass in Firefox and WebKit are those at 300px, as #768 says. #365's fifth row, an `ArrowDown` with the pointer away from the menu, passes in WebKit on some runs, as #365 says. A row with two items and room below passes before the change too. Firefox's own rows read its misplacement and pass before and after. #775's two rows of properties 1 and 2 weren't run in Firefox on the old stylesheets after the first ruling changed them.

- **After it,** the browser and spec rows of `tests/menu/` and `tests/select/` pass in Chromium, 531 of them, and CI's run on the pull request gives the other engines. The menu's 60px rows of #768 failed in CI on `91a9b024e` by their own setup: the button had its system font's width, and on the runner the menu fitted at its inline start. The button now has a width of its own, and the rows fail on the old stylesheets in the three engines as before. The two rows that WebKit skipped pass 20 times in a row there. Before the ruling, 8 other files whose rows open a menu or read every component passed unchanged in Chromium.
- **Witnesses:** each rule, removed or replaced alone, fails rows of its own in Chromium ([readings](checks/mutations.txt), and [those on the source as it is](checks/bound-rows.txt) of the height, the page's bound and `flip-inline`). The 1px of the largest height is the exception, and fails its rows in WebKit alone. The select has no largest height of its own any more, so its rows read the menu's. Without that height, a whole run of both files in WebKit fails 21 rows. They have #365's three rows of the menu, and four of its five of the select: the `End` row, the selected option, the `ArrowDown` with the pointer on an option, and the set position. The fifth, the `ArrowDown` with the pointer away, passes in WebKit on some runs, as above.
- **No row reads the 20px of the largest width,** because the test runner hides scrollbars. The plan's [probe](probes/scrollbar.node.ts.txt) reads it.

## The merge of `main` at `a71edd88c`

`51838ae55` merges #806, with the commits before it on `main`. It conflicted in the two test files, where both sides added helpers or imports at one place. Both sides are kept, no row of either side changed, and no file under `src` conflicted.

- **`menu.browser.test.ts`:** this unit's `wait` stands beside #806's `open` and `openByKey`.
- **`select.browser.test.ts`:** the imports of `menu-place.ts` and `OPTION_LABEL` stand beside #806's `skipAltArrowInSafari` and its import of `TAB` and `SHIFT_TAB`. The local `TAB` is gone, as in #806. `itFailsInWebKit` and `itSkippedInWebKit` stay out, as #365 property 4 says.

**None of this unit's rows has a cause that #806 repairs,** by a reading of their code and not in Safari. None sets an emulation, captures a picture, or presses Tab or an arrow with Alt. The menu's rows press a native button, and none expects focus on that button. The select's rows focus the select by script and open it with a key. The rows that resize the window do so through `page.viewport`, after which #806 fits Safari's window again.

Both files pass after the merge, with 199 rows passed and 4 skipped in each of Chromium, Firefox and WebKit. The skipped rows are those of #769 with a condition on Firefox. **The rows have no reading in Safari.** The first scheduled run after the merge of #805 gives it.

## Size

In Brotli bytes, from `just size`. Repeated builds of each state give the same numbers.

| Entry           | Before → after       |
| --------------- | -------------------- |
| `menu/menu`     | 4544 → 4580 (+36)    |
| `select/select` | 9326 → 9339 (+13)    |
| `complete`      | 54764 → 54631 (-133) |

47 of the 56 entries change, by −133 to +69 bytes, though most of them have neither stylesheet. The build names the private CSS properties of all stylesheets with short letters in one sequence, and the unit removes one property, so the names after it move. Against `ddce63a75`, the second ruling is −34 bytes in `menu/menu`, +8 in `select/select` and −92 in `complete`, and the new names move other entries by −27 to +52.

## Limits

- **The machine ran out of memory during the local runs,** which it shared with other sessions' work. Runs whose browser was killed were run again. In the last WebKit runs of the select's file, rows that this unit doesn't touch timed out after 45 to 225 seconds. The same file had passed whole in WebKit before that, on the same rules.
- **The visual rows** pass in CI's Chromium with the baselines as they are.
- **Not read:** what the plan lists.
