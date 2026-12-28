# The tabs' indicator and the bar's first position wait for the frame that draws the selected tab (#1233, #1234)

Contracts: [#1233](https://github.com/ausginer/material-x/issues/1233) and [#1234](https://github.com/ausginer/material-x/issues/1234), both at revision 0, with [`repo:RD-160`](../decisions/RD-160.md) property 8 and its second ruling of 2026-12-28, and [`repo:RD-270`](../decisions/RD-270.md) properties 2 to 4 and their ruling of that day. The base is `f22b69630`.

## The indicator (#1233)

The repair is in [`TabsCore.ts`](../../packages/material-x/src/tabs/TabsCore.ts). `shown` answered two questions, and each now has a variable:

- **`drawn` is the item whose indicator a frame drew last.** Only the `ResizeObserver` on the selected item's indicator sets it, once the indicator has a box. A selection doesn't set it, so an item that the page selects and leaves before a frame is never the start of a motion. Without a drawn item, the new indicator is drawn in its place, and a motion that it still has ends.
- **`latest` is the item that the page selected last.** It answers the bar's question, which tab is selected while two are. This is the answer that #1233's evidence asks for, now that the other variable can be empty.

**A prerendered container:** before its own root replaces the declarative one, it reads which element the markup has selected in the bar. That element counts as drawn when it joins, whenever its own module runs. No count of frames is needed.

## The first position (#1234)

The repair is in [`useBarScroll.ts`](../../packages/material-x/src/tabs/hooks/useBarScroll.ts):

- **The bar waits** while the selected tab has a box and its indicator has none, which is a tab without its sheet. The observer of the indicator then gives the bar its position, in the frame that draws the tab with its sheet.
- **The bar keeps where it went itself** before its first position. At any other place, the visitor scrolled it, and it stays there. It used to take every place but the start for the visitor's.
- **A selection by the page before the first position scrolls at once,** also where the page's bar scrolls smoothly. In WebKit, the animation was still under way in the first frame, and the tab was cut off there.

## Cases that the contracts don't name

The architect may want each of these in a finding or a decision.

1. **A prerendered container whose selected tab isn't the first.** When the page selects another tab in the task of the upgrade, `main` has no motion, for both elements in the three engines. #1233 reads this case only for the first tab. `RD-160`'s ruling covers it, and it is repaired.
2. **The page selects a tab, leaves it and appends a selected one, in one task, before the first position.** On `main` the bar stays at the tab that the page left. `RD-270`'s ruling covers it with _"A position that the bar took before that frame isn't the visitor's"_, and it is repaired.
3. **The smooth scroll in WebKit,** above. `RD-270` property 2 covers it, and it is repaired.
4. **The drawn tab is hidden, and the page selects two tabs in one task.** On `main` the motion starts at the first of the two, which nobody saw. It is repaired.
5. **The page removes the former tab and selects one that is still in its own motion,** after the container has read the removal. On `main` that motion went on. It is repaired.

## Rows

Thirty-two rows are new, 175 in the three files. All but the two of _a former tab without a box_ are for each element.

| Row | From | On `f22b69630` |
| --- | --- | --- |
| A new container, left before a frame | #1233 | Fails |
| The selected tab replaced, and left before a frame | #1233 | Fails |
| None selected, then the first and the third in one task | #1233 | Fails |
| A new container that a frame has drawn | #1233 | Passes, as #1233 says |
| An upgrade with the first tab selected | #1233 | Passes, as #1233 says |
| An upgrade with the fourth tab selected | This unit, case 1 | Fails |
| The drawn tab moved to another container | This unit | Passes, a guard |
| Another tab and the drawn one again, in one task | This unit | Fails |
| A tab that the page selected, left and selected again | This unit | Passes, a guard |
| A hidden former tab, and two selections in one task | This unit, case 4 | Fails |
| A removed former tab, after the container's read | This unit, case 5 | Fails |
| A tab without its sheets for a frame | #1234 | Fails |
| The same, selected again without them | This unit | Fails |
| The same, and the visitor scrolls before the sheets | `RD-270` property 3 | Passes, a guard |
| A tab left in the task that appends a selected one | This unit, case 2 | Fails |
| A first selection in a bar that scrolls smoothly | This unit, case 3 | Fails in WebKit alone |
| A later selection in a bar that scrolls smoothly | This unit | Not run there |

**Older rows that changed.** Their fixture now waits until a frame has drawn the selected tab, through `createDrawnTabs()` in [`tabs-reduced-motion.browser.test.ts`](../../packages/material-x/tests/tabs/tabs-reduced-motion.browser.test.ts). `createTabs()` itself didn't change, because the rows of the first frame need it as it is. Two rows also wait for a frame after each of their selections, because they read a motion that starts at a tab in its own motion, and the visitor must have seen that tab:

- _should move it from the former tab when the page selects a tab again during its own motion_;
- _should draw the indicator in place when the page removes the former tab and selects a tab again during its own motion_.

## Mutations

In Chromium, unless the table names an engine ([readings](checks/mutations.txt)). The first group ran at `2c4676569` with 167 rows, and the second with 173 or 175.

| Mutation | Failing rows |
| --- | --: |
| The source of `f22b69630`, 173 rows | 18, and 20 in WebKit |
| The markup's item doesn't count as drawn, so only frames since the upgrade do | 4 |
| An item that joins at the end isn't compared with the markup's | 2 |
| The observer isn't disconnected before it observes again | 5 |
| No drawn item: the indicator is left as it is | 1 |
| A selection counts as drawn when the bar has a drawn item | 1 |
| A selection always counts as drawn | 3 |
| A tab without its sheet has a box for the bar | 4 |
| The indicator's frame gives the bar no position | 4 |
| An indicator without a box counts | 4 |
| A read keeps a `latest` that has left the bar | 2 |
| **The second group** |  |
| The drawn item moves from itself when it is selected again | 2 |
| A read keeps a `drawn` that has left the bar | 2 |
| The bar doesn't keep where it went itself | 2 |
| Every place is the bar's own | 2 |
| The first position is animated | 2 in WebKit |
| Every selection scrolls at once | 2 |

In the first group's run, four mutations failed nothing. Three of them are in the second group, with the rows that now catch them. The fourth, in which the observer didn't set `latest` too, showed code that nothing needs, and it is gone.

## Each case first in its page

The probes of #1228's reviews, unchanged, with one page for each reading ([readings](checks/pages.txt)):

| Engine | Pages | Readings of a motion that are as the rulings say | Tabs that stay cut off |
| --- | --: | --: | --: |
| WebKit | 372 | 276 of 276 | 0 of 96 |
| Chromium | 62 | 46 of 46 | 0 of 16 |
| Firefox | 62 | 46 of 46 | 0 of 16 |

In 48 of WebKit's 96 pages, the first frame drew the tab without its sheet.

**A tab that the page appends and then selects in a frame's callback, in a bar that has its first position,** has its sheet at the selection in 48 WebKit pages of 48 ([probe](probes/select-appended.browser.test.ts.txt)). So `RD-270` property 1 needs no wait.

## Suites

The tabs' behavior files and visual contracts, and the shared files that use the tabs ([readings](checks/suites.txt)):

| Engine   | Passed | Skipped by an engine condition | Failed |
| -------- | -----: | -----------------------------: | -----: |
| Chromium |   1382 |                              0 |      0 |
| Firefox  |   1191 |                            191 |      0 |
| WebKit   |   1186 |                            196 |      0 |

The site's six rows of a scrolled bar and rail before the upgrade pass in each engine. After these runs only a comment in `useBarScroll.ts` changed. Format, lint and typecheck of the package are clean, and the legacy scan finds nothing.

**Size:** `tabs/tabs` grows from 4211 to 4322 bytes, `tabs/link-tabs` from 3814 to 3945, and the complete package from 68043 to 68246. `tabs/tab` and `tabs/link-tab` lose 7 and 32.

## Not run

- The other files of the package and of the site, which `verify` runs in Chromium.
- Safari itself, and the painted pixels.
- Why WebKit lays the tab out without its sheet wasn't read.
