# Feature proof: the bottom sheet's handle and the tabs' line follow Material's change

**Reviewed 2026-12-30 by the reviewer,** [#1329](https://github.com/ausginer/material-x/pull/1329) for [#1301](https://github.com/ausginer/material-x/issues/1301).

- **Files read at:** `286d1dba0` on `material-x/sheet-tabs-m3-1`. The base is `530e24e10`.
- **The contract:** [`repo:RD-290`](../../decisions/RD-290.md) for the sheet, [`repo:RD-291`](../../decisions/RD-291.md) for the tabs, and the [plan](../../sheet-tabs-m3-1/sheet-tabs-m3-plan.md).
- **Evidence:** [readings](checks/readings.txt), [mutations](checks/mutations.txt) and the [probes](probes/).

## Verdict

**Not accepted yet.** The properties of both decisions hold in Chromium, Firefox and WebKit, and each witness fails its row. Four things stand against the unit:

- `verify` fails on three rows of the site, which state the old height of a sheet (`reviewer-1`).
- The digit of a badge in a tab is no longer centered (`reviewer-2`).
- A press on the bar's last pixel no longer reaches the tab, and `RD-291` doesn't say how that agrees with `RD-95` (`reviewer-3`). This one is the architect's.
- The page's advice on the handle's target fails once the content scrolls (`reviewer-4`).

`reviewer-5` is a reason in a decision, and `reviewer-6` and `reviewer-7` are older than the unit. None of the three blocks it.

| Finding | Tier | Claim |
| --- | --- | --- |
| `reviewer-1` | B | Three rows of the site fail, so `verify` is red for more than the images |
| `reviewer-2` | A | A badge's digit in a tab is drawn 1px above the badge's center |
| `reviewer-3` | A | A tab takes presses in 47px, against `RD-95` property 1, and `RD-291` doesn't name it |
| `reviewer-4` | B | The page's 12px margin doesn't keep a control clear of the target after a scroll |
| `reviewer-5` | C | `RD-291` quotes half of Material's sentence, and the other half says something else |
| `reviewer-6` | B | Older than the unit: the image V4 isn't drawn on `surface-container` |
| `reviewer-7` | A | Older than the unit: a badge on a stacked icon is higher than in Material's figure |

## Findings

### reviewer-1 (B): three rows of the site fail

- **Current behavior / contract:** `packages/site/tests/rows/components.node.test.ts:3452`, in CC13, expects the expanded sheet of the bottom sheets' page to be 510px tall. It is now 498px, because the handle takes 12px less room. The row fails by a mouse, by touch and by a keyboard.
- **Why it is a problem:** `verify` fails on the head, and it will after the images merge too. Nothing is accepted before `verify` passes. The plan says _"The site isn't changed"_ and _"No site row was run here"_, so its list of what else is affected misses these rows.
- **Evidence:** the job `site-chromium` of [run 52846818051](https://github.com/ausginer/material-x/actions/runs/52846818051): `expected 498 to be 510`, 3 failed and 1275 passed. `main`'s run on the base passed.
- **Required property:** each row that states a height with the handle in it states the new one, and `verify` passes.

### reviewer-2 (A): a badge's digit in a tab is 1px above the badge's center

- **Current behavior / contract:** in a tab, the digit of a large badge has 3px above it and 5px below. It had 4px and 4px. A tab is now 47px or 63px tall, so what the tab centers starts at half a pixel: the badge's box is at 15.5px, or at -0.5px over a stacked icon. The browser then rounds the circle and the digit to different pixels.
- **Why it is a problem:** the badge is made to center its digit. `src/badge/styles` trims the text's line for it, because _"an engine that rounds them sets the digits up to 1px high"_, and a row of `badge.browser.test.ts` allows a difference of 1px between the two gaps. The boxes still meet that row, and the drawn difference is 2px.
- **Evidence:** the same reading in the three engines at device scale 1, for primary and secondary tabs, with an icon and with a label alone. The runner's images `tabs-primary-icons` and `tabs-secondary-icons` show it too. The `baselines` pass found it as `badge-1`, and I read the pixels of both versions.
- **Required property:** the digit in a tab's badge is centered as it was, or the decision names this as a cost.

### reviewer-3 (A, for the architect): a tab takes presses in 47px

- **Current behavior / contract:** a press on the bar's last pixel, under a tab, does nothing. Before the unit it clicked the tab. [`repo:RD-95`](../../decisions/RD-95.md) property 1 says that a control takes presses in a 48px target when the box it draws is under 48. A tab with a label alone, and a secondary tab, are now 47px tall and have no target.
- **Why it is a problem:** `RD-291` doesn't name `RD-95`, so the two decisions disagree with no reason given. The plan uses `RD-95` for the sheet only. Material's page of the tabs calls 48×48 CSS pixels its best practice for their targets.
- **Evidence:** 1 click on that pixel at the base and 0 at the head, in the three engines, for `mx-tabs` and `mx-link-tabs`.
- **Weight:** the effect is one pixel. The disagreement between the decisions is the larger part.
- **Required property:** a tab follows `RD-95` property 1, or a decision says why it doesn't.

### reviewer-4 (B): the page's margin doesn't keep a control clear of the target after a scroll

- **Current behavior / contract:** `bottom-sheet.mdx:207` says that the target _"includes the first 12px of the content, so give a control at the top of the content a margin of 12px above it when it needs its whole height"_. `RD-290` property 3 puts the target over the content _"wherever the content is scrolled"_. So it covers the top 12px of what is visible, and not the first 12px of the content.
- **Why it is a problem:** a page with a header that stays at the top, such as one with a close button, follows the advice and still loses 12px of the button once the content scrolls. A press there changes the sheet's height.
- **Evidence:** a sticky button 24px tall with the advised margin. At `scrollTop` 100, a press 6px below its top edge gives it no click and expands the sheet, in the three engines.
- **The plan:** `RD-290` property 5 has the same words as the page, so the page meets it as written.
- **Required property:** the page says which part of the content the target covers when the content scrolls, and its advice holds there.

### reviewer-5 (C, on the plan): `RD-291` quotes half of a sentence

- **Current behavior / contract:** its _Why_ says that Material's table _"says still that 'The divider is included in the height'"_. The sentence is under the figure and goes on: _", placed inside the container"_. With the table's 47dp for the container, the whole sentence would put the divider inside the 47dp.
- **Why it is a problem:** the page disagrees with itself here, and the decision doesn't say so. A later reader who compares it with the page finds the other half.
- **Evidence:** `tabs.md:229` and `:237` on `repo/spec-rows-1`. The figure `specs-7` supports the decision: 48 and 64 in all, with the divider last and the indicator above it.
- **Required property:** the reason stands on the figure, and names the sentence that disagrees.

### reviewer-6 (B, older than the unit): the image V4 isn't on `surface-container`

- **Current behavior / contract:** the row is _"scrollable tabs on surface-container with a panel (V4)"_. In `tabs-scrollable-panel` the bar is `#f9faef`, as in the images on the default surface, and the panel is white.
- **Why it is a problem:** the image doesn't show the state that its row names, so it wouldn't show a fault of that state.
- **Evidence:** the colors of the bar and the panel are the same at `286d1dba0` and in the proposal. The `baselines` pass holds the image for it, as `surface-1`. The unit's own change in this image, the line and the indicator, is right.
- **Required property:** V4 draws the surface that it names.

### reviewer-7 (A, older than the unit): a badge on a stacked icon is higher than in Material's figure

- **Current behavior / contract:** on a primary tab with an icon, the badge touches the bar's top edge. Figure `specs-7` draws the badge's top level with the icon's, about 10dp lower. Row T10 of the tabs' plan asks for an overlap of 6px on both axes, and the figure marks 6 on the inline axis alone.
- **Evidence:** both versions of `tabs-primary-icons`, and the figure. The `baselines` pass has it as `badge-2`.
- **Required property:** the architect says whether the figure or T10 gives the vertical place. The tier is that of a deviation, if the figure does.

## What holds

- **`RD-290` properties 1 to 4,** in the three engines. Its figures and sentences agree with Material's: I read `bottom-sheets.md` on `repo/spec-rows-1`, and measured the figure `accessibility-1`, 48dp from the sheet's top edge and the handle 16dp from it. Property 5 is met as written (`reviewer-4`).
- **`RD-291` properties 1 to 4,** in the three engines. At device scales 1, 1.25, 1.5 and 2, no engine draws a gap between the indicator and the line, and the line is the last pixel. **Property 5** holds in Chromium and Firefox. Its rows skip WebKit.
- **The affected files, unmutated:** the nine behavior and spec files pass, with 496 rows in Chromium, 484 in Firefox and 472 in WebKit. The rest are skipped by their own conditions.

## Mutations

**Repeated in the three engines:** every one of the plan's table, and one of mine, the handle without its `z-index`. Each fails its rows in each engine, but T3, whose block skips WebKit. **Read from the implementer's record:** none.

## The images

**The `baselines` pass inspected all 14 images of #1331,** recorded at `ecca4c5f3`, the last commit before the head that changed more than records. It read them against the pages of 2026-12-17.

- **Approved by the pass:** 13. These are the five of the sheet, against `bottom-sheets.md`, and eight of the tabs, against `tabs.md`, with the badge images also against `badges.md`.
- **Held by the pass:** `tabs-scrollable-panel`, for `reviewer-6`, which is older than the unit.
- **Three of the approved images show `reviewer-2`:** `tabs-primary-icons`, `tabs-primary-icons-rtl` and `tabs-secondary-icons`. A repair of it changes them, so the proposal is recorded again after it.
- I opened `tabs-scrollable-panel`, `tabs-primary-icons` and `tabs-secondary-icons` at both versions. The other eleven are the pass's reading.

## The comments

**The agent `comments` read the unit's comments and JSDoc, and has no findings.** It read whole both sheets and both `tokens.ts` files of the bar and the bottom sheet, but the tab's sheet, the two test files of the sheet, `tabs.spec.fixtures.ts` and `tabs.spec.browser.test.ts` in part or by their diff. Its growth report:

```
packages/material-x/src/tabs/styles/bar/tokens.ts | dividerTokens | 8 -> 20 words (+12) | no growth on main before it
```

## Not covered

- **The site's code card** with the new bar. By reading, its indicator ends 1px above the snippet, as the plan says. The rows of the site other than CC13 pass in Chromium.
- **The site's rows in Firefox and WebKit,** and the package's other files that use a sheet or tabs in those engines. The merge queue runs them.
- **Safari,** and a drag by touch that starts over the content.
