# #834: the documentation of Safari before 27.3, and the dialog's row

The reviewer's feature proof of pull request #834 against #787 r3, properties 1, 2 and 4, with `repo:RD-151` property 13 and `repo:RD-113` property 11 at `f90d42b5e`. It reads branch `material-x/safari-closedby-1` at **`dee585a6aaea1c6456d9ab897624bef9a381aca6`**.

**Verdict: accepted at `dee585a6a`. Properties 1, 2 and 4 hold.** One finding, proof-1, is a test's comment. It doesn't hold the merge. Property 3 is out of scope, and #787 stays open for it.

| Property | Met | What shows it |
| --- | --- | --- |
| 1, the documentation | Yes | The six places that the property names have their text, and each sentence agrees with the readings below |
| 2, the decisions | Yes | `RD-151` property 13 and `RD-113` property 11 record the limit. Since `f90d42b5e`, only their status sentences changed |
| 4, the row | Yes, but for Safari 27.3 | It opens its dialog by a real click, and passes in Chromium, Firefox and WebKit in `verify`, and locally, in its file and alone. Its reading on Safari 27.3 is property 3's run |

**No behaviour changes.** In `src`, the diff changes doc comments and two `.mdx` pages, and the size report has 0 in each row.

## The sentences against the readings

The readings are [`safari-runs.txt`](../../safari-triage-1/checks/safari-runs.txt), of released Safari.

| Sentence | 27.2 | 27.3 |
| --- | --- | --- |
| `closedby="any"` closes the dialog on a click outside from 27.3. Before that, the click does nothing | The engine has no `closedBy`. The click fires no event and the dialog stays open (run 49572733883) | The same rows pass (run 49564829746) |
| A click on the scrim closes a docked search view from 27.3. Before that, the click does nothing | The three rows of the scrim fail, and the view stays open (run 49572733883) | They pass (run 49564829746) |
| Before 27.3, Escape in an open menu or an open select in the dialog closes the dialog too | Both close, for `mx-menu` and `mx-select` (runs 49547875556 and 49572733883) | The dialog stays open for both (run 49564829746) |

Two limits of these readings. Versions before 27.2 have none: there, the sentences rest on the finding, which says _"27.2 and earlier"_. The 27.3 readings are at `9553cf85f`, before #779 changed the search view. Property 3's run reads the view as it is now.

**The pull request's description is true,** with its claim that the dialog's test file passes in the three engines, which repeats here. It says `Refs #787`, as the finding asks.

## Finding

### The row's comment says "In Safari" of what only 27.3 does (proof-1)

**Tier C. Route: the implementer, or the next change of the file.**

- **Current behavior:** the new comment in `dialog.browser.test.ts` reads _"In Safari, Escape closes a dialog that opened without a user's press, whatever the page's listener does. A native dialog does the same."_ It names no version.
- **Contract:** #787 r3 says of the row: _"fails on 27.3 only"_, and property 4: _"With its dialog opened by the script, it fails on Safari 27.3 only"_.
- **Why it is a problem:** the weekly Safari run still has 27.2, where the comment is false. A reader who checks it there finds that the press isn't needed, and may remove it.
- **Evidence:** run 49572733883, on 27.2: opened by a script with `cancel` prevented, an `mx-dialog` and a native dialog stay open on three Escapes. Run 49564829746, on 27.3: both close on the first.
- **Required property:** the comment is true of each Safari version that it covers.

## Scope

- **Read:** the whole diff from the merge base `4398cac69`, #787 with `node .scripts/finding.ts 787 r3`, the two decisions, the Safari readings and their probes, and the pull request's description.
- **`verify`:** [50044977870](https://github.com/ausginer/material-x/actions/runs/50044977870) passes in full on this head. The dialog's and the search's files pass in its `firefox` and `webkit` jobs, and the unmutated pass there is that run's. Locally, in Chromium, the dialog's files and the search view's pass: 344 passed, 1 skipped.
- **Mutations, repeated in the three engines** ([readings](checks/rows-and-mutations.txt)):
  - _The row's dialog opened by the script:_ survives in each engine, in its file and alone. The contract says why: it fails on Safari 27.3 only.
  - _The dialog ignores the page's prevented `cancel`:_ the row fails in each engine for Escape and for `requestClose()`, so it still holds its subject.
- **Mutations read from the implementer's record alone:** none.
- **Baselines: none owed.** No visual row changes, and there is no proposal.

**Not covered:**

- No Safari run was started, as the task asks. The same lines of the row passed on Safari 27.3 as a trial repair, in run 49572733883.
- A rich tooltip open in a dialog, before 27.3, has no reading for Escape. The contract doesn't name it, and neither does the documentation.
