# PR #1090, the site's tables, alt text and color samples: feature proof

**Files were read at:** `9a84de1ac`, the head of `repo/site-spec-tables-1` and of PR #1090, in slot g. **Change reviewed:** against `main`, from `3ba4feb34`.

**Governing records:** #1079 r1, the [plan](../../site-spec-tables-1/site-spec-tables-plan.md), `repo:RD-162` properties 3 and 6, and `repo:RD-172` property 10.

**Lens:** feature proof.

**Verdict: accepted at `9a84de1ac`, with no findings.** The four properties of #1079 hold on every spec page and component page of the build, and `verify` run `51644600682` passes on this head. The plan has no error that this review found.

## Scope

- **Read:** the diff of the styles, the page and the tests, the implementer's [record](../../site-spec-tables-1/README.md) with its probe, and six of its screenshots.
- **Chromium 158, locally, on a fresh build:** `spec-rendering`, `components`, `picker`, `back-forward-cache`, `spec-page` and `theme`, the test files that the unit changes and one that reads the spec pages. 386 of 390 rows pass, all of #1079's and #851's among them. [The four others](#the-four-rows-that-failed-locally) aren't the unit's.
- **Firefox and WebKit, unmutated:** from `verify` run `51644600682` on this head. The changed files pass in both, each with #1079's 16 rows. Both engines skip `back-forward-cache`, and `theme` runs in Chromium alone. The run tested the head merged with `main` at `047b046a7`.
- **Mutations repeated in the three engines:** the five of the record and two of this review. **Read from the implementer's record alone:** none.
- **A probe of this review,** in Chromium, on all 79 spec pages and all 28 component pages with token tables, 23 of which have color samples, where the rows read a few.
- **Baselines:** no visual row changes and no proposal is recorded. No inspection is owed.
- **Not covered:** the samples and the alt text in forced colors, real Safari, and the head merged with the commits of `main` after `047b046a7`. They merge without a conflict, and none of them changes a rule or a class name that the unit relies on.

The [mutations](checks/mutations.txt), the [readings](checks/readings.txt) and the [probe](probes/review.ts.txt) are beside this report.

## The properties

| Property | What the probe read | Result |
| --- | --- | --- |
| 1, only a token's name stays on one line | At 360px, 840px and 1280px, every cell without a copy button wraps. Each cell with one is the first of its row, holds the token's name and nothing else, and has it on one line with the button. The two named tables fit at 1280px, by the rows | holds |
| 2, the alt text has 4.5:1 | 16.48:1 on all 2,327 images, 2,262 of them with an alt text, in both schemes. The surface is white. Neither color comes from the theme, so no seed or variant changes it | holds |
| 3, each sample is a square of 20px with corners of 6px | All 603, at 360px and 1280px, before the popup opens and after. The implementer's probe adds 600px, 840px and 1920px, in the three engines | holds |
| 4, the popup and the page change nothing in each other | On each page, no computed value of any element in the tokens section changes when the popup opens, at both widths. At 1280px, every element of the popup has the computed values that it has on a spec page | holds |

Property 4's reading is wider than its witness, which reads the rows' boxes and the seeds' border and background on two pages. With the shared class name put back, the same probe reports the circles, so it can see the defect.

## The mutations

The number is the failed rows, of 29. It is the same in Chromium, Firefox and WebKit.

| Mutation | Failed rows | Which |
| --- | --- | --- |
| The no-wrap rule on every first cell, as before | 2 | the two named tables |
| No no-wrap rule | 2 | the tokens' names, at both widths |
| The alt text in the page's color | 1 | the dark scheme |
| The sample may shrink | 4 | the samples' boxes |
| The sample and its rule have the seeds' class name | 10 | the samples' boxes, the tables' rows and the seeds |
| Only the sample has the seeds' class name | 8 | the samples' boxes and the tables' rows |
| Only the rule has the seeds' class name too | 2 | the seeds |

- **The last two are this review's.** They split the clash into its two directions, and each direction fails its own rows.
- **The record has 11 for the shared class name.** Its mutation also fails the row of the samples' colors. This review's keeps the samples findable by `color-sample`, so that row passes.

## The four rows that failed locally

The local run took 22 minutes while other sessions used the container. Four rows failed in it: the search for a word of _Navigation rail_, two loads of `#tokens` that arrive in parts, and Home's bar with a second tab. Run again alone on the same build, all four pass, and they pass in `verify` on this head. None reads a style that the unit changes, so they aren't a finding.

## Findings

None.
