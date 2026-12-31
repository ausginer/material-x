# The tabs' indicator and the bar's first position wait for the frame that draws the selected tab (#1233, #1234)

Contracts: [#1233](https://github.com/ausginer/material-x/issues/1233) and [#1234](https://github.com/ausginer/material-x/issues/1234), at revisions 2 and 3, with [`repo:RD-160`](../decisions/RD-160.md) property 8 and [`repo:RD-270`](../decisions/RD-270.md) properties 2 to 4, and their rulings of 2026-12-28 to 2026-12-30. Two older rows are repaired for [#1274](https://github.com/ausginer/material-x/issues/1274) at revision 0. The base is `f22b69630`. The first position is as the [ruling](feature-proof-ruling.md) on the [feature proof](../reviews/tabs-first-position-1/feature-proof-claude.md) asks, and `6262be76c` is the source that the feature proof read.

## The indicator (#1233)

The repair is in [`TabsCore.ts`](../../packages/material-x/src/tabs/TabsCore.ts). `shown` answered two questions, and each now has a variable:

- **`drawn` is the item whose indicator a frame drew last.** Only the `ResizeObserver` on the selected item's indicator sets it, once the indicator has a box. A selection doesn't set it, so an item that the page selects and leaves before a frame is never the start of a motion. Without a drawn item, the new indicator is drawn in its place, and a motion that it still has ends.
- **`latest` is the item that the page selected last.** It answers the bar's question, which tab is selected while two are. This is the answer that #1233's evidence asks for, now that the other variable can be empty.

**A prerendered container:** before its own root replaces the declarative one, it reads which element the markup has selected in the bar. That element counts as drawn when it joins, whenever its own module runs. No count of frames is needed.

## The first position (#1234)

The repair is in [`useBarScroll.ts`](../../packages/material-x/src/tabs/hooks/useBarScroll.ts). **Before its first frame, the bar doesn't move,** also when the page selects a tab. That is the first frame that draws the selected tab with its sheet: the bar waits while the tab has a box and its indicator has none. In that frame it decides once:

- **It shows the selected tab** when the page selected that tab, or when the bar is at its start. The container knows the first from `latest`, which is empty again once that tab has left the bar.
- **Otherwise it stays where it is,** because only the visitor or a script has moved it. After an upgrade, the bar first takes over the position of the declarative root, in the same frame.
- **It has no animation,** also where the page's bar scrolls smoothly.

So the bar has no position of its own to remember, and a tab that the page selected and left has no effect.

## Cases that the contracts don't name

#1233 now names cases 1, 4 and 5, and #1234 cases 2 and 3, as the [ruling](feature-proof-ruling.md#the-reports-five-cases) says. Cases 2 and 3 need no code of their own, because the bar doesn't move before its first frame.

1. **A prerendered container whose selected tab isn't the first.** When the page selects another tab in the task of the upgrade, `main` has no motion, for both elements in the three engines. #1233 reads this case only for the first tab. `RD-160`'s ruling covers it, and it is repaired.
2. **The page selects a tab, leaves it and appends a selected one, in one task, before the first position.** On `main` the bar stays at the tab that the page left. `RD-270`'s ruling of 2026-12-29 covers it, and it is repaired.
3. **The smooth scroll in WebKit,** above. `RD-270` property 2 covers it, and it is repaired.
4. **The drawn tab is hidden, and the page selects two tabs in one task.** On `main` the motion starts at the first of the two, which nobody saw. It is repaired.
5. **The page removes the former tab and selects one that is still in its own motion,** after the container has read the removal. On `main` that motion went on. It is repaired.

## Rows

Fifty rows are new, 193 in the three files. All but the two of _a former tab without a box_ are for each element.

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
| A tab left in the task that appends a selected one | #1234, case 2 | Fails |
| A tab removed in the task that appends a selected one | #1234, `proof-4` | Fails |
| The last tab selected, and all replaced by fewer | #1234, `proof-2` | Fails |
| A scrolled bar, and a tab in view left in the task that appends a selected one | #1234, `proof-1` | Passes |
| The same with a tab out of view | #1234 | Fails |
| A scrolled bar, and a selected tab without its sheets for a frame | #1234 | Fails |
| An upgrade of a scrolled bar, and a tab in view replaced by a selected one | #1234, `proof-1` | Passes |
| A first selection in a bar that scrolls smoothly | #1234, case 3 | Fails in WebKit alone |
| A later selection in a bar that scrolls smoothly | This unit | Not run there |
| An upgrade of a scrolled bar without a selected tab, scrolled again, and a selected tab appended | #1234, `recheck-1` | Passes, as #1234 says |
| A hidden tab selected, and shown after a frame | #1234, `recheck-1` | Passes, as #1234 says |
| A hidden, selected tab appended, and shown after a frame | #1234, `recheck-1` | Passes, as #1234 says |

On `6262be76c`, four of them fail, for each element: the fewer tabs, the two of a scrolled bar with a tab that the page left, and the upgrade. The others pass, as #1234 says.

**The row of `proof-3`,** a tab left in the task that appends a selected one, now reads the first frame that has the tab's sheet, through `indicatorLaidOut()` in [`tabs.fixtures.ts`](../../packages/material-x/tests/tabs/tabs.fixtures.ts). So does every other row of the group _the first frame of a scrollable_ that reads the first frame of a selected tab. One of them waited for a later task, because #1234 said that a tab isn't hit there. The wait is gone.

**Older rows that changed.** Their fixture now waits until a frame has drawn the selected tab, through `createDrawnTabs()` in [`tabs-reduced-motion.browser.test.ts`](../../packages/material-x/tests/tabs/tabs-reduced-motion.browser.test.ts). `createTabs()` itself didn't change, because the rows of the first frame need it as it is. Two rows also wait for a frame after each of their selections, because they read a motion that starts at a tab in its own motion, and the visitor must have seen that tab:

- _should move it from the former tab when the page selects a tab again during its own motion_;
- _should draw the indicator in place when the page removes the former tab and selects a tab again during its own motion_.

**The two rows of #1274** no longer read a motion after a frame that can come late:

- _should move the indicator from the former tab's place and width in expressive.fast-spatial's duration_ takes the motion in the task of the selection.
- _should move it again when the page selects another tab during the motion_ holds the first motion halfway until the second selection, and reads the second motion in that selection's task.

With each `nextFrame()` 500ms late, their file passes in WebKit: 72 rows, and 5 that the engine skips ([readings](checks/late-frames.txt)). Both failed there [before](checks/recheck-ruling-late-frames.txt).

## Mutations

In Chromium, unless the table names an engine, with 187 rows at `3184ed68e` ([readings](checks/mutations.txt), [script](probes/mutate.mjs)). The last four ran with 193 rows, on the source and the rows of `b96519667`. So did `6262be76c` and _the bar doesn't take over the declarative root's position_ again, with the same counts, because their row on an upgrade now shares its fixture with a new one.

| Mutation | Failing rows |
| --- | --: |
| The source of `f22b69630` | 26, also in Firefox, and 28 in WebKit |
| The source of `6262be76c` | 8 in each engine |
| The markup's item doesn't count as drawn, so only frames since the upgrade do | 4 |
| An item that joins at the end isn't compared with the markup's | 2 |
| The observer isn't disconnected before it observes again | 5 |
| No drawn item: the indicator is left as it is | 1 |
| A selection counts as drawn when the bar has a drawn item | 3 |
| A selection always counts as drawn | 5 |
| The drawn item moves from itself when it is selected again | 2 |
| A read keeps a `drawn` that has left the bar | 2 |
| A read keeps a `latest` that has left the bar, which is `proof-4` | 2 |
| A tab without its sheet has a box for the bar | 6 |
| The indicator's frame gives the bar no position | 6 |
| An indicator without a box counts | 4 |
| The bar also moves before its first frame | 8 |
| The page's selection doesn't come before the visitor's place | 2 |
| No place is the visitor's | 8 |
| The bar doesn't take over the declarative root's position | 2 |
| The first position is animated | 4 |
| Every later selection scrolls at once | 2 |
| The bar takes over the declarative root's position in each frame | 2, the new row on an upgrade |
| A selection doesn't ask the bar for its first position | 2, the row of a hidden tab that is selected |
| A read of the items doesn't ask the bar for its first position | 2, the row of a hidden tab that is appended |
| A selection starts no motion | 43, both rows of #1274 among them |

## The merge with #1255

`8a1c16776` merges `main` at `cef71505a`, which has #1255 for [#1218](https://github.com/ausginer/material-x/issues/1218) at revision 3. The joined code follows [this unit's ruling](recheck-ruling.md#1255) and [#1255's](../release-update-1/recheck-ruling.md#the-merge-with-1241):

- **A motion starts only at `drawn`, and only while the slot still has it at the selection.** Otherwise the indicator gets no box, is drawn in its place, and a motion that it still has ends.
- **The first read in `moveIndicatorFrom` stays,** because WebKit needs it.
- **#1218's four rows stay,** and wait until a frame has drawn the selected tab.

**The slot's check took the witness of one line.** Without the line that forgets a `drawn` that has left the bar, two rows failed before the merge, and none did after it. The line still matters when the page removes the drawn tab and puts it back unselected: without it, the next motion starts there, although no tab had the line in between. By `RD-160`'s ruling on a bar whose drawn item the page removed, I read this as a selection without a motion, and the merge adds a row for it, for each element. It fails without the line. **The architect [ruled](recheck-3-ruling.md) on 2026-12-30** that the property holds, for another reason: the container has read its slot without the tab. Whether a frame had the line doesn't decide it.

The files pass in the three engines ([readings](checks/merge-1255.txt), [script](probes/merge-1255.mjs)):

| Files | Engine | Passed | Skipped by an engine condition |
| --- | --- | --: | --: |
| The tabs' three behavior files, before the new row | Chromium | 197 | 0 |
| The same | Firefox | 190 | 7 |
| The same | WebKit | 185 | 12 |
| `tests/tabs/`, before the new row | Chromium | 286 | 0 |
| The files of #1218's mutations, before the new row | Chromium | 150 | 0 |
| `tabs-reduced-motion`, with the new row | Chromium | 83 | 0 |
| The same | Firefox | 83 | 0 |
| The same | WebKit | 78 | 5 |

- **#1218's five mutations,** in Chromium, fail 2, 1, 2, 4 and 1 rows, the ones that #1218 names. Without the first read, one row fails in WebKit.
- **The mutations of the table above,** in Chromium, fail the same number of rows, with four exceptions. The two older sources also fail #1218's four rows, so 30 and 12, and the first fails 32 in WebKit. _No place is the visitor's_ fails 10, where it had 8 before the rows of `recheck-1`. _A read keeps a `drawn` that has left the bar_ fails none without the new row, and 2 with it.
- **With each `nextFrame()` 500ms late,** `tabs-reduced-motion` passes in WebKit: 76 rows, and 5 skipped, before the new row.

## Each case first in its page

The probes of #1228's reviews, unchanged, with one page for each reading ([readings](checks/pages.txt)). **They ran before the feature proof,** and weren't repeated on the bar's present code:

| Engine | Pages | Readings of a motion that are as the rulings say | Tabs that stay cut off |
| --- | --: | --: | --: |
| WebKit | 372 | 276 of 276 | 0 of 96 |
| Chromium | 62 | 46 of 46 | 0 of 16 |
| Firefox | 62 | 46 of 46 | 0 of 16 |

In 48 of WebKit's 96 pages, the first frame drew the tab without its sheet.

**A tab that the page appends and then selects in a frame's callback, in a bar that has its first position,** has its sheet at the selection in 48 WebKit pages of 48 ([probe](probes/select-appended.browser.test.ts.txt)). So `RD-270` property 1 needs no wait.

## WebKit's frame without the sheet

**The row of `proof-3`,** 160 times for each element in WebKit ([readings](checks/suites.txt), [probe](probes/row-first-sheet.browser.test.ts.txt)). The first frame had no sheet in 34 and in 89 of them. The former reading fails in each of these, and the present one passes in all 320.

**A case that isn't covered:** after such a frame, WebKit can draw no other until something asks for one. In a page that asks for none, the bar then stays at its start, with the selected tab out of view ([readings](checks/idle-page.txt)). The architect ruled that the bar asks for no frame, and [`RD-270`](../decisions/RD-270.md) names the case. The rows ask for frames themselves.

## Suites

([readings](checks/suites.txt))

| Files | Engine | Passed | Skipped by an engine condition | Failed |
| --- | --- | --: | --: | --: |
| The tabs' behavior files and visual contracts, and the shared files that use the tabs | Chromium | 1394 | 0 | 0 |
| The tabs' three behavior files, with the rows of `recheck-1` and #1274 | Chromium | 193 | 0 | 0 |
| The tabs' three behavior files, before those rows | Firefox | 180 | 7 | 0 |
| The same, in eight runs | WebKit | 175 | 12 | 0 |

The runs before the rows of `recheck-1` were at `3184ed68e`. In `src/`, only a comment in `TabsCore.ts` has changed since. Format, lint and typecheck of the package are clean, and the legacy scan finds nothing.

**Size:** `tabs/tabs` grows from 4211 to 4316 bytes, `tabs/link-tabs` from 3814 to 3956, and the complete package from 68043 to 68116. `tabs/tab` and `tabs/link-tab` lose 7 and 32.

## Not run

- The two rows of #1274 in Firefox with late frames.
- The size after the merge. The row that the merge adds passes on both sources before it, as the [recheck](../reviews/tabs-first-position-1/recheck-3-claude.md) read.
- The other files of the package and of the site, which `verify` runs in Chromium.
- The visual contracts and the shared files in Firefox and WebKit, and the site's rows of a scrolled bar, on the bar's present code.
- Safari itself, and the painted pixels.
- Why WebKit lays the tab out without its sheet wasn't read.
