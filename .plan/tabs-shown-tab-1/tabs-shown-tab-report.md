# A set of tabs shows the tab that the page selects, after a new first tab and after a move of a slot (#1328, #1327)

Contract: [#1328](https://github.com/ausginer/material-x/issues/1328) at revision 1 and [#1327](https://github.com/ausginer/material-x/issues/1327) at revision 1, with [`repo:RD-270`](../decisions/RD-270.md) properties 1 and 4, [`repo:RD-160`](../decisions/RD-160.md) property 8 with its rulings, and [`repo:RD-126`](../decisions/RD-126.md) properties 2 and 4, read at `2992e0828`, which is also the base. The unit has no plan.

## #1328: the bar scrolls by `scrollTo`

[`useBarScroll.ts`](../../packages/material-x/src/tabs/hooks/useBarScroll.ts) gives `scrollTo` the place to which `scrollBy` would go. WebKit then also goes to the bar's start after a new first tab has joined. Why its `scrollBy` doesn't is still unknown.

**A bar that the page makes scroll smoothly,** which the finding didn't read: in the three engines, in both directions, the bar reaches the new first tab. It also reaches a tab that the page selects 120ms into the scroll to another one, with one exception: in Firefox, right to left, the scroll had reached only 20px after those 120ms, and the tab ended cut off by 115px, by the older fault below. `scrollTo` and `scrollBy` differ only in the finding's case ([readings](checks/smooth.txt), [probe](probes/smooth.browser.test.ts.txt)).

**An older fault in Firefox, not repaired:** when the page selects a second tab while the smooth scroll to the first has just begun, the bar can stop where the second tab is cut off. No time after the first selection is safe, because a busy machine delays the start of the scroll. The cut has no known limit: the [feature proof](../reviews/tabs-shown-tab-1/feature-proof-claude.md#the-tab-that-firefox-leaves-cut-off) read up to 429px. It happens with `scrollBy` as often as with `scrollTo`, never in Chromium or WebKit, and only where the page sets `scroll-behavior: smooth` on the part `bar`.

## #1327: the tab asks for its container before it reports its selection

- **Before a tab reports that it is selected, it dispatches the event with which it announces its connection,** in [`TabCore.ts`](../../packages/material-x/src/tabs/TabCore.ts). The container whose slot has the tab now joins it, and the join releases it from the former one, so the report reaches the right container. In the usual case the container holds the tab already and returns at once.
- **The container takes that report for a new selection,** because it now reads the tab's state `selected` and not its property, in [`TabsCore.ts`](../../packages/material-x/src/tabs/TabsCore.ts). The tab sets the state after the announcement.
- **A tab ends its motion when its container releases it.** `useChildContext` has a new optional callback for that, which only the tab uses. It covers the page that selects the tab and then moves the slot.
- **A tab that the page adds with `selected` doesn't announce itself this way.** An upgrade runs the attribute's callback before the first connection, and the container would take the tab for one that the page selects, against `RD-270` property 1.

**#1326's announcement at a change of the tab's own `slot` is gone.** The one before the selection covers it: every row of #1281 passes without it. A change of `slot` still ends the motion, for a move within one container.

**A slot that comes from a plain element,** and not from another set of tabs, is repaired too, and has a row. The finding's title names two sets, and its required property covers any container that the slot reaches.

## What it costs

Nothing observes the slots, and no layout is read in the usual case. Each tab has one more connection callback, which sets a boolean, and each selection dispatches one event more. In Chromium, a bar with 1000 tabs takes 96 to 116ms to add with the repair and 95 to 122ms without it, as medians of five runs each on a busy machine, so the reading shows no difference and can't exclude a small one ([readings](checks/cost.txt), [probe](probes/cost.browser.test.ts.txt)).

**Rejected:**

- **The container observes the slots that pass its tabs on.** A `MutationObserver` and the `slotchange` both come after the page's task, when the selection has been reported.
- **The former container passes the report on.** It can't reach the new one.
- **The tab announces itself only while a container holds it.** That saves the boolean, and leaves out the slot that comes from a plain element.

## Rows

Twenty-six rows are new in the tabs' files, thirteen for each of the two elements, and one in `useChildContext.browser.test.ts`, for the callback.

| Rows, for each element | On `2992e0828` |
| --- | --- |
| A new first tab, selected in the same task or a frame later (#1328) | Fail in WebKit, pass in Chromium and Firefox |
| The same where the bar scrolls smoothly | Fails in WebKit. Written after the repair, and read with `scrollBy` put back |
| Two scrollable bars, and the slot moves, by the `<slot>` element or by its `name` (#1327) | Fail in the three engines |
| Two fixed bars, and the page moves the slot and then selects the tab, in both ways (#1327) | Fail in the three engines |
| Two fixed bars, and the page selects the tab and then moves the slot (#1327) | The `name` fails in the three engines, and the `<slot>` element in Firefox |
| The slot comes from a plain element | Fails in the three engines |
| A tab that the page adds selected, as markup: two in fixed bars and one in a scrolled bar | Pass. They are a guard. Four of the six fail when the tab announces itself before its first connection. The two whose markup has `slot` after `selected` fail only when a change of `slot` also no longer ends the motion |

The tabs' three behavior files, unmutated ([readings](checks/rows.txt), [script](probes/run.mjs)):

| Engine   | Passed | Skipped by an engine condition | Failed |
| -------- | -----: | -----------------------------: | -----: |
| Chromium |    247 |                              0 |      0 |
| Firefox  |    240 |                              7 |      0 |
| WebKit   |    231 |                             16 |      0 |

**The related files,** such as `parent-child`, `forwarded-children`, `tests/core` and `axe`, ran in Chromium: 2066 rows pass and one failed, a press of a FAB menu's item in `forwarded-children.browser.test.ts`. The machine's load was about 80 then. The file passed in five later runs, and the FAB menu uses nothing that this unit changes. Why the row failed wasn't read.

## Mutations

Failing rows of the same three files ([readings](checks/mutations.txt)):

| Mutation | Failing rows |
| --- | --: |
| The source of `2992e0828` | 12 in Chromium, 14 in Firefox, 18 in WebKit |
| The tab announces itself before its first connection, and not before a later selection | 24: the 8 of the next row, and 16 that fail without the later announcement alone, some of #1281's among them |
| The tab announces itself before its first connection too | 8: four of the guard's six, and four older rows of a declarative root |
| The tab's motion goes on when its container releases it | 2 in Chromium and WebKit, 4 in Firefox: the selection before the move |
| The tab's motion goes on when its `slot` attribute moves it | 2: another slot of the same bar |
| The bar reads the property of a tab that joins, and not its state | 16 |
| The bar scrolls by `scrollBy` | 0 in Chromium, which has no such fault, and 6 in WebKit |

## Limits

- **A slot that moves within one bar** doesn't end the motion of a tab in it. `RD-160`'s ruling asks for it only when the slot takes the tab to another container.
- **The line is the former one until the `slotchange`** when the page selects the tab and then moves the slot. No frame is drawn before that.
- **Not read:** Safari itself, the painted pixels, the built files' size, which `verify` reports, and the other components that act on a report of their child.
