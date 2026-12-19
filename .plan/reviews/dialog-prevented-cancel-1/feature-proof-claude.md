# #842: when a page can't keep a dialog open on Escape, and the example of unsaved changes

The reviewer's feature proof of pull request #842 against #835 r2, with `repo:RD-151` property 4 as its fifth amendment states it. It reads branch `material-x/dialog-prevented-cancel-1` at **`02c3f057012604b1b4e88998ebf0ba4288365668`**.

**Verdict: accepted at `02c3f0570`. Property 4 of the decision and properties 1 to 3 of the finding hold in Chromium, Firefox and WebKit.** One finding, proof-1, is a sentence of the record. It doesn't hold the merge.

| Property | Met | What shows it |
| --- | --- | --- |
| `RD-151` property 4 | Yes | The new row passes in the three engines, in its file and alone, and fails in each when the host's `cancel` is always cancelable |
| 1, the documentation | Yes | The class's description, the `@event cancel` line and _Opening and closing_ each say that the browser can close the dialog on an Escape whatever the page does, and that `cancelable` is then false |
| 2, the example and the story | Yes | In both, Escape pressed until the form closes leaves no question open. Without the condition on `cancelable`, the question stays open. The page's text has the three statements that the property asks for |
| 3, the story's edits | Yes | Opened again after an Escape closed it, the form asks at the first Escape. After `save` or `discard` it closes without a question |

**No behaviour of the element changes.** In `dialog.ts`, the diff changes doc comments only.

## The other points of the task

- **The merge of `main`, `716aea44c`:** `RD-151.md` has #834's fourth amendment, its property 13 and its note of what it replaced, word for word as on `main`, and then the fifth. #834's sentences on Safari before 27.3 stay in `dialog.ts` and `dialog.mdx`.
- **proof-1 of [#834's feature proof](../safari-closedby-1/feature-proof-claude.md) is repaired.** The comment says that in Safari 27.3 both dialogs close when opened without a press, and that in 27.2 both stay open. [The readings](../../safari-triage-1/checks/safari-runs.txt) say the same: run 49564829746 for 27.3, and run 49572733883 for 27.2.
- **The rendered Dialog page,** read in Chromium from a local `just docs-build`: both sections, the example's code and the Events table show the new text, with no page error. The story in that build behaves as properties 2 and 3 say.
- **The pull request's description is true.**

## Finding

### The record says "the second or the third Escape" of a new document, where it is the third (proof-1)

**Tier C. Route: the architect.**

- **Current behavior:** the fifth amendment of `RD-151` says of Chromium, Firefox and WebKit: _"In a new document it is the second or the third Escape"_, and cites `mx-dialog.txt`. _What happens_ in #835 has the same sentence.
- **Why it is a problem:** the cited probe ran its six cases one after another in one document, so only its first case read a new one. The second Escape is a reading of a document that had earlier dialogs. A reader also learns only that an earlier dialog can raise the number, while these readings show one refusal fewer after some.
- **Evidence:** run alone, each of the probe's four Escape cases closes the form on the third Escape, in the three engines ([readings](checks/rows-and-mutations.txt)). Run together, two of them close it on the second. `earlier-dialogs.txt` agrees: with nothing earlier, the page refuses two.
- **Required property:** what the record says of a new document is what a new document does.

The documentation and property 4 state no number, so neither is affected. Safari 27.3's second Escape has its own sentence and its own reading.

## Scope

- **Read:** the whole diff from `cbf54f978`, #835 with `node .scripts/finding.ts 835 r2`, `RD-151`, the unit's report, probes and readings, the Safari readings, and the pull request's description.
- **`verify`:** [50069893026](https://github.com/ausginer/material-x/actions/runs/50069893026) passes in full on this head, and the unmutated pass of the dialog's files in Firefox and WebKit is that run's. Locally, in Chromium, they pass: 105 passed, 1 skipped.
- **Mutations, repeated in the three engines** ([readings](checks/rows-and-mutations.txt), [the review's probe](probes/review.browser.test.ts.txt)), each caught in each engine:
  - _The host's `cancel` is always cancelable:_ the new row fails.
  - _The dialog ignores the page's prevented `cancel`:_ the new row and the three rows on a prevented `cancel` fail.
  - _The story asks without the condition on `cancelable`:_ the question stays open.
  - _The story forgets the edits at each `close`:_ the form opened again closes without a question.
  - _The page's example asks without the condition:_ the question stays open. The probe runs the code that the page shows.
- **Mutations read from the implementer's record alone:** none.
- **Baselines: none owed.** No visual row changes, and there is no proposal.

**Not covered:**

- **Safari.** No run was started, as the task asks. On released Safari 27.2, the page refused each of three Escapes, with each `cancel` cancelable (run 49572733883), and no reading goes further. If that Safari never closes the dialog, the new row ends there at its timeout and fails. That version is below the floor of `repo:RD-20` property 1, so nothing is owed, but a Safari run on 27.2 may show it.
- The back gesture of Android, which the finding also lists as not read.
