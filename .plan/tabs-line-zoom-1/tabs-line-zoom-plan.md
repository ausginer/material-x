# The line under the tabs is there at every CSS zoom — plan

**Planned 2027-01-01 by the architect, on `material-x/tabs-line-zoom-1`,** from `origin/main` at `e464a5256`, for [#1353](https://github.com/ausginer/material-x/issues/1353). The contract is the finding, which holds the witnesses, and [`repo:RD-296`](../decisions/RD-296.md) with [`repo:RD-291`](../decisions/RD-291.md), which it extends.

**An implementer does the work, after the unit of #1327 and #1328 has merged.** That unit adds rows to the two test files of the tabs that this one changes, and it doesn't change the bar's sheet or template. Merge `origin/main` into this branch first.

## The approach

**The divider's box, which the bar's sheet has for forced colors, draws the line in every mode.** It is the element `.divider` of both containers' templates, so the templates don't change. Outside forced colors it has the divider's own color, and the bar has no background image. Forced colors change only the box's color. `RD-296` has the reasons and what was rejected.

Three things of today's box matter in every mode, and `RD-291` gives the reason for each: its size beside its border, its reach past both ends of a scrollable bar, and that it takes no press.

## Readings

On `e464a5256`, in Playwright's Chromium, Firefox and WebKit:

| Question | Result | Where |
| --- | --- | --- |
| Is the line there, with no row above it, at nine zooms from 0.5 to 1.75 and ten positions? | With the box, yes in each engine. Today, no | [Readings](checks/line-box.txt), [probe](probes/line-box.browser.test.ts.txt) |
| Do the pictures at a zoom of 1 change? | No. Sixteen have the same hash with the box as today, in each engine | The same, `hash` |
| What do a page's styles on the part `bar` do, and what does the page around the tabs see? | As `RD-296` properties 3 to 5 say | [Readings](checks/page.txt), [probe](probes/page.browser.test.ts.txt) |
| Do the existing rows hold? | The 354 behavior and spec rows of `tests/tabs` pass in Chromium with the box in the sheet | The end of the same file |

**Not read:** the site's code card with the change, the axe rows, whose setup timed out here with and without the change, and Safari itself.

## The work

| Place | What changes |
| --- | --- |
| `packages/material-x/src/tabs/styles/bar/main.styles.css` | The approach above, and the comments that say how each mode draws the line |
| `packages/material-x/src/tabs/tabs.mdx` | The way to hide the line (`RD-296` property 3), in _Theming_. No page names it yet |
| `packages/site/src/styles/code-card.styles.css` | The code card hides the line in that way, in place of `background-image: none` |
| `packages/material-x/tests/tabs/tabs-reduced-motion.browser.test.ts` | The rows of the finding. The file has rows for the same zooms, page styles and page around the tabs in forced colors, with their helpers. Whether the new rows share them, or are in another file of the tabs, is the implementer's choice |
| `packages/site/tests/rows/code-card.node.test.ts` | The finding's row for the card. No row reads the card's line today |

**The code card changes in the same commit as the sheet or an earlier one,** because between them the card would show the line.

## Images

**None changes, and the pull request opens without `record-baselines`.** An image of the tabs that differs is a fault of the unit. The sixteen pictures are the quick check of that before a push: run the row `hash` of the probe on the finished sheet, and compare it with the readings of the same engine, drawn on this machine.

## To run

- The behavior and spec files of `tests/tabs` and `tests/axe.browser.test.ts` in Chromium, and the new rows in the three engines.
- The site's code card rows, against a fresh build of `material-x` and of the site.
- The witnesses of the finding, each with its output in `checks/`.

**The pull request** says `Closes #1353`, and the implementer adds the status of `RD-296` once it has a number.
