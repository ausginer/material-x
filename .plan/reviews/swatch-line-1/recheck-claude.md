# PR #1302, the merge of `main` and the rows in forced colors: recheck

**Files were read at:** `a22e25eca`, the head of `repo/swatch-line-1` and of PR #1302. **Change reviewed:** against `9bb394ad4`, which the [feature proof](feature-proof-claude.md) accepted. It has the merge of `main` at `eee5b7d84` (`d6605516a`) and the commit `a22e25eca`.

**Governing records:** [`repo:RD-284`](../../decisions/RD-284.md) and the feature proof's swatch-1. The [plan](../../swatch-line-1/swatch-line-plan.md) and its [readings](../../swatch-line-1/checks/forced-colors.txt) were read as claims.

**Verdict: accepted. swatch-1 is repaired, and the recheck raises no finding.** `verify` passed on this head in run 52838638663, whose site rows ran in Chromium only.

## The merge

- **The site's source is the unit's on top of `main`'s.** The unit's diff of `packages/site/src` is the same before and after the merge, by its patch id.
- **`picker.node.test.ts` is the one file that differs from both parents,** with two conflicts. Each keeps the unit's row and takes `main`'s address `material-x/`. Nothing of #1071's reader is left, and `main`'s other changes to the file are all there.
- **The addresses are right.** No row of the two files opens the site's root, where Home was before. In the build with a page of each project, Home is at `material-x/` and the projects' pages are at `projects/<id>/`, as the plan and the pull request say.

## swatch-1: repaired

Four new rows read each swatch in forced colors, in Home's bar and in the popover, light and dark. Each expects two colors around the check: the visitor's background and the seed's.

| Mutation of the built style, in forced colors | Chromium | Firefox |
| --- | --- | --- |
| None | 22 pass | 22 pass |
| The line keeps the site's color | the 4 new rows fail | the 4 new rows fail |
| The gap keeps the site's color | the 4 new rows fail | the 4 new rows fail |
| Both keep them | the 4 new rows fail | the 4 new rows fail |
| The gap in `Highlight` | the 4 new rows fail | the 4 new rows fail |
| The line in the seed's color | **passes** | **passes** |
| The gap in the seed's color | **passes** | **passes** |

**The rows have one limit, which isn't a finding.** They compare the set of colors and not where each one is, so a line or a gap in the seed's own color passes. Only a rule written for forced colors alone would draw that: with forced colors off, #1261's and B-6's rows fail on such a line. The site has no such rule.

The row with no mutation is read from the full runs below. WebKit skips the four rows, because Playwright doesn't emulate forced colors there.

## The shared screenshot code

`readSwatch` now takes its image from `takeSwatch`, which the new `readFlatColors` uses too. The code moved with no change to the clip, the center or the colors, and the rest of `readSwatch` is as it was.

The older rows still fail as they did. The numbers are failed rows of 26:

| Mutation of the built style        | Chromium | Firefox | WebKit |
| ---------------------------------- | -------- | ------- | ------ |
| The swatch's own color in the line | 12       | 12      | 12     |
| No gap                             | 12       | 12      | 12     |
| The line 3px larger than the shape | 12       | 12      | 12     |
| A gap of 1px                       | 8        | 8       | 8      |

The gap of 1px passes in the four rows of `box-quad` and `core`, whose gap is then still in the range that the rows allow.

## Runs

`picker.node.test.ts` and `project-colors.node.test.ts`, unmutated, one engine at a time ([readings](checks/recheck.txt)):

| Engine   | Result                                  |
| -------- | --------------------------------------- |
| Chromium | 152 pass                                |
| Firefox  | 151 pass, 1 skipped by its condition    |
| WebKit   | 133 pass, 15 skipped by their condition |

They agree with the author's. The row of PK12 that failed in WebKit in the feature proof passes here.

## Scope

- **Mutations:** all in the tables were repeated here, those in forced colors in Chromium and Firefox and the others in the three engines. The other mutations of the feature proof weren't repeated, because neither the style nor the rows' conditions changed.
- **Baselines:** the site has no visual rows, so there is no proposal to inspect.
- **Not covered:** the look, which the owner accepted; real Safari; forced colors in WebKit; the site's other rows in Firefox and WebKit, which the merge queue runs.

The mutations' script is [`recheck-mutate.ts.txt`](probes/recheck-mutate.ts.txt). It runs as the feature proof's does.
