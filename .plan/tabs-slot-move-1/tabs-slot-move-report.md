# A tab that its `slot` moves joins its new bar before the page selects it (#1281)

Contract: [#1281](https://github.com/ausginer/material-x/issues/1281) at revision 3, with [`repo:RD-160`](../decisions/RD-160.md) property 8 and its rulings, [`repo:RD-270`](../decisions/RD-270.md) properties 1 and 4, and [`repo:RD-126`](../decisions/RD-126.md) properties 2 and 4, read at `dd0ecdc1f`. The base is `eee5b7d84`. The [feature proof](../reviews/tabs-slot-move-1/feature-proof-claude.md) read `47747f650`, and its [ruling](feature-proof-ruling.md) is implemented. The [recheck](../reviews/tabs-slot-move-1/recheck-claude.md) read `666d82700`, and its two findings are repaired. The unit has no plan.

## The repair

**A tab announces a change of its `slot`,** in [`TabCore.ts`](../../packages/material-x/src/tabs/TabCore.ts), by the event with which it already announces each connection. The container whose slot has the tab now joins it at once, and the join releases it from the former container. The page's next line, which selects the tab, then reaches the new container alone. This is the path of `append` and then a selection, which was right before.

Two more changes belong to it:

- **The tab ends its own motion when its `slot` puts it in another slot,** also one of the same bar, as `RD-160`'s ruling on the feature proof asks. A change between no attribute and an empty one leaves the tab in its slot, so the tab does nothing then. The old and the new value tell the two apart. Only a selected tab reads its animations, because the read computes the style.
- **A container ignores the selection of a tab that its slot no longer has,** in [`TabsCore.ts`](../../packages/material-x/src/tabs/TabsCore.ts). It still holds such a tab until its `slotchange` when no other container takes it, for example when the page puts the tab in a plain element.

The tabs now have `slot` in `observedAttributes`, so the [snapshot of the elements' shapes](../../packages/material-x/tests/__snapshots__/traits-baseline.json) changed for `mx-tab` and `mx-link-tab`. Nothing else in it changed.

**Rejected: the former container passes the selection on.** It has no way to reach the new one, and the new one would read the tab as added selected. It would need a mark on the tab that is cleared at the right microtask.

## Rows

Twenty-two rows are new, eleven for each of the two elements. The first nine are in _mx-tabs indicator motion_ of `tabs-reduced-motion.browser.test.ts`, and the last two in _the scroll position of a scrollable_ of `tabs.browser.test.ts`.

| Row | From | On `eee5b7d84` |
| --- | --- | --- |
| The `slot`, then the selection, into an empty bar | #1281, `RD-160` | Fails in the three engines |
| The same, into a bar with a drawn tab | #1281, `RD-160` | Fails in the three engines |
| The selection, then the `slot` of another bar | #1281, `RD-160` | Fails in Chromium and Firefox, and passes in WebKit, as #1281 says |
| A tab that loses its `slot`, then the selection, into a bar with a drawn tab | `recheck-1` | Fails in Chromium. Not run in Firefox and WebKit |
| The selection, then the loss of the `slot`, into another bar | `recheck-1` | The same |
| The selection, then another slot of the same bar | #1281, `RD-160` | Fails in Chromium, and passes in WebKit by itself, as #1281 says |
| The selection, then a `slot` from none to an empty one | #1281, `RD-160` | Passes, and fails on `47747f650`. Not run in WebKit, which ends the motion |
| The selection, then a `slot` from an empty one to none | #1281, `RD-160` | The same |
| Passed-on tabs, and the third selected | #1281, the guard | Passes, as #1281 says |
| Two scrollable bars | #1281, `RD-270` | Fails in the three engines |
| A tab that leaves every bar for a plain element | This unit | Fails in the three engines |

The tabs' three behavior files, unmutated ([readings](checks/rows.txt), [script](probes/run.mjs)):

| Engine   | Passed | Skipped by an engine condition | Failed |
| -------- | -----: | -----------------------------: | -----: |
| Chromium |    221 |                              0 |      0 |
| Firefox  |    214 |                              7 |      0 |
| WebKit   |    205 |                             16 |      0 |

The related files, such as `parent-child`, `forwarded-children`, `tests/core` and `axe`, pass in Chromium: 2042 rows.

## Mutations

Failing rows of the same three files ([readings](checks/mutations.txt)). Each ran in Chromium, on the repair of the recheck's findings, and the recheck's own mutation in Firefox and WebKit too. These two also read the source of `eee5b7d84` with the twelve rows of `47747f650`.

| Mutation | Failing rows |
| --- | --: |
| The source of `eee5b7d84` | 16 in Chromium. With the twelve rows of `47747f650`, 10 in Firefox and 8 in WebKit |
| The source of `47747f650` | 4: the `slot` between none and an empty one |
| The tab doesn't announce that its `slot` moved it | 6: the bar with a drawn tab in either direction, and the two scrollable bars |
| The tab's motion goes on when its `slot` moves it | 6: another bar in either direction, and another slot of the same bar |
| A `slot` that leaves the tab in its slot ends the motion | 4: the `slot` between none and an empty one |
| The tab does nothing when it goes to the slot without a name | 4 in Chromium and Firefox: the rows of `recheck-1`. 2 in WebKit, which ends the motion by itself |
| The bar reacts to a tab that its slot no longer has | 2: the plain element |
| The bar doesn't find the tabs that a forwarded slot passes on | 8, the guard among them |

## Limits

- **A page can move a tab without changing the tab's `slot`,** by the `name` or the `slot` of a `<slot>` that passes it on. The tab doesn't hear of that, so its new container still joins it at the `slotchange`. When the page selects it in the same task, the former bar ignores the selection, and the new one takes the tab as added selected: without a motion, and without scrolling to it. When the page selects it first, its motion isn't ended. This is read from the code and has no row. #1281 names only the tab's own `slot`.
- **A `slot` that moves a tab within one bar ends the motion that the tab has,** also when the tab keeps its place, as in a neighbouring slot. `RD-160`'s ruling asks for it, and `insertBefore` does the same.
- **Not read:** the other components that act on a report of their child, which #1281 leaves out too, Safari itself, the painted pixels, and the built files' size.
