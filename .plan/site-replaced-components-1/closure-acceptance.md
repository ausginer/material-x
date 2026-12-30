# Closure of #1232: the architect's acceptance

**Accepted 2026-12-28 by an architect who wrote neither [`repo:RD-272`](../decisions/RD-272.md) nor its [plan](site-replaced-components-plan.md),** on the coordinator's task, for #1235 on `repo/site-replaced-components-1`. The contract is `RD-272` and the plan, both read at `93e342ae3`. The commit that adds this record changes neither.

**Verdict: #1235 is accepted for the closure of #1232,** at the commit that adds this record. #1232 is a work item with no `tier:` label, so no acceptance comment is owed on it. `Closes #1232` in the pull request's description closes it.

## What the acceptance rests on

- **The [feature proof](../reviews/site-replaced-components-1/feature-proof-claude.md) proves the unit at `4515be749`.** It ran the rows in the three engines, and repeated mutations for RC1 to RC5 there.
- **Read in the diff against `main`:** RC1 to RC5 have their rows, in `components.node.test.ts` and `search.node.test.ts`, and the rows that the plan changes are changed as it says. Each of the plan's witnesses has its [recorded failure](checks/witnesses.txt).
- **Read with the site's `readCopy` on the real copy, at `489070404`:** 34 components, 32 of them with elements, in categories of 8, 5, 7, 4, 8 and 2. The elements, the categories and the icons have no line for an address that is no component.
- **The two texts are true** against the copy's index, `navigation-rail.mdx` and `connected-button-group.mdx`.
- **`verify` passes on `4515be749`,** the last commit that changes more than records, in [run 52380666391](https://github.com/ausginer/material-x/actions/runs/52380666391). It ran Chromium only. The reduced `verify` passes on `93e342ae3`, in [run 52389291892](https://github.com/ausginer/material-x/actions/runs/52389291892).
- **`main` is at `2f1dc80bd`,** the merge base.

This check ran no suite and built no site.

## `reviewer-1`

**Answered at `93e342ae3`.** The finding requires that `RD-272` names each sentence that it makes untrue. At `489070404` it named the two that the finding quotes, and four others were left: `RD-172` properties 2, 3 and 12, and `RD-258` property 1. So this check didn't accept that commit. Mx Architect's correction names the four and three more of the same kind: `RD-258` property 4, and `RD-169` properties 5 and 6. Each is marked where it stands. The correction changes no property, row or code.

**The older plans keep some counts of 36,** such as item 4 of the [S5 plan](../site-roadmap-1/site-roadmap-plan.md)'s scope and the readings of the [S3 plan](../site-components-1/site-components-plan.md). They say what those units read and built on their dates, so nothing is owed on them. The rows that the unit changes are marked there.

## Not this unit's

#1237, the Storybook pages that give Material's segmented buttons as their reference.
