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

## After the feature proof

**Amended 2026-12-30 by the architect, at `8d5735707`,** on the coordinator's task after [the feature proof](../reviews/sheet-tabs-m3-1/feature-proof-claude.md). `RD-291` gains properties 6 and 7, and `RD-290` rewrites properties 3 and 5. #1336 and #1337, older than the unit, are repaired here, because they change images that the unit records again.

| Finding | Answer |
| --- | --- |
| `reviewer-1` | The implementer's. Each site row that states a sheet's height with the handle states the new one |
| `reviewer-2` | `RD-291` property 7. The cause is the tab's odd height: centred in 47px or 63px, a content of an even height starts at half a pixel |
| `reviewer-3` | `RD-95` property 1 holds for a tab, and the code changes: `RD-291` property 6 |
| `reviewer-4` | `RD-290` property 5, for the page |
| `reviewer-5` | `RD-291`'s first reason stands on the figure, and names the sentence that disagrees |
| `reviewer-6` | #1336 |
| `reviewer-7` | #1337. The figure gives the vertical place, not T10 |

**The approach for properties 6 and 7.** The tab keeps its box of 47px or 63px, so its outline, state layer and indicator stay above the divider as they are. An area of the native element with no paint, as the sheet's handle has, reaches over the divider. The content takes the divider's thickness above it, so that it is centred where the bar's whole height centres it. The forced colors' border isn't in the bar's padding box, and a scrollable bar clips at that box. So in forced colors the area must still reach the bar's last pixel, and the bar must still have nothing to scroll in its block axis.

| Row | Property | Witness |
| --- | --- | --- |
| **T4.** A press at a tab's inline centre on the bar's last pixel clicks that tab, and a press on the pixel below the bar doesn't. This holds in `mx-tabs` and `mx-link-tabs`, for primary and secondary tabs, fixed and scrollable, and in forced colors. A scrollable bar's `scrollHeight` is its `clientHeight`, in forced colors too | `RD-291` 6 | Without the area; the area 1px taller |
| **T5.** In each variant, the content starts at the whole pixel that centres it in the bar's height: a label of one line 14px below the bar's top edge, a badge after it 16px below it, and on a primary tab with an icon and a label, the icon 10px below it | `RD-291` 7 | The content centred in the tab's box |

- **The page's advice** (`RD-290` property 5) is checked with the review's [probe](../reviews/sheet-tabs-m3-1/probes/columns-and-sheet.browser.test.ts.txt), recorded in `checks/`: with the advice's margin and `top: 12px`, a press 1px below the sticky button's top edge clicks the button at `scrollTop` 0 and 100.
- **The images.** The proposal is recorded again after these repairs. The tabs' nine images can change, by property 7, #1336 and #1337, and the baselines pass reads them again. The sheet's five don't change.

### Result of the repairs

**Implemented on this branch,** on `ec126313b`. The approach held. The [output](checks/after-feature-proof.txt) has the rows, the witnesses and the readings.

- **Property 6.** The tab's native element has an area below its box, over the bar's last pixel. In forced colors the bar draws the line as a background in `CanvasText`, on `Canvas`, and no longer as a border: a scrollable bar clips at its padding box, so a tab can't take presses on a border. What a page sets on the part `bar` still changes neither color there, as before. **That sentence is wrong** for a system color, a transparent bar and an opt-out, which had an effect before, and a page's `background` stretches the line: see _After the recheck_.
- **Property 7.** The tab has the divider's thickness as room above its content. A tab whose content is taller than its least height, such as one with an icon and a label of two lines, is 1px taller for it.
- **#1336 and #1337.** V4 defines its color and reads the bar's before the image. A large badge on a stacked icon starts at the icon's top. A small badge doesn't move, because its height is the overlap, so its rows can't fail with the old place.
- **Rows:** the nine behavior and spec files pass in the three engines: 518 rows in Chromium, 506 in Firefox and 486 in WebKit, and the rest are skipped by their own conditions.
- **The site:** the three CC13 rows of the bottom sheet's height expect 498px and pass in Chromium against a fresh build, with the code card's rows, 36 in all. The code card's bar in forced colors wasn't read.

## After the recheck

**Amended 2026-12-31 by the architect, at `2ec18cd37`,** on the coordinator's task after [the recheck](../reviews/sheet-tabs-m3-1/feature-proof-recheck-claude.md). `RD-291` gains property 8: in forced colors the page keeps the bar's background as forced colors give it, and the divider stays the bar's, whatever the page sets on the part `bar`.

| Finding | Answer |
| --- | --- |
| `reviewer-8` | `RD-291` property 8, by the same repair as `reviewer-9` |
| `reviewer-9` | The bar follows the page again, as at `ec126313b`: `RD-291` property 8. The loss isn't accepted, because no property needs it |
| `reviewer-10` | The implementer's: row T6's label |
| `reviewer-11` | Not put to the architect. It asks for #1337's text to change, not the code |
| The bar of 72px | Right: `RD-291`'s reason for a taller tab. Material's page allows the second line and measures no height for it, and properties 3, 4 and 7 give 72px |

**The form.** In forced colors the divider is a box of its own, and no longer the bar's background. The bar has no `forced-color-adjust` and no `!important`, so forced colors treat its background as any element's. A border of that box, or a color that forced colors keep, draws the line in `CanvasText`. The box takes no press, so property 6's area below each tab is still under the pointer, and it gives the bar nothing to scroll. Outside forced colors nothing changes, so the code card still hides the line with `background-image: none`. Where the box is, and what draws it, is the implementer's. One condition holds against the recheck's own form: a box that sticks to the scrolled area's visible width leaves the line out of the page's padding, which `tabs.mdx` advises for a scrollable bar, and so fails property 3. The line must reach the bar's padding edges. The shorthand form is rejected in `RD-291`, because it keeps `reviewer-9`.

| Row | Property | Witness |
| --- | --- | --- |
| **T6.** In forced colors, a bar with a selected tab, for each style of the page: none; on the part `bar`, `background: red`, `background: transparent`, `background-color: Highlight`, `border-block-end: 0`, and `forced-color-adjust: none` with `background-color: red`; on the host, `--md-tabs-container-color: transparent` with `background-color: Highlight`, and `forced-color-adjust: none`; and `padding-inline-start: 52px` on a scrollable bar's part. The bar is 48px. Its last pixel is `CanvasText` at both ends, the padding included, and the pixel above it is the bar's background. That background is `Canvas` with no style, with `red`, with `transparent` and with `border-block-end: 0`; it is `Highlight` with `Highlight` and with the transparent container on `Highlight`; it is red with the part out; and it is the variant's container color with the host out. An unselected label is `CanvasText`, except with the part or the host out, where it is the tab's own color | `RD-291` 8, 3, 5 | The sheet of `2ec18cd37`; one `background` shorthand with `!important`; the line's box without the bar's padding; the tabs in the bar not forced |

- **T4 still holds** with the new form, in forced colors too, and so does the rest of the 37 rows that the recheck selects.
- **The comment in the bar's sheet** says what holds: no sentence says that the page's style on the part changes nothing in forced colors.
- **The images.** The repair should change none of #1331's 14. Its two forced-colors images, `tabs-placement-forced-colors` and `link-tabs-section-bar-forced-colors`, have no style on the part `bar`, so their bar is `Canvas`, its line `CanvasText` on its last pixel across its whole width, and its tabs forced, as now. If one differs, the implementer finds why before it is recorded again.

### Result of the repair after the recheck

**Implemented on this branch,** on `138890210`. The approach held. The [output](checks/after-recheck.txt) has the rows, the witnesses and the images' hashes.

- **The form.** In forced colors the line is the bar's `::after`, on the bar's last pixel, with a border image in `CanvasText`. The bar gets `position: relative` there and nothing else, and its tabs need no rule of their own. The box alone has `forced-color-adjust: none`, because Firefox removes a border image's gradient in forced colors.
- **A scrollable bar.** The box is as wide as the bar and scrolls with the tabs. Its image reaches 100000px past the box at each inline end, and the bar clips it. So the line reaches the bar's padding edges at every scroll position, and the bar has nothing more to scroll.
- **T6** reads the last two pixels at both ends of the bar, at the start and at the end of its scroll. Each of its four witnesses fails it, in Chromium and Firefox. So do three other mutations: the image kept inside the box, the bar not positioned and, in Firefox, the box forced. A box that takes presses fails T4.
- **Rows:** the five behavior and spec files of the tabs pass in the three engines, with the rows that the recheck selected among them. WebKit skips the forced-colors rows.
- **Images:** the two forced-colors images are the same, byte for byte, with the sheet of `2ec18cd37` and with this one, both drawn on this machine. The sheet changes nothing outside forced colors, so #1331 stands.
- **Not read:** the site's code card in forced colors with this sheet.

## After the second recheck

**Amended 2026-12-31 by the architect, at `6edd32abc`,** on the coordinator's task after [the second recheck](../reviews/sheet-tabs-m3-1/feature-proof-recheck-2-claude.md). `RD-291` extends property 5 and rewrites the second half of property 8. The [readings](checks/after-recheck-2.txt) are from two probes in `checks/`, for the [zoom](checks/line-zoom.browser.test.ts.txt) and for a [page's styles](checks/line-page-styles.browser.test.ts.txt).

| Finding | Answer |
| --- | --- |
| `reviewer-12`, `overflow: visible` | Property 8 says less: this style is outside it, on a scrollable bar. A page that wraps the bar needs only `flex-wrap: wrap`, and the line is then right, read in Chromium and Firefox |
| `reviewer-12`, `position: static` | The code changes: property 8 |
| `reviewer-12`, a `::after` of the page's own | The code changes: property 8. It is worse than the finding says. On a scrollable bar the page's box takes the line's fill and reach, so a fade as tall as the bar paints the whole bar in `CanvasText`, and no label can be read |
| `reviewer-13` | This unit's, and the code changes: property 5. Before the unit, the line in forced colors was a border, which every position has. The same loss in Firefox outside forced colors is older than the unit, and is #1353 |
| `reviewer-14` | The implementer's: T6 gains a scrolled bar right to left |

**The form.** The divider stays a box of its own in forced colors, with the reach that it has now. Three things about it change, and the implementer designs them:

- **The page can't style the box.** An element of the component's own in the bar does that, and a pseudo-element doesn't. It is displayed only in forced colors, and isn't in the accessibility tree.
- **The box is never thinner than one pixel of the screen, and never thinner than the room that the bar leaves for it.** A border inside a box of the divider's thickness does that. The border alone doesn't: see `RD-291`, _Rejected_.
- **The bar is the box's containing block whatever `position` the page sets.** `contain: layout` on the bar in forced colors does that, in place of `position: relative`.

The probes read a form with these three. Every row of T4 and T6 in forced colors passes with it in Chromium and Firefox, and the line is right with every style and at every zoom that they read, except `overflow: visible`.

| Row | Property | Witness |
| --- | --- | --- |
| **T6** gains these cases: a scrollable bar right to left, at the start and at the end of its scroll; `position: static` on the part; and, on a scrollable bar, a `::after` of the page's own that is as tall as the bar and 24px wide at its end. For the last one, the row also reads the bar outside the page's box and above its last pixel as it is without that box | `RD-291` 3, 8 | The image past the right end only; the bar positioned with `relative`; the line on `::after` |
| **T7.** In forced colors, at a `zoom` of 0.5, 0.9 and 1.25, for a fixed and a scrollable bar, at ten positions 0.1px apart: the line is drawn, and the pixel above it at the indicator's centre is the indicator's | `RD-291` 4, 5 | The sheet of `c20e5577d`; the border without the divider's thickness as the box's size |

- **The images.** None changes. At a zoom of 1, sixteen pictures of the tabs have the same hash with the new form as with the sheet of `6edd32abc`, in forced colors and outside them, in both engines. #1331 stands, and can merge before this repair.
- **The comment in the bar's sheet** says why the box is an element, and why it has a border.
- **The description of #1329** says that the bar draws the line in forced colors as a background. It has been wrong since `c20e5577d`, and the implementer corrects it.

**The merge of `main`,** at `8259bc0b1`, has one conflict, in `tests/tabs/tabs.fixtures.ts`. This branch and #1326 each add their own fixtures at the same place, after `createTabs`:

- **Both blocks stay whole:** `DividerPresses`, `pressDivider` and `DIVIDER_OPTIONS` from this branch, and `SlottedBars` and `createSlottedBars` from `main`. The imports merge by themselves, and both sides' are needed: `commands` and `createWrapper`.
- **Nothing in the sources conflicts.** #1326 changes how a tab joins its bar, and this unit changes the styles. The new element goes into the templates, which #1326 doesn't change.
- **The rows to run on the merge, in Chromium:** the behavior and spec files of the tabs and of the bottom sheet, the node project of `packages/material-x`, the file that runs axe, and the site's rows for the bottom sheet's height and for the code card, because `main` also changed `packages/site/tests/rows/components.node.test.ts`. Then the package's typecheck and lint.

### Result of the repair after the second recheck

**Implemented on this branch,** on the merge of `origin/main` at `1d0c92426`. The approach held. The [output](checks/after-recheck-2-repair.txt) has the rows, the witnesses and the images' hashes.

- **The merge** had the one conflict that this section describes, although `main` had one commit more. Both blocks of the fixtures stay whole.
- **The form.** The bar's template, in `mx-tabs` and `mx-link-tabs`, has an element for the line after the slot. It is `aria-hidden` and is displayed only in forced colors. Its box is as tall as the divider's thickness, with a border of that thickness inside it. The border image of the earlier form fills the box and its border, and reaches past both ends on a scrollable bar. `contain: layout` on the bar places it.
- **T6** gains its three cases. A row of its own compares the bar beside the page's box with the bar without that box, and reports the rows of pixels that differ. The line on `::after` fails both.
- **T7** reads the bar's right end for the line, and the indicator's center for the pixel above it. In Chromium, a fixed bar never lost its line, so the sheet of `c20e5577d` fails that layout's rows only in Firefox. The rows ran in both engines for that reason.
- **One more witness for T7:** the box's size without the border fails the zooms below 1. A box that takes presses still fails T4.
- **Images:** none changes. The 16 pictures at a zoom of 1 have the hashes of `after-recheck-2.txt` in both engines, and the two forced-colors images those of `after-recheck.txt`.
- **Runs in Chromium:** the plan's list passes, and the site's rows too, after one of them ran again. It reads a frame of a page that loads in parts, and failed while another session loaded the machine.
- **Not read:** WebKit, which skips the forced-colors rows, and the site's code card in forced colors with this sheet.

## After the third recheck

**Amended 2027-01-01 by the architect, at `fe71120cd`,** on the coordinator's task after [the third recheck](../reviews/sheet-tabs-m3-1/feature-proof-recheck-3-claude.md). `RD-291` extends property 5 to the page around the tabs, and property 8 gives up `position: static` on the part. The [readings](checks/after-recheck-3.txt) are from [one probe](checks/line-placement.browser.test.ts.txt), in Chromium and Firefox.

| Finding | Answer |
| --- | --- |
| `reviewer-15` | Right, and the plan's choice of `contain: layout` caused it. The bar goes back to `position: relative`, and the case that the containment was for is given up and named |
| `reviewer-16` | The implementer's. The comment says why the line is a border image: the image can reach beyond its box and gives the bar nothing to scroll |

**Why the case is given up, and not repaired once more.** The containment was there only for `position: static` on the part `bar`. The plan's reason for that case was a page that undoes its own `sticky`, and it doesn't hold: `sticky` on the part never keeps the bar in view, in either engine, because the host is as tall as the bar. We know no other page that writes it. Three other ways to cover it were weighed:

| On the bar in forced colors | The page around the tabs | The line with `position: static` |
| --- | --- | --- |
| `position: relative` | The same as outside forced colors in every reading | Not under the tabs, but at the bottom of the nearest positioned box |
| `contain: layout` | The baseline, the page's scroll and a fixed box in a tab change | Right |
| `will-change: transform`, which the recheck read | A fixed box in a tab changes | Right, until the page sets its own `will-change` |
| `will-change: position` | The same in every reading, but the bar becomes a stacking context | Right, until the page sets its own `will-change` |

**The rest of property 8 stays.** Each other case that it covers holds with the form that the branch has, and none needs code of its own beyond that form: the element in place of a pseudo-element, the border inside the box, and the image's reach.

**What the implementer does:**

1. In forced colors, the bar is `position: relative` and has no `contain`. This replaces the third point of _The form_ in _After the second recheck_. The line's element and its styles don't change.
2. The sheet's two comments: `reviewer-16`, and the one on the containment, which goes with it.
3. T6 loses its case `position: static`, and its witness _"the bar positioned with `relative`"_ with it. T8 is added.
4. The description of #1329: `position` leaves the list of a page's styles that don't change the line, `position: static` joins the style that it names as outside, and the code card in forced colors is no longer unchecked, because the third recheck read it.

| Row | Property | Witness |
| --- | --- | --- |
| **T8.** The same readings outside forced colors and in them, for a fixed bar: how far a title is from the tabs' top edge, in a flex row with `align-items: baseline`; and how far a page's own 300px box with `overflow: auto` scrolls, with four tabs that the page makes 150px wide. Outside forced colors the second one is more than 0 | `RD-291` 5 | `contain: layout` on the bar |

- **Checked with the source as it will be:** with `position: relative` in place of the containment, `tabs-reduced-motion.browser.test.ts` and `tabs.browser.test.ts` pass in Chromium and Firefox, except T6's case `position: static`. So T4, T7 and the rest of T6 don't need the containment.
- **The fixed box in a tab has no row.** It rejects `will-change: transform`, and the probe shows it.
- **The images.** None should change, because the line has the same box and the same paint. The implementer confirms it for the two forced-colors images by their hashes.
- **The merge of `main`:** at `123f97c75` it has no conflict, and `main` changes nothing of the tabs. Since #1333, `static` type-checks the examples in JSDoc. The implementer merges `main` before the last run.
- **The runs, in Chromium:** the behavior and spec files of the tabs, then the package's typecheck and lint. T8 and its witness also run in Firefox, because the repair answers a finding in both.

### Result of the repair after the third recheck

**Implemented on this branch,** on the merge of `origin/main` at `123f97c75`, which had no conflict. The approach held. The [output](checks/after-recheck-3-repair.txt) has the rows, the witness and the images' hashes.

- **The form.** In forced colors the bar is `position: relative` and has no `contain`. The line's element and its styles are as they were.
- **The comments.** The one on the containment is gone. The one on the line says why it is a border image, apart from what the image fills (`reviewer-16`).
- **T6** has no case `position: static`. **T8** is two rows, one for the title and one for the page's box. `contain: layout` on the bar fails both, in Chromium and Firefox.
- **Images:** the two forced-colors images have the hashes of `after-recheck.txt`, so none changes.
- **Runs:** the five behavior and spec files of the tabs pass in Chromium, and the forced-colors rows in Firefox too. The package's typecheck and lint pass.
- **Not run here after the merge:** the bottom sheet's files, the site's rows and WebKit.

## Questions for the owner

None.
