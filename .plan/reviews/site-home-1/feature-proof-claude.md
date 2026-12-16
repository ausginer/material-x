# #794, the site's Home and Get started (S4): feature proof

**Files read at `a12a53dbc`**, the head of `repo/site-home-1` and of #794, in slot b. Written by the reviewer on 2026-12-16, on the coordinator's task for #737.

**Governing records:** [`repo:RD-173`](../../decisions/RD-173.md), [`repo:RD-182`](../../decisions/RD-182.md), [`repo:RD-170`](../../decisions/RD-170.md) property 9, [`repo:RD-139`](../../decisions/RD-139.md) and [`repo:RD-143`](../../decisions/RD-143.md); the [plan](../../site-home-1/site-home-plan.md) with its rulings of 2026-12-16; PK12 in the [picker's plan](../../site-picker-1/site-picker-plan.md#rows); the implementer's [report](../../site-home-1/site-home-report.md).

**Verdict: not accepted at `a12a53dbc`.** One defect of the recolour bar stands in Chromium, `reviewer-1`. Everything else that the plan's rows ask for holds in the three engines.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: in Chromium, a step back to Home can leave the bar with a seed marked that the page doesn't have | A | the implementer |
| `reviewer-2`: a seed pressed before the bar's elements upgrade is marked, recolours nothing, and is then dropped | A | the architect, as a question about `RD-182` |
| `reviewer-3`: CC5 reads only the first snippet of each card, so a fault in the other tabs passes it | B | the implementer |
| `reviewer-4`: a page that Chromium restores from its back/forward cache keeps the theme that it had | A | the architect, to register; not this unit's |

## Findings

### In Chromium, a step back to Home can leave the bar with another seed marked than the page has: `reviewer-1`, tier A

- **Current behavior.** Home is open with the default theme. The visitor goes to `/components/`, picks Coral in the palette's popover, and goes back. Home has Coral's colours, and the bar's text says _#F0553C · Tonal spot_, but the bar marks the Green swatch. With Blue picked on Home first, it marks Blue ([image](checks/restored-chromium.png)). It stays so: 3 seconds later nothing has changed.
- **The marked seed can't be picked.** Pressing it changes nothing, because the radio is already checked. The visitor has to pick a third seed first.
- **When it happens.** The bar is right until its elements are defined, and wrong after. The likely cause is that Chromium restores the radios' earlier state after the site's module has set them. Only the seeds are affected: the variant, the _Dark_ switch and the text are right.
- **Its limit.** It needs a page that Chromium loads again. Playwright turns Chromium's back/forward cache off. With the cache on, the whole page comes back as it was, and the bar agrees with it (`reviewer-4`). Chromium doesn't keep every page in that cache.
- **Engines.** Chromium, in 4 of 4 steps back, and in each run of the probe. Firefox and WebKit show Coral. A reload after another tab stored Coral is right in the three engines.
- **Why it is a problem.** `RD-182` property 1: the bar _"shows the selection in effect in each frame that draws one of its controls, before its elements upgrade and after"_. `RD-170` property 9: _"The bar shows the selection in effect"_. No row of PK12 goes back to Home, so each passes.
- **Evidence.** _restoration_ and _settled_ in the [readings](checks/probes.txt), and [WebKit's](checks/webkit-back.txt).
- **Required property.** After each way of loading Home, a step in the history included, the bar's marked seed is the seed of the page's theme, and each other seed can be picked with one press.

### A seed pressed before the bar's elements upgrade is marked, recolours nothing, and is then dropped: `reviewer-2`, tier A

- **Current behavior.** The bar's seeds are native radios, so they answer a press as soon as they are drawn. With the modules held, a press on Blue marks Blue. The page stays Green, and so does the bar's text. When the modules arrive, the bar marks Green again, and the pick is lost. The three engines do the same (_early_ in the [readings](checks/probes.txt)).
- **Why it is a problem.** `RD-182` property 4 says that _"no frame draws a control of the bar with another selection"_, and these frames do. The visitor sees the page ignore the pick and then take it back. It lasts for as long as the modules take to load.
- **Why it is the architect's.** `RD-182` was written about a page that loads with no input. Neither it nor `RD-170` says what a press before the upgrade does, and `RD-182` accepts that the controls are displayed with scripts disabled, where a press does the same. Whether #794 waits for the answer is his to say.
- **Required property.** The records say what a press on a control of the bar does before the upgrade, and the page does it.

### CC5 reads only the first snippet of each card: `reviewer-3`, tier B

- **Current behavior.** The row is _"should wrap each card's longest line inside the card"_, and it reads the card's first `pre`. In step 5 of Get started, the longest line is Angular's, 74 characters, and Vue's has 73, where React's, the one that the row reads, has 50. In Home's card it is React's, 54 characters, where HTML's has 47.
- **Evidence.** The mutation R5 gives `white-space: pre` to each snippet but a card's first. CC5 and HM10 pass with it, 30 rows of 30, in the three engines ([output](checks/mutations.txt)).
- **The page is right.** With each tab selected in turn, at each width from 320px to 1600px in steps of 16px, no snippet is wider than its card in any engine (_overflow_ in the [readings](checks/probes.txt)).
- **Required property.** CC5 as the plan states it: at 320px, each card's longest line, in whichever tab it is, wraps inside the card, and the row fails when it doesn't.

### A page that Chromium restores from its back/forward cache keeps the theme that it had: `reviewer-4`, tier A, not this unit's

- **Current behavior.** With the cache on, a visitor picks Coral on `/components/` and goes back. The page has the colours that it had when it was left, and the stored theme is Coral. `/roadmap/` does the same as Home, so it isn't the bar's.
- **Whose.** The head's script applies the stored theme as a page loads, and a page from the cache doesn't load. That came with the picker (#732) and not with #794. It was read on this branch's build, and not on `main`'s. The stored light or dark scheme is applied in the same way, and wasn't read.
- **Why it is a problem.** `RD-170` property 5 applies the picked theme on every page, and the visitor's last pick isn't in effect on this one.
- **Evidence.** _bfcache_ in the [readings](checks/probes.txt).
- **Required property.** For the architect: which theme a page from the back/forward cache has.

## Scope

- **Read:** the diff from `a1a4504b2` to `a12a53dbc`. It changes `packages/site` and `.plan/` alone.
- **Ran in slot b,** one engine at a time:
  - **the site's whole suite, unmutated, in Chromium:** 457 rows in 15 files passed ([output](checks/unmutated-chromium.txt));
  - **32 mutations in the three engines,** below;
  - **the review's probes in the three engines,** on a copy of the clean build ([probes](probes/review-probes.ts.txt), [readings](checks/probes.txt)).
- **Step 1's commands,** run as written in an empty directory, from GitHub's `main` at `a1a4504b2`. Both packages are linked, and the imports of steps 2 and 5 resolve to built files.
- **Looked at:** both pages with Google's fonts, at 1280px in light and at 412px in dark.
- **Not covered:**
  - **The eight tiles and HM8,** which go to the one of #743 and #794 that merges second.
  - **The moves that the web fonts cause,** which are #804's.
  - **The framework snippets of step 5.** The implementer's [transcript](../../site-home-1/checks/frameworks.txt) is read and not repeated.
  - **The measurement,** which is read and not repeated. The pull request says 54.6 kB for every element. This build says 54.8, because the figure follows the sources.
  - **Real Safari, and the engines' own accessibility trees.**
- **The baselines.** The unit changes no package with visual rows, so it owes no proposal, and there is none. The `baselines` pass wasn't launched.

## `verify`

**Passed on `a12a53dbc`:** run [49778352182](https://github.com/ausginer/material-x/actions/runs/49778352182). Firefox's and WebKit's unmutated pass is read from it. Each of the site's 13 files in `tests/rows` passes in `chromium`, `firefox` and `webkit`, with the same count of rows, among them `home` with 53, `picker` with 47 and `code-card` with 14 ([readings](checks/ci-verify.txt)).

## Mutations

**All are repeated in the three engines, and none is read from the implementer's record alone.** Each is written into the source, the site is built, its rows run, and the file is restored ([script](probes/mutations.ts.txt), [output](checks/mutations.txt)).

- **The implementer's 27 witnesses,** which are the plan's without HM8's, and his own, each fail their row in Chromium, Firefox and WebKit.
- **The review's R1 to R4** fail theirs in the three engines:
  - R1: the bars' heights not in the ratio of the sizes (HM2);
  - R2: the spec band's text under 4.5:1 (HM11, whose ratio had no witness);
  - R3: Home's code card left out of the snapshot (SR2);
  - R4: the bar's script doesn't write the dark scheme (PK12).
- **R5 survives in the three engines,** which is `reviewer-3`.
- **Two of PK12's witnesses fail more rows in one engine than in the others.** Each fails the row that it is for in all three, so this isn't a finding.

## What else the probes read

Each is in the [readings](checks/probes.txt), in the three engines unless it says otherwise:

- **Overflow (HM10, CC5):** nothing on Home or Get started is wider than the window or leaves its band or card, at 81 widths from 320px to 1600px, with each tab selected.
- **Copy (CC2):** from the keyboard, each of the 13 snippets is copied as it is shown.
- **A page that arrives in parts (HM1):** at eight widths from 320px to 1280px, no section moves once it is drawn. The bar's label moves inside the bar as its controls arrive, which `RD-182` accepts.
- **Contrast (HM11), in Chromium:** with each of the twelve schemes, in light and in dark, no text of Home is under 4.5:1 with its surface, leaving out the icons and the map's visually hidden names. The plan asks this of the default theme only.

**One stall of the instrument.** In WebKit, Playwright sometimes left a call unanswered after a step in the history, while the page's process was idle. So a second [probe](probes/webkit-back.ts.txt) has the page report its own state: 8 of 8 steps back to Home are right ([readings](checks/webkit-back.txt)). One navigation from `/roadmap/` to `/components/` stalled in it as well, with no bar on either page. Its cause wasn't found.

## Next

The implementer repairs `reviewer-1` and `reviewer-3`, and the architect rules on `reviewer-2` and registers `reviewer-4`. A recheck then reads the repairs, and `verify` on the new head.
