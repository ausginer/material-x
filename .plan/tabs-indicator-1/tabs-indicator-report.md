# The tabs' indicator moves from the tab that a frame drew last (#1220)

Contract: [#1220](https://github.com/ausginer/material-x/issues/1220), revision 3, with [`repo:RD-160`](../decisions/RD-160.md) property 8 and its ruling of 2026-12-28. The base is `6e7add69e`. This is the second repair, by the [ruling](feature-proof-ruling.md) on the [feature proof](../reviews/tabs-indicator-1/feature-proof-claude.md) of the first, `a38d66492`.

## The repair

It is in [`TabsCore.ts`](../../packages/material-x/src/tabs/TabsCore.ts), at `65a539144`. `shown` is the item that the next motion starts from. A selection sets it as on `main`. When another item is selected without that, because it joined selected or the page deselected the former one, the container observes that item's indicator with a `ResizeObserver`. `shown` becomes that item in the observer's callback, once the indicator has a box.

- **Why an observer and not two frame callbacks:** its callback runs after a frame's callbacks and layout, just before the frame is drawn. So a selection in a frame's callback still starts at the first tab, and one right after the drawn frame starts at the added tab.
- **Why the indicator and its box:** in WebKit, the first frame after the join can lay the tab out without its sheet, and it then draws no line. A hidden tab has none either. The observer reports again when the indicator gets its box.
- **A tab has one more action for its container,** `observeIndicator`, in `utils.ts` and `TabCore.ts`.

**The bar's scroll has its own question again,** which item is selected now. It shares one search with the observer.

## Rows

Twelve rows for each element are in [`tabs-reduced-motion.browser.test.ts`](../../packages/material-x/tests/tabs/tabs-reduced-motion.browser.test.ts), in the group _mx-tabs indicator motion_, and one is in [`tabs.browser.test.ts`](../../packages/material-x/tests/tabs/tabs.browser.test.ts). They run in the three engines. The last two columns are for Chromium.

| Row | From | `TabsCore.ts` of `main` | Of `a38d66492` |
| --- | --- | --- | --- |
| **A frame has drawn the added tab,** and the page selects a third | #1220 | Fails | Passes |
| It deselects the first tab a frame after the append | #1220 | Fails | Passes |
| It selects the first tab again | #1220 | Fails | Passes |
| It deselects the first tab two frames before the append | This unit | Fails | Passes |
| The selected tab is inserted before the others | This unit | Fails | Passes |
| The first tab is removed, not deselected | This unit | Passes, a guard | Passes |
| **No frame has drawn the added tab:** deselect, append, select a third, in one task | #1220 | Passes | Fails |
| Append, deselect, select a third, in one task | #1220 | Passes | Fails |
| Deselect, insert before the others, select a third, in one task | #1220 | Passes | Fails |
| Deselect and append, and select a third in the next frame's callback | #1220 | Passes | Fails |
| The appended, selected tab is hidden | This unit | Passes | Fails |
| The appended tab is unselected | #1220 property 1 | Passes, a guard | Passes |
| The bar stays at its start when its last tab was deselected before `layout` becomes `scrollable` | This unit | Passes, a guard | Passes |

**The rows of the first set wait for the frame that draws the added tab's indicator,** and not for a number of frames, because in WebKit the first frame can draw the tab without it.

**The row in the next frame's callback adds the tab in a task of its own.** The fixture is ready in a frame's callback, and a tab that joins there is drawn by that same frame.

## Mutations, in Chromium

The three behavior files of the tabs, 141 rows. The numbers count both elements.

| `TabsCore.ts`                                      |       Failing rows |
| -------------------------------------------------- | -----------------: |
| Of `main`                                          |                 10 |
| Of `a38d66492`, the first repair                   |                 10 |
| `shown` becomes the added tab at a read            |                  6 |
| `shown` becomes the added tab at a report          |                  2 |
| A read doesn't observe the selected item           |                  8 |
| A report doesn't observe the selected item         |                  2 |
| One frame callback in place of the observer        |                  4 |
| Two frame callbacks in place of the observer       |                 10 |
| An indicator without a box counts                  | 2, and 2 in WebKit |
| A read keeps a `shown` that has left the bar       |                  2 |
| A read drops an unselected `shown`                 |                  8 |
| The scroll reads a `shown` that isn't selected     |                  2 |
| The scroll reads `shown` alone, without the search |              **0** |

**The last one survives.** The container's observer is made before the scroll's, so in a frame that draws the added tab it has set `shown` before the scroll reads it. Without the search, the scroll would depend on that order. The ruling asks for the search, and it costs no code of its own.

## The first tab that a page adds, in WebKit

WebKit leaves only the first tab that a page adds without its sheet, so each reading is a page of its own ([readings](checks/next-motion-drawn-frame.txt)).

|  | Pages | Motions lost |
| --- | --: | --: |
| The first repair, no frame between the join and the selection | 192 | 102 |
| This repair, no frame between them | 312 | 0 |
| This repair, one frame between them | 360 | 0 |
| This repair, two frames between them | 180 | 0 |
| This repair, the join in a task between two frames, the selection in the next frame's callback | 108 | 0 |

- **No frame between them:** each motion starts at the first tab.
- **One frame:** 281 start at the added tab and 79 at the first. In these, WebKit drew the tab without its indicator in that frame, so no frame had drawn the line there. In Chromium and Firefox, each starts at the added tab.
- **Two frames:** each starts at the added tab.

**The ruling's probe reads its case "frame" differently from its text.** The text says that the frame isn't drawn yet. The tab joins in a frame's callback there, so that frame draws it, and "frame" is after it.

## A case that the contract didn't name

The feature proof found it as `proof-1`, and the [ruling](feature-proof-ruling.md) settles it: a tab that the page adds and leaves before a frame. On `main` its motion starts at the first tab. The lost motion in WebKit came with the first repair and isn't on `main`. Only the missing box is there too ([readings](checks/appended-tab-box.txt)).

## Suites

The behavior rows and the visual contracts of the tabs, and eight shared files that use them: `roving-children`, `reduced-motion`, `forwarded-slots`, `forwarded-children`, `parent-child`, `parent-child-sequences`, `default-keywords` and `core/hidden`. At `65a539144`, one engine at a time:

| Engine   | Passed | Skipped by an engine condition | Failed |
| -------- | -----: | -----------------------------: | -----: |
| Chromium |   1124 |                              0 |      0 |
| Firefox  |   1111 |                             13 |      0 |
| WebKit   |   1106 |                             18 |      0 |

Format, lint and typecheck of the package are clean, and the legacy scan finds nothing. `main` was merged at `8325b2dff` after these runs, and the three behavior files of the tabs ran again in Chromium: 141 pass.

## Not run

- The other files of the package, which `verify` runs in Chromium.
- Safari itself, and the painted pixels.
- Why WebKit lays out the added tab without its sheet wasn't read.
