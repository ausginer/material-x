# Recheck: the repairs after the feature proof of the sheet's handle and the tabs' line

**Reviewed 2026-12-31 by the reviewer,** [#1329](https://github.com/ausginer/material-x/pull/1329) for [#1301](https://github.com/ausginer/material-x/issues/1301), with [#1336](https://github.com/ausginer/material-x/issues/1336) r0 and [#1337](https://github.com/ausginer/material-x/issues/1337) r0.

- **Files read at:** `90e1dc3ca` on `material-x/sheet-tabs-m3-1`. The repair is the commits after `ec126313b`. The unit's base is `530e24e10`.
- **The contract:** [`repo:RD-290`](../../decisions/RD-290.md) and [`repo:RD-291`](../../decisions/RD-291.md) as amended, and _After the feature proof_ in the [plan](../../sheet-tabs-m3-1/sheet-tabs-m3-plan.md).
- **Evidence:** [readings and mutations](checks/recheck.txt), and the probes for the [bar](probes/recheck.browser.test.ts.txt) and the [site's code card](probes/recheck-card.ts.txt).

## Verdict

**Not accepted yet.** The seven findings of the [feature proof](feature-proof-claude.md) are repaired. The new drawing of the bar in forced colors brings two faults:

- A page that gives the part `bar` a `background` gets a bar filled with the text's color, and its labels can't be read (`reviewer-8`).
- A page's own system colors, a transparent bar and an opt-out from forced colors no longer have an effect, although the record says that nothing changed there (`reviewer-9`). This one is the architect's.

**The owner can merge #1331.** Its 14 images are right, and no row in them has a page's style on the part `bar`. If a repair changes a forced-colors image, that image is recorded again.

| Finding | Tier | Claim | Blocks |
| --- | --- | --- | --- |
| `reviewer-8` | A | In forced colors, a page's `background` on the part `bar` hides the labels | Yes |
| `reviewer-9` | A | In forced colors, a page can no longer set the bar's color or opt out, and the record says "as before" | Until answered |
| `reviewer-10` | B | No row fails when the slotted tabs aren't forced | No |
| `reviewer-11` | C | #1337 asks for a witness that can't exist for a small badge | No |

## Findings

### reviewer-8 (A): a page's `background` on the bar hides the labels in forced colors

- **Current behavior / contract:** with `mx-tabs::part(bar) { background: red }` and forced colors, the whole bar is `CanvasText`, and so are the labels. The same happens with `background: transparent` and with `background-size: auto`. `bar/main.styles.css:46-47` protects the color and the image of the background with `!important`, but not its size, place and repetition. The shorthand resets those three, so the 1px line fills the bar.
- **Why it is a problem:** no label can be read, in the mode that exists for reading. `background` is the usual way to color a part. The comment above the rule says that _"what the page sets on the part doesn't change the two"_, and that is false.
- **Evidence:** the pixels in Chromium and Firefox: black labels on a black bar. At `ec126313b` and at `530e24e10` the same page has a bar in the system's background and a line. The new row sets `background-color` and `background-image` alone, so it passes. The agent `comments` found the false sentence, and I read the component.
- **Required property:** in forced colors, no background that a page sets on the part `bar` changes the line's size or place or hides the labels. A row sets the shorthand.

### reviewer-9 (A, for the architect): a page can't set the bar's color or opt out in forced colors

- **Current behavior / contract:** forced colors keep a system color that a page chooses, and they keep a transparent background. A page can also opt out with `forced-color-adjust: none`. At `ec126313b` the bar followed all three. Now it doesn't:

| The page's style | Before the repair | Now |
| --- | --- | --- |
| `background-color: Highlight` on the part | `Highlight` | `Canvas` |
| `--md-tabs-container-color: transparent`, on a host in `Highlight` | `Highlight` shows through | `Canvas` |
| `forced-color-adjust: none` on the part, with a red background | red | `Canvas` |
| `forced-color-adjust: none` on the host | the page's colors | `Canvas`, and the tabs are forced again |

- **Why it is a problem:** a page that is written for forced colors loses its styles, and its own `!important` doesn't bring them back. The plan says _"What a page sets on the part `bar` still changes neither color there, as before"_, and the comment says _"As under forced colors"_. Both are wrong for a system color, so nobody has decided to accept this cost.
- **Evidence:** each case in Chromium and Firefox, at `530e24e10`, `ec126313b` and the head.
- **Required property:** the bar follows the page in these cases as it did, or `RD-291` names the loss and the reason. The comment and the plan say what holds.

### reviewer-10 (B): no row fails when the slotted tabs aren't forced

- **Current behavior / contract:** `.bar > slot { forced-color-adjust: auto }` returns the tabs to forced colors. Without it, the 37 rows on the divider, the content, the badge and forced colors all pass.
- **Why it is a problem:** the rule holds the labels' contrast. Without it, an unselected label is `rgb(68, 72, 61)` and not `CanvasText`. A later change can remove the rule unseen.
- **Evidence:** the mutation survives in Chromium and Firefox. The label's color is read in Chromium.
- **Required property:** a row fails when a tab in the bar isn't forced.

### reviewer-11 (C, on the issue): #1337's witness can't exist for a small badge

- **Current behavior / contract:** #1337 asks for a row for each size _"which fails with the place that the badge has at `8d5735707`"_. A small badge is 6px tall, and the overlap is 6px. Its bottom edge 6px below the icon's top therefore puts its top edge level with the icon's. The old place and the new one are the same.
- **Evidence:** the implementer's reason is right. The rows for a small badge still test something: with the badge 2px higher, they fail in the three engines.
- **Required property:** the issue asks for that witness for the large badge alone.

## The coordinator's questions

- **Is there a simpler form?** I found none that is simpler and keeps everything. I ran two others in Chromium and Firefox, and both pass the 37 rows:
  - One `background` shorthand with one `!important`. It is shorter and has no `reviewer-8`, but `reviewer-9` stays.
  - A box of its own for the line, which sticks to the bar's visible width. It needs no `!important` and no `forced-color-adjust`, and has neither finding. It is longer, and it leaves the line out of the 52px of padding that `tabs.mdx` advises for a scrollable bar.
- **What does a page's style on the part still do?** Outside forced colors, the repair changes nothing in the bar's sheet. In forced colors, its padding works, its background is `reviewer-8` and `reviewer-9`, and `border-block-end: 0` no longer removes the line.
- **The tab with an icon and a label of two lines:** the implementer's figure is right. The tab is 71px and was 70px. The bar is 72px, was 71px before the repair and 70px at the base, so the whole unit adds 2px. `RD-291` property 1 speaks of tabs of one line, so this breaks no property. No decision names the 2px.

## What holds

| Finding of the feature proof | Now |
| --- | --- |
| `reviewer-1` | Repaired. `site-chromium` passes in [run 52862154763](https://github.com/ausginer/material-x/actions/runs/52862154763) |
| `reviewer-2` | Repaired. The digit has 4px above it and 4px below, in each variant with and without an icon, in the three engines |
| `reviewer-3` | Repaired. A press, a hover and the pressed state on the bar's last pixel are the tab's, and the pixel below the bar isn't, in the three engines |
| `reviewer-4` | Repaired. With the page's advice, a sticky button takes its press at both scroll positions, in the three engines |
| `reviewer-5` | Repaired. The reason stands on the figure and names the sentence that disagrees |
| `reviewer-6` | Repaired. The image shows the test's color |
| `reviewer-7` | Repaired. The badge's top is level with the icon's |

- **A scrollable bar has nothing to scroll in its block axis,** also with a CSS zoom of 0.9, 1.1, 1.25, 1.5 and 1.75, in the three engines.
- **The site's code card:** the bar is 48px and the snippet starts right below it. Its line is hidden as before, and in forced colors it is drawn above the snippet. The last pixel selects its tab. Read in Chromium and Firefox, with and without forced colors, and in WebKit without them. The site's build was the one in the worktree, which has the new bar.
- **The affected files, unmutated:** the five behavior and spec files of the tabs pass, with 312 rows in Chromium, 305 in Firefox and 290 in WebKit. The rest are skipped by their own conditions. The repair changes no source of the sheet, so its four files are the implementer's reading.
- **`verify`** fails on this head for 14 visual rows, the ones that #1331 records, and for nothing else.

## Mutations

- **Repeated in the three engines:** no area over the divider, the area 1px taller, no room above the content, and the badge's old place. Mine: the badge 2px higher.
- **Repeated in Chromium and Firefox,** because the forced-colors rows skip WebKit: the border, no `!important`, and the bar forced. Mine: the slot not forced, which survives (`reviewer-10`).
- **Read from the implementer's record:** the fixture of `8d5735707` for #1336.

Every one but `reviewer-10`'s fails its rows, in each engine where it ran.

## The images

**The `baselines` pass inspected all 14 images of #1331** at `3829e5319`, recorded from `90e1dc3ca`, and holds none. It read the sheet's five against `bottom-sheets.md`, and the tabs' nine against `tabs.md`, those with badges also against `badges.md`. It used the pages of 2026-12-17 on `repo/spec-rows-1`, and read the list, the top app bar and the icons against no page.

- It reports that the active indicator covers the bottom of the focus ring, in the three images of the section bar. That is older than the unit, and the owner chose it (`531-Q2` in [`repo:RD-160`](../../decisions/RD-160.md)), so it is no finding.
- I opened five: `tabs-primary-icons`, `tabs-secondary-icons`, `tabs-scrollable-panel`, `tabs-placement-forced-colors` and `link-tabs-section-bar`. The other nine are the pass's reading.

## The comments

**The agent `comments` read the unit's comments and JSDoc, and has one finding,** which I confirmed as part of `reviewer-8`. It read whole both sheets and both `tokens.ts` files of the bar and the bottom sheet, the tab's sheet, `tabs.fixtures.ts` and `tabs.spec.fixtures.ts`. It read the other changed test files by their diff. Its growth report:

```
packages/material-x/src/tabs/styles/bar/tokens.ts | dividerTokens | 8 -> 20 words (+12) | no growth on main before it
```

## Not covered

- **The site's rows in Firefox and WebKit.** The merge queue runs them.
- **Safari and Windows' own high contrast.** Forced colors are Playwright's emulation.
