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

- **[`useBarScroll`](../../packages/material-x/src/tabs/hooks/useBarScroll.ts)** gives the bar its first position in a resize observer's callback, which runs after the frame's layout and before it is drawn. It restores the visitor's position, and otherwise brings the selected tab into view. It then stops observing.
- **A bar that isn't at its start isn't moved to the selected tab.** That is the rule for #1174 property 3, with no flag for it.
- **The position is read in the constructor,** before the root is replaced. Without a declarative root nothing is read (#1173 property 4).
- **When the page selects a tab in the same task as the upgrade,** the visitor's position is restored first, and the bar then shows the tab.
- **A tab that upgrades before its container** has no `tabs-scrollable` state yet, and took the width of a fixed tab. The tabs then fitted the bar and the position was lost before the container could read it. The bar's sheet now keeps the tab's width until the container is defined, with a private property, as it gives the tabs its other values.

## Changes that the issues don't name

- A selected tab wider than the bar shows its start in right-to-left text too. It showed its end. This also applies to a tab that the page selects later.
- A hidden tab that the page selects no longer moves the bar. In right-to-left text the bar would go to its end.
- A tab that is selected and appended to a bar that had no selected tab is brought into view, because that is the first frame that draws the bar with one.

## Rows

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
| no start at a change of the layout | 2, the layout that becomes scrollable |
| a tab wider than the bar shows its left in both directions | 2, right-to-left |
| a hidden tab counts | 2 |
| the page's `scroll-behavior` applies | 2 |
| a bar without a width counts | 2, the element that is shown later |
| `scrollIntoView` in place of the bar's own scroll | 2, the page that scrolls |

## The carousel

One shared piece isn't worth it. The carousel (`origin/material-x/carousel-1`) uses the same order: it reads the position before the root is replaced and restores it in its resize observer. But it scrolls its host in two axes, and restores inside its arrangement of the items, which must have set the cells' widths first. What the two have in common is one read and one `scrollTo`.

## Proposed text for the decisions

These are the architect's to write.

- **`RD-143` property 5:** _"Amended 2026-12-28 (#1173): the client modules of `mx-tabs` and `mx-link-tabs` also keep the scroll position that the visitor gave the bar of the declarative root. They read it before their own root replaces that one, and only when there is one. `mx-navigation-rail` keeps its position with no code for it, since #1138."_
- **`RD-160` property 9:** _"Amended 2026-12-28 (#1173, #1174): in the first frame that draws a scrollable bar with a selected item, the whole item is in view, or its start where the item is wider than the bar. A bar that the visitor scrolled before its upgrade keeps that position instead. After that frame, the bar scrolls to an item only when the page selects it."_

## Limits

- Safari itself and touch weren't read.
- Fonts that arrive after the first frame and change the tabs' widths aren't followed, as #1174 leaves open.
