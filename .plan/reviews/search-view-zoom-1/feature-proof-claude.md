# PR #908, the docked search view's height on a zoomed page: feature proof

**Files were read at:** `263fbfaff`, the head of `material-x/search-view-zoom-1` and of PR #908, in slot l, clean and equal to `origin`. The last commit that changed more than records is `69028ca15`. **Change reviewed:** from `2174350cd`, where the branch starts, to the head. Each mutation was reverted after its run.

**Governing records:** #903 r2, with [`repo:RD-113`](../../decisions/RD-113.md) property 6. The [report](../../search-view-zoom-1/search-view-zoom-report.md) is the implementer's.

**Lens:** feature proof. Every claim comes from my own reading or from a run I made, unless it names the record that it comes from.

**Verdict: #908 is accepted at `263fbfaff`.** In Safari 27.2 the row that showed the fault passes, and the four numbered items of #903 are done as written. One finding, proof-1, of tier C: a row that is missing, from before this unit. The acceptance doesn't wait for it.

## What #903 requires

| Required | Holds | Evidence |
| --- | --- | --- |
| The row _"should be two thirds of the window tall with 30 results"_ passes in Safari 27.2 | Yes | The log of [run 50871695897](https://github.com/ausginer/material-x/actions/runs/50871695897) at `612e9e6e6`: Safari 27.2, macOS 26.7.3 (25G342), and the row passes with the file's other 58. At `2174350cd`, run 50800932436 gives 720 for 480 |
| The run's other failures are known | Yes | I compared the two runs' logs by name and by the first line of each error. 28 rows fail and 29 did. None is new, none has another error, and only #903's row is gone. Which of them are #787's and which #904's is the triage's |
| The window file's 59 rows pass in the three engines, unchanged | Yes | The file isn't in the diff. My run in Chromium, and `verify`'s Firefox and WebKit jobs |
| 1. The declaration, and no other | Yes | `min(200% / 3, 100% - clamp(…))`, with the `clamp()` of `2174350cd`. It is the only declaration in the diff |
| 2. The tolerance, on that row alone | Yes | The row accepts less than 0.05px, in both directions, and compares its other two values exactly. Both cases fail with `199%` in the three engines (M1) |
| 3. The comment | Yes | It says the three things, and no longer that the division is outside `min()` |
| 4. The note in the plan of #770 | Yes | Item 6 keeps its text and ends with the note, word for word |

**CI** ([readings](checks/ci.txt)). `verify` passes in full at `612e9e6e6`, in [run 50858030195](https://github.com/ausginer/material-x/actions/runs/50858030195), and with its records job alone at the head, in run 50879787955. The view's three files pass in its `firefox` and `webkit` jobs. Its visual rows pass with no changed baseline, so there is no proposal to inspect.

## The height at other zooms

My [probe](probes/review-probe.browser.test.ts.txt) opens the view with 60 results in 72 cases in each engine: six zooms from 0.5 to 2, on the root or on the view, in two windows, with the bar at the top, a quarter down and halfway down ([readings](checks/probes.txt)).

- **The height is right in each case:** the lesser of two thirds of the window and the room below the view's top, or the least height. It is at most one layout unit less, and the view never ends below the window.
- **Four cases in Chromium and in WebKit are marked `OFF`,** all at a zoom of 0.8 with the bar halfway down. The view is right in them. Its last result, scrolled to the end, is 0.23px past the window's edge. In Chromium the declaration of `2174350cd` gives the same four, so it isn't the unit's.

## Mutations

Rows that fail, of the 177 of the window file and the spec file ([output](checks/mutations.txt)). WebKit skips one row of the spec file.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1: `199%` for `200%` | 3 | 3 | 3 |
| M2: the declaration of `2174350cd` | 0 | 0 | 0 |
| M3: M2 with its numbers multiplied by 1.5, as Safari 27.2 does at that zoom | 6 | 6 | 6 |
| M4: no limit of two thirds | 3 | 3 | 3 |
| M5: no limit of the room | 3 | 3 | 3 |
| M6: `dvh` for the percentage in the two thirds | 1 | 1 | 1 |
| M7: `dvh` for the percentage in the room | 0 | 0 | 0 |

- **M2 survives as #903 says.** Only Safari 27.2 shows the fault, and run 50800932436 is that mutation's run there. M3 gives the 720px that Safari gave.
- **M7 is proof-1.**
- **Read from the implementer's record:** no mutation. His only one is M1, which I repeated.

## Finding

### proof-1: no row reads the room below the view on a zoomed page

**Tier C.** It is from before this unit: #779 added the rows, and #903 asks that they stay unchanged.

- **Finding.** Under a CSS `zoom`, no row has a view whose height the room limits.
- **Current behavior.** The shipped style is right there in the three engines, in the probe above. But with `100dvh` for `100%` in the room (M7), all 177 rows pass, and the view is wrong. In Chromium, in a window 720px tall at a zoom of 1.5, with the bar at 360px, the view ends 120px below the window. In a window 901px tall it ends 151px below.
- **Why it is a problem.** This is the second half of #903's fault: _"The room below the view's top is multiplied twice."_ The row that shows the fault has its bar near the top, so it reads only the two thirds. A Safari run would not show the other half.
- **In Safari 27.2, that half is inferred and not read.** I read WebKit's source at `WebKit-7625.2.8.18.3`, one patch before the runner's build. `CSSCalcTree+Simplification.cpp` folds `200% / 3` into one percentage, in its step 9.4. A subtraction is a node of its own, not a product with a number. So no number is left in the new declaration for the zoom to multiply.
- **Required property.** `repo:RD-113` property 6: the view is no taller than the room from its top to the window's bottom, and a CSS `zoom` changes none of this. A row fails when a zoomed view low in the window passes its bottom.

Whether to add the row, and where, is the architect's.

## Scope

- **Read:** the whole diff, #903 r2, `RD-113` property 6, the report, and the logs of the two Safari runs and of `verify`'s three engine jobs.
- **Run locally:** the view's three test files in Chromium, 243 passed. The seven mutations and the probe in the three engines, one engine at a time. Another session's test run was open on this machine during them.
- **The report's sizes** are those of CI's size report on the pull request: `search/search-view` is 10 bytes smaller and `complete` 140 bytes larger. I didn't build them. #903 doesn't bound them.
- **Not run:** the browser's own zoom in Safari, Safari 27.3 and Safari on iOS. I started no Safari run.
