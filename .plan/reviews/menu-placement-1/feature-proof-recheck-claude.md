# Where mx-menu and the select's menu open: the recheck of proof-1, proof-2 and proof-3

The reviewer's recheck of pull request #805. It reads branch `material-x/menu-placement-1` at **`1df9eb4f0516685fa2708026a91df7adae5b1b3c`**, the change `ddce63a75..1df9eb4f0`, against the [feature proof](feature-proof-claude.md), the plan's [ruling on the select's bound](../../menu-placement-1/menu-placement-plan.md#the-ruling-on-the-selects-bound-when-the-room-changes), #775 r4, and [`repo:RD-178`](../../decisions/RD-178.md) as amended at `eddbd958b`. #365 r7, #768 r4, #769 r1 and #776 r2 haven't changed.

**Verdict: accepted at this head.** proof-1, proof-2 and proof-3 are closed, and #365, #768, #769, #775 and #776 are met. **There is no new finding.**

## The three findings

| Finding | State | What it rests on |
| --- | --- | --- |
| proof-1, tier A: the select's menu goes past the page's bound when the room grows | Closed | No menu is higher than its bound in 400 reads of 100 random selects, in each of the three engines. The three new rows fail on `ddce63a75`'s stylesheet in each engine |
| proof-2, tier B: no row reads that a menu near the inline end opens below first | Closed | The new row fails without `flip-inline` in the three engines, left to right and right to left, and no other row does |
| proof-3, tier C: the report understates what fails in WebKit without the largest height | Closed | The report says 21 rows, with four of #365's five of the select. My whole run in WebKit fails the same 21. The earlier record says that its run was cut short |

**The bound holds while the menu stays open** ([readings](checks/recheck-bound.txt)). The changes were the window's size, the page's scroll and the bound itself, with bounds in `px`, `em`, `rem`, `vh`, `calc()` and `min()`. No menu covers its field, and the menu's own scroll container never scrolls beside the options'. With `none` or a percentage, the menu has the same box as with no value, low and high in the window and after the window grows.

**One value is outside what I hold the property to.** A bound lower than the menu's own 4px of padding, such as `0px`, gives a menu 4px high. No option can show there.

## What the repair could have changed

- **The places hold for the select and the menu.** The feature proof's 300 random places have no exception in the three engines, with the same counts of each place as at `ddce63a75` ([readings](checks/recheck-places-and-position.txt)).
- **The scroll position holds in WebKit.** In the feature proof's combinations, the largest loss is 1px again, only where no side has room for three items, and the last item is whole in each run. With eleven bounds in four places, some within 1px of the room, the loss is also at most 1px and the last option is whole.
- **The 1px of the menu's sheet now serves both elements.** Without it, #365's row of the menu and #775's row in the small window fail in WebKit, and nothing fails in Chromium and Firefox, as the report says.
- **The documentation says what #775 asks.** The JSDoc of `--md-select-menu-max-block-size` and the section _A long list_ say that the bound is a length and not a percentage, and that the menu is never higher than it.

## Scope

- **`verify`:** run [49870133107](https://github.com/ausginer/material-x/actions/runs/49870133107) is a full run on the head and passes. It tested the head merged into `9b0fdc373`. The affected files pass in its `firefox` and `webkit` jobs. The files that skip an engine whole are `axe` in both and `forced-colors.spec` in WebKit.
- **Run in Chromium, unmutated:** the browser and spec files of the menu, the select, the chip, the button, the tooltip, `hidden`, reduced motion, the private properties, parents and children, form restoration, `axe` and `forced-colors.spec`: 42 files, 2889 passed, 6 skipped.
- **Mutations repeated in the three engines** ([readings](checks/recheck-mutations.txt)): the select's stylesheet of `ddce63a75`; the bound on the container, removed and without the padding taken off; `flip-inline`; the menu's largest height, removed, without its three items and without its 1px; `--fit` without its largest height; both stylesheets from before the unit. Each is caught in the three engines, but for the 1px.
- **Read from the implementer's record and not repeated:** none. The mutations of the width and of the direction are the feature proof's, and their rules haven't changed.
- **Baselines: none to inspect.** There is no proposal, and the visual rows pass in CI's Chromium with the images as they are.
- **Not covered:** Safari, as asked, and what the feature proof lists: touch, a pinch zoom, a vertical writing mode, an anchor partly outside the window, a wheel in WebKit, and a classic scrollbar in Firefox and WebKit. I didn't build the report's sizes.

## Next

**This acceptance is of `1df9eb4f0`.** A trial merge with #806 at `35a55fd27` conflicts in `tests/menu/menu.browser.test.ts` and `tests/select/select.browser.test.ts`, and in nothing else. After this branch takes `main` in, `verify` has to pass on the new head, with each row that this unit added or changed still there.
