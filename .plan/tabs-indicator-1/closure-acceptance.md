# Closure of #1220: the architect's acceptance

**Accepted 2026-12-28 by an architect who wrote neither the contract nor its rulings,** on the coordinator's task, for #1228 on `material-x/tabs-indicator-1`. The contract is #1220 r5, with [`repo:RD-160`](../decisions/RD-160.md) property 8 and its two rulings of 2026-12-28, and [`repo:RD-270`](../decisions/RD-270.md) property 2, read at `8964325dd`. The rulings on the reviews are [`feature-proof-ruling.md`](feature-proof-ruling.md) and [`recheck-ruling.md`](recheck-ruling.md).

**Verdict: #1220 is accepted for closure,** at the commit that adds this record. The issue's acceptance comment names it.

## What the acceptance rests on

- **The [short recheck](../reviews/tabs-indicator-1/recheck-row-claude.md) accepts `59d93edd2`,** and the [recheck](../reviews/tabs-indicator-1/recheck-claude.md) accepts the rest at `4bd0af7a1`. They ran the rows and the mutations in Chromium, Firefox and WebKit. `verify` passes on `59d93edd2`, in [run 52381202999](https://github.com/ausginer/material-x/actions/runs/52381202999).
- **`8964325dd` adds only the short recheck's records** to `59d93edd2`. No file of `packages/material-x/src/tabs/` changed after `65a539144`, and `main` has changed none of the tabs' files or the two decisions since the branch last merged it.
- **Each witness that the body names has its row,** read in the diff against `main`, for both elements:
  - in the group _mx-tabs indicator motion_ of `tabs-reduced-motion.browser.test.ts`: the three rows that wait until a frame has drawn the appended tab, the four orders in which no frame draws it, and the guard of property 1 with an unselected tab;
  - in the group _the first frame of a scrollable_ of `tabs.browser.test.ts`: the bar of 20 tabs that isn't scrollable, which gets the three changes in one task outside a frame's callbacks.
- **What each witness must fail on, it fails on,** as the reviews read it in the three engines. The first set fails with `TabsCore.ts` of `main`, and the second with that of `a38d66492`. The guard fails when a read drops an unselected item. The bar's row fails in WebKit alone without the bar's search, as the body says.
- **The issue has no comment of the owner's.** The others are the coordinator's slot and the five amendments.

## The reviews' findings

| Finding | Where it is settled |
| --- | --- |
| `proof-1`, tier A | Repaired by `65a539144`, as the first ruling says. The recheck reads it |
| `proof-2`, tier C | Repaired in the description and the report |
| `recheck-1`, tier A | #1233, by `RD-160`'s second ruling. Not this unit's |
| `recheck-2`, tier B | Repaired by the row of `50fe9a0be` and the report's reason for each engine. The short recheck reads it |
| `recheck-3`, tier A | #1234, by `RD-270`'s ruling. Not this unit's |
| `recheck-4`, tier C | Corrected in the first ruling's _Corrected_ |

The short recheck has no finding.

## What #1228 implements and what it doesn't

The records say the same as the code at the merge:

- **`RD-160`'s first ruling says _"Implemented by #1228"_.** It names its condition, that the former tab is in the bar, and the code meets it.
- **`RD-160`'s second ruling and `RD-270`'s ruling say _"Unimplemented"_,** and name #1233 and #1234. #1228 has neither repair: a bar without a drawn tab still takes the selected item at once, and the bar's first position is still taken once, from the box of the first frame. Both issues are open, and their links are to `6f7ecee47`, which stays on GitHub.
- **#1220 r5 and the pull request's description** say that a bar without a drawn tab is #1233's. The row in `tabs.browser.test.ts` names #1234 for its task of its own.

## The pull request's description

It has `Closes #1220`, and its title has no closing keyword. Each sentence holds at `8964325dd`: the repair, the action `observeIndicator`, the bar's search, the rows by set and the five more per element, the scrollable bar's row, and the case that #1233 has. No screenshot changes, and the unit has no baselines proposal.

## Not read by this acceptance

- No run of my own. The rows, the mutations and `verify` are the reviews' and CI's readings.
- Safari itself, and the painted pixels, which no review read either.
