# Scrollable tabs keep the visitor's position and start with their selected tab in view: the report

Contract: [#1173](https://github.com/ausginer/material-x/issues/1173) r0 and [#1174](https://github.com/ausginer/material-x/issues/1174) r0, on `main` at `a3782fd28`.

## What a page's author sees

- Tabs that a visitor scrolled before the script keep that position from the first frame after the upgrade, in both directions of text.
- A scrollable bar starts with its selected tab in view, unless the visitor had scrolled it. This also holds for a bar that is shown later, and for one whose `layout` becomes `scrollable` later.
- The page itself doesn't scroll for it.

## The rail needs no change on main

**#1173's half about `mx-navigation-rail` doesn't reproduce at `a3782fd28`.** Its rows pass there before this unit, and so does the issue's own probe ([reading](checks/before.txt)).

- **The cause is gone since #1138** (`8c5457c5d`). The issue's reading is from `e8739e0a6`, which doesn't have it. Before #1138, a slot with content was marked at its `slotchange`, so the rail's header was laid out without its space first, and Chromium's scroll anchoring moved the rail when the space came. Since then the slots are marked when the rail connects.
- **Checked:** with the former `has-slotted.ts` in place, the site's rail goes from 20 to 60 and from 80 to 120 again, as the issue says.
- So this unit changes nothing of the rail. Its two rows stay as a guard, and they fail when the marking at the connection is taken out.

## How it works

- **The selected tab is looked for when the bar scrolls:** the tab that the page selected last, while it is selected, and otherwise the first selected one. Where the indicator's next motion starts is a separate question, and its answer didn't change.
- **[`useBarScroll`](../../packages/material-x/src/tabs/hooks/useBarScroll.ts)** gives the bar its first position in a resize observer's callback, which runs after the frame's layout and before it is drawn. It restores the visitor's position, and otherwise brings the selected tab into view. It then stops observing.
- **A bar that isn't at its start isn't moved to the selected tab.** That is the rule for #1174 property 3, with no flag for it.
- **The position is read in the constructor,** before the root is replaced. Without a declarative root nothing is read (#1173 property 4).
- **When the page selects a tab in the same task as the upgrade,** the visitor's position is restored first, and the bar then shows the tab.
- **A tab that upgrades before its container** has no `tabs-scrollable` state yet, and took the width of a fixed tab. The tabs then fitted the bar and the position was lost before the container could read it. The bar's sheet now keeps the tab's width until the container is defined, with a private property, as it gives the tabs its other values.

## Changes that the issues don't name

- A selected tab wider than the bar shows its start in right-to-left text too. It showed its end. This also applies to a tab that the page selects later.
- A hidden tab that the page selects no longer moves the bar. In right-to-left text the bar would go to its end.
- A tab that is selected and appended to a bar that had no selected tab is brought into view, because that is the first frame that draws the bar with one.

## After the feature proof

The [ruling](feature-proof-ruling.md) on the [feature proof](../reviews/tabs-scroll-1/feature-proof-claude.md) asked for a repair, two new rows, a changed row and the format of `scroll.astro`. It is `2ee536dc2`, and `main` is merged at `1e7e0e20a`.

- **The repair is in [`TabsCore.ts`](../../packages/material-x/src/tabs/TabsCore.ts) alone.** A selected tab that the page adds before the first frame is in view in that frame, also when the page deselects the former tab a frame later. In the three engines, the ruling's four cases read as its state C ([readings](checks/repair.txt)). The indicator's motion starts where it started before the repair, in each case that the ruling's table names.
- **The row for an appended tab** does its steps after a frame has drawn the bar, and also reads the frame after them once the resize observers have run.
- **In Firefox, the feature proof's case `b` still reads the tab out of view, and the frame that is drawn has it in view.** That probe reads in a resize observer that Firefox calls before the container's, in the same frame. [`first-frame-order`](probes/first-frame-order.browser.test.ts.txt) reads both sides of the container's callback in one frame: 0 and then 1093. No row of the tabs reads that early.

| Rows after the repair | Read at | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| material-x: `tests/tabs`, `forwarded-children`, `forwarded-slots`, `roving-children` | `cf51a8f73` | 407 pass | 394 pass, 13 skipped | 389 pass, 18 skipped |
| the site, #1173 and #1174 | `cf51a8f73` | 7 pass | 7 pass | 7 pass |
| the site, `rows/snapshot` | `cf51a8f73` | 68 pass | not run | not run |
| the site: `snapshot-fixture` and `components`, in Chromium with `tests/snapshot` | the repair on `main` at `994d493ea` | 331 pass | 293 pass, 4 skipped | 293 pass, 4 skipped |

The mutations of the element ran on the repair with `main` at `994d493ea`. Those of the site weren't run again, because the repair doesn't change the code that they edit. The commits of `main` since then don't touch the tabs.

## Rows before the feature proof

| Rows | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| material-x, `tests/tabs` and `tests/navigation` | 481 pass | 471 pass, 10 skipped | 466 pass, 15 skipped |
| the site, #1173 and #1174 | 7 pass | 7 pass | 7 pass |
| the site, the files `snapshot*`, `components`, `code-card`, `output` and `chrome` | 483 pass | not run | not run |

The output is in [`rows.txt`](checks/rows.txt). Before the repair, the rows of the tabs fail in the three engines on the site, and in Chromium in material-x, where I ran no other engine ([reading](checks/before.txt)).

These rows aren't a witness for a defect on `main`: the rail's two, the start of a tab wider than the bar, the hidden tab, and the bar that changes its width. The last four hold the new code, and a mutation fails each but the wide tab in left-to-right text.

[`separate-frames.mjs`](probes/separate-frames.mjs) also defines the containers and the items 30 frames apart, in both orders. Every position stays, at the end of the scroll too, in the three engines ([reading](checks/separate-frames.txt)).

## Mutations

In Chromium, with [`mutate.mjs`](probes/mutate.mjs). Each fails only the rows that it should ([element](checks/mutations-element.txt), [site](checks/mutations-site.txt)).

| Mutation | Rows that fail |
| --- | --- |
| no restore of the visitor's position | the 4 of the tabs on the site |
| the selected tab wins over the visitor's position | the same 4 |
| an upgraded tab doesn't keep its width | the 2 with the items first |
| slots marked at their `slotchange` alone, as before #1138 | the 2 of the rail |
| no start at a read of the items | 2, the appended tab |
| no start at a new selection | 2, the bar that changes its width |
| no start at a change of the layout | 4, the two rows of a layout that becomes scrollable |
| a tab wider than the bar shows its left in both directions | 2, right-to-left |
| a hidden tab counts | 2 |
| the page's `scroll-behavior` applies | 2 |
| a bar without a width counts | 2, the element that is shown later |
| `scrollIntoView` in place of the bar's own scroll | 4, the page that scrolls, and the tab selected before the former is deselected, because the mutation scrolls to the first selected tab |
| the former tab alone counts, as at `508dbd585` | 2, the appended tab whose former tab is deselected a frame later |
| state A of the ruling: the selected tab is looked for only at a read of the items | the same 2 |
| state B: the first selected tab, for each scroll | 2, the tab selected before the former is deselected |
| state D: an appended tab counts as one that the page selects | 2, the appended tab after the first frame |

## The carousel

One shared piece isn't worth it. The carousel (`origin/material-x/carousel-1`) uses the same order: it reads the position before the root is replaced and restores it in its resize observer. But it scrolls its host in two axes, and restores inside its arrangement of the items, which must have set the cells' widths first. What the two have in common is one read and one `scrollTo`.

## Proposed text for the decisions

These are the architect's to write.

- **`RD-143` property 5:** _"Amended 2026-12-28 (#1173): the client modules of `mx-tabs` and `mx-link-tabs` also keep the scroll position that the visitor gave the bar of the declarative root. They read it before their own root replaces that one, and only when there is one. `mx-navigation-rail` keeps its position with no code for it, since #1138."_
- **`RD-160` property 9:** _"Amended 2026-12-28 (#1173, #1174): in the first frame that draws a scrollable bar with a selected item, the whole item is in view, or its start where the item is wider than the bar. A bar that the visitor scrolled before its upgrade keeps that position instead. After that frame, the bar scrolls to an item only when the page selects it."_

## Limits

- Safari itself and touch weren't read.
- Fonts that arrive after the first frame and change the tabs' widths aren't followed, as #1174 leaves open.
