# #1084, the site's heading font: feature proof

**Files read at `d836adf3f`**, the head of `repo/site-heading-font-1` and of #1084, which contains `main` at `d44576a9a`, in slot h. Written by the reviewer on 2026-12-24, on the coordinator's task.

**Governing records:** #1073, [`repo:RD-139`](../../decisions/RD-139.md) property 7 as amended that day, the [plan](../../site-heading-font-1/site-heading-font-plan.md), and the implementer's [report](../../site-heading-font-1/site-heading-font-report.md) and [witnesses](../../site-heading-font-1/checks/witnesses.txt).

**Verdict: the pages meet the contract at `d836adf3f`, in the three engines.** Every page title, large figure and step number of the 113 built pages has the owner's setting at 360px and 1280px, and no character is lost. `verify` passes on the head. There are two findings, and neither is a fault that a visitor sees.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: no row fails when the display text loses Roboto Flex | B | the architect, because FN11 reads what the plan says |
| `reviewer-2`: the plan's reason for FN2's new widths is wrong in one clause | C | the architect |

## Findings

### No row fails when the display text loses Roboto Flex: `reviewer-1`, tier B

- **Current behavior.** FN11 is named _"the display text's letters"_ and reads the weight and the tracking. FN7 reads the font's file on a line of its own. No row reads which font the headings, the figures or the step numbers are set in.
- **Reproduction,** in Chromium, with every row of the site ([runs](checks/mutations.txt), C and D):
  - without `font-family` in the rules of `main h1` and of Home's figures, 893 of 893 rows pass;
  - without it in the rules of the coverage figures and of the step numbers, 893 of 893 rows pass.
- **Why it is a problem.** Property 7 says that the display text is Roboto Flex. With the first edit, every page title is drawn in Roboto, and the suite reports nothing. The gap is older than this unit: no row read the font at `d44576a9a` either. The unit adds the row for these letters, and the plan's row leaves the font out.
- **Required property.** A row fails when one of the four places isn't set in Roboto Flex.

### The plan's reason for FN2's new widths is wrong in one clause: `reviewer-2`, tier C

- **Current text.** _"With the new letters, a late font moves nothing at the two old widths in Chromium, so the row would pass there without the wait."_
- **Evidence.** With the wait removed and the old widths put back, the row fails in all four cases ([runs](checks/mutations.txt), E). On `/` at 440px nothing moves, as the plan says, but the row also reads when the first frame is drawn, and whether a late font is still used. On `/get-started/` at 375px, seven elements move, one of them by 12px.
- **What stands.** The new widths are better. At them, the row fails on the movement itself, in each engine.
- **Required property.** The plan's reason agrees with what the row reads.

## What was asked

- **The owner's setting on the built pages: yes.** A [probe](probes/letters.ts.txt) opened all 113 pages in each engine at 360px and 1280px, and in Chromium also at 700px and 1000px. Each element that is set in Roboto Flex has weight 680 and a tracking of −0.02em, and only the four places are. No page scrolls sideways ([readings](checks/probes.txt)).
- **Width 112 and optical size 72: yes.** Computed styles don't show these, so a second [probe](probes/shapes.ts.txt) drew eight places at both widths twice: as served, and with Google's variable file at 680, 112 and 72.
  - The text is as wide in both, to 0.02px. The images are the same but for edge pixels, at most 187 in one image, none by more than 58 of 255.
  - _ydin_ in the display style has the shape of the logo's outlines, to 1px ([image](checks/ydin-chromium.png), the outlines above the text).
- **FN11 after its last change: passes in Firefox,** locally and in CI, and in WebKit in both.
- **No lost glyph: yes.**
  - Each of the six files has the same characters as before.
  - Each character of the display text is in the Latin file, and Chromium reports Roboto Flex as the only font that it drew that text with.
  - No icon is drawn as its name. The source still names `feedback` twice, in the components' icons and in the roadmap's entries, but no built page draws it, and the build fails if one does.
- **The recipe:** the six files, pinned again from what Google sends today, have the committed bytes.

## Runs

- **CI:** `verify` [run 51635492614](https://github.com/ausginer/material-x/actions/runs/51635492614), attempt 2, passed on `d836adf3f`, merged with `main` at `d1589f5ee`. Its `firefox` and `webkit` jobs pass the affected files: `fonts`, `home`, `roadmap`, `components`, `spec-page`, `chrome`, `output` and `publish`. `main` has moved since then. Its later changes to the site are in the picker's styles and in two test files that this unit doesn't change.
- **Local, unmutated:** every row of the site in Chromium, 893 of 893. `fonts` in Firefox, 49 of 49, and in WebKit, 48 of 48 with 1 skipped.
- **Mutations repeated in the three engines,** each caught in each engine:
  - the wait removed: FN2, on its five pages;
  - Google's Latin file in place of the pinned one: FN7;
  - both trackings of `spec.styles.css` put back: FN11, at 360px;
  - Home's figures at weight 1000: FN11, at both widths.
- **The reviewer's own, in Chromium:** C, D and E above. Files pinned at optical size 14, width 100 or weight 700 draw FN7's line at least 18px wider or narrower in each engine, so its limit of 1px reports them.
- **Read from the implementer's record:** the coverage figures and the step numbers at weight 1000, the step numbers without the tracking, and the recipe's refusal of an axis that a file lacks.

## Scope

- **Not covered:** the picture of the link preview, which the task leaves out; real Safari; widths under 360px, which the plan's readings cover.
- **Baselines:** the unit changes no visual row, so there is no proposal to inspect.
