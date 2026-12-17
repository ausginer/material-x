# Where mx-menu and the select's menu open: the recheck of the merge of `main`

The reviewer's limited recheck of pull request #805. It reads branch `material-x/menu-placement-1` at **`387faad3a871c6a1919dfb1d3d03d7b24f08a652`**, and the change `13dc56cab..387faad3a`: the merge `51838ae55` of `main` at `a71edd88c`, which has #806, and the section on it in the unit's [report](../../menu-placement-1/menu-placement-report.md#the-merge-of-main-at-a71edd88c). The unit was accepted at `1df9eb4f0` by the [earlier recheck](feature-proof-recheck-claude.md).

**Verdict: accepted at this head.** The acceptance of #365 r7, #768 r4, #769 r1, #775 r4 and #776 r2 stands, with `repo:RD-178` and `repo:RD-180`. **There is no finding.**

## What had to hold

| Property | State | What it rests on |
| --- | --- | --- |
| The merge keeps both sides, and no row is lost or weakened | Holds | In both test files, each side's added and removed lines are the same before and after the merge, but for one blank line. Only these two files changed on both sides. Every other file that a side changed is that side's, but for the report |
| The accepted source and decisions don't change | Holds | `src/menu`, `src/select`, `RD-178` and `RD-180` have no difference from `13dc56cab` |
| No row of the unit has to change for #806's rules on Safari's driver | Holds, by reading | The next section |
| The unit's rows pass on the merged tree in the three engines | Holds | `verify` run [50038119854](https://github.com/ausginer/material-x/actions/runs/50038119854), and the runs below |

## The rows and Safari's driver

I read the unit's rows and `menu-place.ts` against [`repo:RD-12`](../../decisions/RD-12.md), as #806 amended it, and against the causes that #806 repairs. The implementer's statement is right:

- **No row needs the tag `playwright`.** None emulates a media feature or asks for a garbage collection. `verify` would fail on one that did without the tag.
- **No row depends on focus that a press gives.** The menu focuses its first item when it opens, so the rows that press keys after a click press them on an item.
- **No row captures a picture, or presses Tab or an arrow with Alt.**
- **Each change of the window's size goes through `page.viewport`,** which #806's setup file for Safari fits the window after.
- **The rows' only engine conditions are on Firefox,** for #769, so each other row runs in Safari.

**This isn't a reading in Safari.** The first scheduled run after the merge of #805 gives it, as the report says.

## The rows still catch the defects

I repeated two mutations in the three engines ([readings](checks/recheck-merge-mutations.txt)). With both stylesheets from before the unit, the rows that fail are exactly the recorded ones: 30 in Chromium, 22 in Firefox and 33 in WebKit.

**The earlier recheck's record is too strong for one mutation in Firefox.** It says that three rows fail there with the select's stylesheet of `ddce63a75`, from one run. On some runs, one of the two rows on the window that grows passes: in 2 of 6 runs on the merged tree, and in 2 of 10 with the tests and the harness from before the merge. So the merge didn't cause it. It isn't a finding, because the other of the two rows failed in each of the 16 runs, and the row with a bound of `none` did too. Unmutated, the file passes in 5 of 5 runs in Firefox.

## Scope

- **`verify`:** the run is a full run on the head, merged into `a71edd88c`, and passes. The files of the menu, the select, the chip, the button, the tooltip and the search pass in its `chromium`, `firefox` and `webkit` jobs. `forced-colors.spec` is skipped whole in WebKit.
- **Run in Chromium, unmutated:** the two files, 199 passed and 4 skipped. Then a wider set of 49 files, 2859 passed and 6 skipped: the same components, `hidden`, reduced motion, the private properties, parents and children, form restoration, `axe` and `forced-colors.spec`.
- **Not repeated:** the unit's other mutations. Their rules and rows haven't changed, and the earlier recheck's record stands for them.
- **Baselines: none to inspect.** There is no proposal, and the visual rows pass in CI's Chromium.
- **Not covered:** #806 itself and the other commits of `main`, which have their own reviews, and Safari.

## Next

**This acceptance is of `387faad3a`.** `main` has since moved to `4398cac69`, with #818 and #822. A trial merge has no conflict, and neither changes a file of the menu, the select or the harness.
