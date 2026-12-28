# The tabs' indicator moves from the tab that was selected last (#1220)

Contract: [#1220](https://github.com/ausginer/material-x/issues/1220), revision 2, with [`repo:RD-160`](../decisions/RD-160.md) property 8. The base is `6e7add69e`.

## The repair

It is in [`TabsCore.ts`](../../packages/material-x/src/tabs/TabsCore.ts) alone. `shown`, the item that the next motion starts from, is now the selected item whenever there is one, and otherwise the item that was selected last, while it is in the bar. The container updates it when it reads its items, when an item reports a change and when an item joins at the end.

**The bar's scroll reads `shown` too.** It used to look for the selected item itself when `shown` wasn't selected. `shown` is now that item, so the search is gone.

## Rows

Eight rows for each element are new in [`tabs-reduced-motion.browser.test.ts`](../../packages/material-x/tests/tabs/tabs-reduced-motion.browser.test.ts) and [`tabs.browser.test.ts`](../../packages/material-x/tests/tabs/tabs.browser.test.ts).

| Row | From | With `TabsCore.ts` of the base |
| --- | --- | --- |
| The page selects a third tab | #1220 | Fails in the three engines: starts at 84px, not at 726px |
| It deselects the first tab a frame later | #1220 | Fails in the three engines, the same |
| It selects the first tab again | #1220 | Fails in the three engines: no motion |
| The appended tab is unselected | #1220 property 1 | Passes in the three engines, a guard |
| The page selects a third tab in the task that appends | This unit | Fails in Chromium and Firefox: starts at 84px. It doesn't run in WebKit |
| The selected tab is inserted before the others | This unit | Fails in the three engines: starts at 244px, not at 86px |
| The first tab is removed, not deselected | This unit | Passes in the three engines, a guard |
| The bar stays at its start when its last tab was deselected before `layout` becomes `scrollable` | This unit | Passes in the three engines, a guard for the changed scroll line |

The last row is in `tabs.browser.test.ts`, and the others are in the group _mx-tabs indicator motion_.

## Mutations, in Chromium

| `TabsCore.ts` | What fails, for both elements where not said |
| --- | --- |
| A read changes `shown` only when it has left the bar, as at the base | The tab inserted before the others |
| A read keeps a `shown` that has left the bar | The removed first tab |
| A report doesn't update `shown` | The first tab deselected a frame later, and #1214's row for an appended tab and a changed layout |
| A join doesn't update `shown` | The selection in the same task |
| `shown` is forgotten when no item is selected | 11 rows, the guard among them |
| A read drops an unselected `shown` | The guard |
| The scroll reads a `shown` that isn't selected | The bar that stays at its start |
| Of two selected items, the first counts and not the last | **Nothing.** The two differ only while a page keeps two items selected, which `repo:RD-160` property 3 rules out |

## A case that the contract doesn't name

**The page appends the selected tab and selects a third in the same task.** The motion then starts at the appended tab, by the words of property 8, although no frame has drawn that tab. At the base it starts at the first tab.

**In WebKit it can have no motion instead.** In the task that appends a tab, WebKit sometimes lays it out without its style sheet, so its indicator has no box, and the container draws the next indicator in place, as for any tab without a box. The probe read it in 1 or 2 of 40 rounds for `mx-tabs` and in none for `mx-link-tabs`, with `TabsCore.ts` of the base too, and never a frame later ([readings](checks/appended-tab-box.txt), [probe](probes/appended-tab-box.browser.test.ts.txt)). The row failed in 2 of 5 runs of its file there, so it doesn't run in WebKit. Why WebKit does so wasn't read.

## Suites

The behavior rows of the tabs, and eight shared files that use them: `roving-children`, `reduced-motion`, `forwarded-slots`, `forwarded-children`, `parent-child`, `parent-child-sequences`, `default-keywords` and `core/hidden`. One engine at a time:

| Engine | Behavior, passed | Skipped by an engine condition | Visual contracts of the tabs, passed |
| --- | --- | --- | --- |
| Chromium | 1025 | 0 | 89 |
| Firefox | 1012 | 13 | 89 |
| WebKit | 1005 | 20 | 89 |

Format, lint and typecheck of the package are clean, and the legacy scan finds nothing.

## Not run

- The other files of the package, which `verify` runs in Chromium.
- Safari itself, and the painted pixels.
