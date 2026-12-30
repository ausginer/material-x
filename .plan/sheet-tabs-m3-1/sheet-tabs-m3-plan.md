# The bottom sheet's handle and the tabs' line follow Material's change of 2026-12-17 — plan

**Planned 2026-12-30 by the architect, on `material-x/sheet-tabs-m3-1`,** from `origin/main` at `530e24e10`, for [#1301](https://github.com/ausginer/material-x/issues/1301). The owner said yes to both changes that day. The contract is [`repo:RD-290`](../decisions/RD-290.md) for the sheet and [`repo:RD-291`](../decisions/RD-291.md) for the tabs.

**One architect session does the whole unit** ([rule](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit)). Both changes are in `packages/material-x`, and each applies a solution that the package has:

| Change | The solution that exists | Its place |
| --- | --- | --- |
| The sheet's 48px target over the content | A target with no paint and no layout, inside the control's native button ([`repo:RD-95`](../decisions/RD-95.md)) | `src/core/styles/press-target/` |
| The line's own pixel | The bar draws the line and holds the tabs. In forced colors the line is already below the tabs | `src/tabs/styles/bar/main.styles.css` |

## Inputs

- [The comparison](https://github.com/ausginer/material-x/blob/repo/m3-changes-1/.plan/m3-changes-1/m3-changes-list.md), points 5 and 6, and its [readings](https://github.com/ausginer/material-x/blob/repo/m3-changes-1/.plan/m3-changes-1/checks/readings.md), on `repo/m3-changes-1`.
- Material's pages of 2026-12-17, on `repo/spec-rows-1` (#1286): `bottom-sheets.md`, _Measurements_ and _Touch target area_, and `tabs.md`, _Measurements_. I read the figures `specs-7` of the tabs and `accessibility-1` of the sheets again. `main` has the older copy, and this unit doesn't change it.
- `repo:RD-197` property 9, `repo:RD-160` property 7, `repo:RD-95`.

## The approach

**The sheet.** The handle's padding becomes 16px. The handle's button gets a target of its own that starts at the button's top edge and is 48px tall, outside the layout. The button is above the content, and the content's own layers stay inside the scroller, so that no `z-index` of the page's content comes over the target. The shared sheet `press-target` isn't used, because it centers its target (`RD-290`, _Rejected_). `useHeights` doesn't change: a press and a drag on the target are the button's.

**The tabs.** The bar keeps its background line, and leaves the line's thickness free below the tabs. Each tab's least height is the token's height less that thickness, which the container gives the tab with its other values. In forced colors a border replaces the background line, as now, and takes the same pixel in place of the free one.

## Rows and witnesses

| Row | Property | Witness |
| --- | --- | --- |
| **S1.** The visible part has 16px above and below it, and the content starts 36px below the sheet's top | `RD-290` 1 | The padding at 22px |
| **S2.** A press 47px below the sheet's top, on a slotted button, expands the sheet and doesn't click the button. The same with the button positioned, with a `z-index` | `RD-290` 2, 3 | Without the target; without the content's own stacking |
| **S3.** A press 49px below the top clicks the slotted button and doesn't change the height | `RD-290` 4 | A target of 52px |
| **S4.** Without `handle`, a press 1px below the top clicks the slotted button | `RD-290` 4 | The target drawn without `handle` |
| **S5.** A drag that starts 47px below the top moves the sheet's top edge | `RD-290` 2 | Without the target |
| **T1.** In each variant, the bar is the container height and the tab is that less the divider: with a label, with an icon and a label, and secondary with an icon | `RD-291` 1, 2 | The tab at the whole container height |
| **T2.** The bar's last pixel is the divider's color at both ends and under the indicator, and the pixel above it is the indicator's | `RD-291` 3, 4 | Without the free pixel |
| **T3.** In forced colors, the bar and the tab have the same heights, and the line is drawn | `RD-291` 5 | The free pixel kept beside the border |

The existing rows that state 22px, a 48px button box, a tab at the whole container height or an indicator at the bar's bottom change with the decisions. Any other row that fails is a fault of the unit.

**Images.** Five of the sheet's six change, all but the standard sheet, which has no handle, and all nine of the tabs' change. The pull request opens with `record-baselines`, and the owner merges the proposal.

## Documentation

- `bottom-sheet.mdx`: the handle's target, and the room above a control at the content's top (`RD-290` property 5).
- `tabs.mdx` states no height and no place of the line, so it doesn't change.
- The site's text on the handle, _"with a target 48px tall"_, stays true.

## What else is affected

- **The site's code card** hides the line with `background-image: none`, and that keeps working. The free pixel stays, so its indicator ends 1px above the snippet. The site isn't changed.
- **#1326** (`material-x/tabs-slot-move-1`) changes `TabsCore.ts` and `TabCore.ts`, which this unit doesn't. Either can merge first.

## Result

**Implemented on this branch.** The approach held, and the plan didn't change.

- **Rows:** the nine behavior and spec files of the two components pass in Chromium, 496 rows. So do the eleven package files that use a sheet or tabs, 1211 rows, and the project `node`, 640 rows. The other engines are for the review and the merge queue.
- **Witnesses:** each mutation of the table fails its row ([output](checks/witnesses.txt)).
- **Images:** I looked at the new drawing on this machine. Its text differs from the runner's, so a comparison here fails for every image, the standard sheet's included, and doesn't say which ones change. In forced colors the tabs' images get 1px shorter for each bar, because the border no longer adds to the bar's height.

**Not read:** the site's code card with the new bar. No site row was run here.

## Questions for the owner

None.
