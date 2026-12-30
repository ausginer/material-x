# PR #1228, the tabs' indicator moves from the tab that was selected last (#1220): feature proof

**Files were read at:** `a38d66492`, the head of `material-x/tabs-indicator-1` and of PR #1228, against `main` at `6e7add69e`. Mutations and probes ran in the worktree, and each was reverted.

**Governing records:** [#1220](https://github.com/ausginer/material-x/issues/1220) revision 2, with [`repo:RD-160`](../../decisions/RD-160.md) property 8 at `77a57a6f9`. That file is the same at the head. The [report](../../tabs-indicator-1/tabs-indicator-report.md) was read as a claim.

**Verdict: #1220 revision 2 is proved at `a38d66492`,** for `mx-tabs` and `mx-link-tabs`, in Chromium, Firefox and WebKit. One case that the contract doesn't name changes with the repair, and in WebKit it sometimes loses its motion (proof-1, tier A). Its question is the architect's: which tab the motion leaves there. One sentence of the pull request's description is misleading about that case (proof-2, tier C).

**`verify` passes on this head,** in Chromium ([run 52346992998](https://github.com/ausginer/material-x/actions/runs/52346992998)). The unit changes no drawing at rest and has no baselines proposal, so there was no image to inspect.

## Findings

### A tab that is appended and left in the same task: the motion starts at a tab that no frame has drawn, and in WebKit there is sometimes none

**proof-1, tier A, on the contract. It is routed to the architect.**

- **Current behavior:** in one task, the page deselects the first tab, appends a selected one and selects a third.

  |  | Chromium, Firefox | WebKit, `mx-link-tabs` | WebKit, `mx-tabs` |
  | --- | --- | --- | --- |
  | `main` | Starts at the first tab | Starts at the first tab | Starts at the first tab |
  | The repair | Starts at the appended tab | Starts at the appended tab | Starts at the appended tab, or **has no motion** |

- **Evidence:** [readings](checks/next-motion-start.txt) and [probe](probes/next-motion-start.browser.test.ts.txt). In WebKit, in 12 new pages with 3 rounds each, `mx-tabs` had no motion in 10 of 36 rounds with the repair and in none on `main`. The unit's own row, with its skip removed, failed for that reason in 1 of 8 runs, and on `main` the third tab had a motion in each of 8. In a single page with 40 rounds the case didn't show. The author read the cause: WebKit can lay out the appended tab without its style sheet in that task, so its indicator has no box. I didn't read why.
- **Why it is a problem:** the visitor last saw the indicator at the first tab. With the repair it jumps to a place where it was never drawn and moves from there, or in WebKit sometimes doesn't move. On `main` it moves from the place where the visitor saw it.
- **What the contract says:** by its words, property 8 asks for the repair's start, because the appended tab is the former one. Then WebKit sometimes breaks the property. If the property means the indicator that the visitor saw, `main` was right in this case, and the repair is wrong in the three engines. Neither #1220 nor `repo:RD-160` says which.
- **What depends on it:** only this case needs the container's update of `shown` at a join. Without that update, every other row still passes in the three engines ([mutations](checks/mutations.txt), "A join doesn't update"). A tab that the page inserts before the others takes another path, a read in the same task, and starts at the inserted tab too.
- **A neighbor that doesn't change:** when the page removes the first tab instead of deselecting it, all in one task, there is no motion, on `main` and with the repair, in the three engines.
- **Required property:** the contract says where the motion starts when no frame has drawn the tab that was selected last, and the three engines do that each time.

### The description says that `main` has no motion in WebKit either

**proof-2, tier C, on the pull request's description and the report.**

- **Current text:** the description says _"WebKit sometimes lays that tab out without its style sheet in that task, on `main` too, and then there is no motion."_ The report says of the lost motion that the probe read it _"with `TabsCore.ts` of the base too"_.
- **Why it is a problem:** the missing box is on `main` too, and the missing motion isn't. On `main` the motion starts at the first tab, which has a box. A reader takes proof-1's loss for an old one.
- **Evidence:** parts 2 and 3 of the [readings](checks/next-motion-start.txt).
- **Required property:** both texts say that the lost motion comes with the repair.

## The author's two questions

- **The case that the contract doesn't name is a finding,** proof-1.
- **The surviving mutation isn't one.** It survives in the three engines. By reading, the first and the last of two selected items differ only when two items other than `shown` are selected and `shown` isn't. `repo:RD-160` property 3 rules that out: a page selects one item of a container. No order of the contract's own steps passes through that state.

## The required properties

| Property | State | How |
| --- | --- | --- |
| Property 8, the page then selects a third tab | Holds | The row fails on `main` in the three engines, at 84px and not at 726px |
| Property 8, the first tab is deselected a frame later | Holds | The same |
| Property 8, the page selects the first tab again | Holds | The row fails on `main` in the three engines, with no motion |
| #1220 property 1, no item is selected | Holds | The guard passes on `main`, and fails in the three engines when a read drops an unselected item |

The numbers are Chromium's. WebKit's JSON report gives the failing line and no value, and the probe reads the same start there.

**The probe also read, a frame later,** the width of the start, a tab that the parser inserts, a selected tab that moves to the end, and tabs that a page's own element passes on. Each motion starts at the place and the width of the tab that was selected last, in 40 of 40 rounds for each element and engine.

**The bar's scroll,** by reading: `shown` is the selected item at each point where the scroll reads it, so the search that the unit removes found nothing else. The rows of #1214 pass, and one of them fails without the update at a report.

## Runs

**The affected files, unmutated,** one engine at a time: the five test files of the tabs without the visual one, and the eight shared files that the report names.

|          | Passed | Failed | Skipped |
| -------- | -----: | -----: | ------: |
| Chromium |   1114 |      0 |       0 |
| Firefox  |   1101 |      0 |      13 |
| WebKit   |   1094 |      0 |      20 |

These are the report's totals. The rows of `tabs-reduced-motion` that run in WebKit also passed in 8 more runs there.

**The mutations repeated in the three engines** are all of the report's, and `TabsCore.ts` of the base. The counts are of failing rows, for both elements ([rows](checks/mutations.txt)).

| `TabsCore.ts` | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| Of the base | 10 | 10 | 8 |
| A read changes `shown` only when it has left the bar | 2 | 2 | 2 |
| A read keeps a `shown` that has left the bar | 2 | 2 | 2 |
| A report doesn't update `shown` | 4 | 4 | 4 |
| A join doesn't update `shown` | 2 | 2 | 0 |
| `shown` is forgotten when no item is selected | 11 | 11 | 11 |
| A read drops an unselected `shown` | 2 | 2 | 2 |
| The scroll reads a `shown` that isn't selected | 2 | 2 | 2 |
| Of two selected items, the last counts | 0 | 0 | 0 |

- **They agree with the report.** No mutation was read from the record alone.
- **WebKit's two differences** are the row for the same task, which doesn't run there. The row says why, so the difference itself isn't a finding.

## Not read

- Safari itself, and the painted pixels. The readings are the indicator's box at the start of the motion.
- Why WebKit lays out the appended tab without its style sheet.
- The other files of the package in Firefox and WebKit, which the merge queue runs.
