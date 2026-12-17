# #806's recheck: the five rulings on the feature proof

The reviewer's recheck of pull request #806, limited to the [rulings](../../safari-triage-1/safari-tests-plan.md#the-rulings-on-the-feature-proof) on the [feature proof](feature-proof-claude.md). It reads branch `repo/safari-triage-1` at **`673cf41c252adef3f3f9eb1a3229229a26460e9b`**, against #650 r7, #790 r2 and #791 r2, with [`repo:RD-12`](../../decisions/RD-12.md) property 5 as amended at `c17064b77`. The tests changed last in `1a1a2ab70`.

**Verdict: accepted. The five findings are closed, and #650, #790 and #791 are met.** One new finding, recheck-1, is about a form that no row has. It doesn't hold the merge.

| Finding | State | What shows it |
| --- | --- | --- |
| proof-1 | Closed | With Safari simulated, the six tagged rows of the [probe](probes/conditional-tag.browser.test.ts.txt) are skipped and its untagged row runs. Without the hook, the four rows with a condition of their own fail |
| proof-2 | Closed | The four new rows pass in `verify`'s three engines, with no new skip. Each fails in Chromium, Firefox and WebKit when a press gives the package's elements no focus. The four rows with a key stay, and pass there |
| proof-3 | Closed | The three rows expect the events of their click, and fail in the three engines when `clickCentre` presses nothing |
| proof-4 | Closed | The comment of `capture()` names the descendant and the reason, as #790 r2 asks |
| proof-5 | Closed | #650 r7 no longer names the row. Nothing was owed in the code |

**#650 is met.** A tagged row with a condition of its own is skipped, as r7 now asks, and `verify` still runs and passes the limited rows. The untagged reset's witness is the feature proof's, in three engines, and the refusal that it reads hasn't changed. Its Safari witness is run 49820021429 on `5db52f674`, which still stands, as the next section says.

## No Safari run is needed

The claim holds.

- **Today's skipped rows don't change.** With Safari simulated in Chromium, the 34 files with a tagged row skip the same 461 rows as at the feature proof, 457 of them tagged. The hook skips none of them, because the tag's own `skip` takes each row first.
- **An untagged row gets nothing new in Safari** but a hook that reads its tags and returns. The other changes since `5db52f674` are two comments and the rows of three files.
- **Nine rows are without a reading in Safari,** and the report's list is whole: the four new rows, and five chip rows whose expectation changed. No other row's code changed.

## Finding

### A tagged row can throw in Safari before the hook skips it (recheck-1)

**Tier C. Route: the architect, for the text of `RD-12` or a later unit.**

- **Current behavior:** the skip is made in a `beforeEach`. Vitest runs an `aroundEach` and an automatic fixture before it. When one of these calls a command, a tagged row with `it.skipIf` or `it.runIf` fails with _"emulateForcedColors needs Playwright"_ with Safari simulated, and passes unmutated.
- **Contract:** `RD-12` property 5: _"A Safari project skips each row with the tag, whatever other condition the row or its `describe` has"_, and _"So `verify` fails on a row, a hook or a shared helper that would throw in Safari."_
- **Why it is a problem:** it is what is left of proof-1. It needs a condition on the row and one of these two together. No test of material-x uses `aroundEach` or `it.extend`, so nothing depends on it, which makes it C. #650 r7's witness doesn't reach it.
- **Evidence:** the [probe](probes/recheck-more-forms.browser.test.ts.txt) and its [readings](checks/recheck.txt). The other forms in it are skipped: a reset in an `afterEach`, an emulation in a `beforeEach`, `.for`, `retry`, `repeats`, `.fails`, and a nested `describe`.
- **Required property:** the sentence holds for these two as well, or `RD-12` says that it doesn't cover them.

## Scope

- **Read:** the diff from `5d3da9cca` to the head; the rulings, the report and `RD-12`'s amendment; the three findings with `node .scripts/finding.ts`; the logs of `verify` runs 49830697320 and 49853413816.
- **`verify`:** [49853413816](https://github.com/ausginer/material-x/actions/runs/49853413816) passes in full on `1a1a2ab70`, and the unmutated pass in Firefox and WebKit is that run's. The head adds records only, and its run [49859662721](https://github.com/ausginer/material-x/actions/runs/49859662721) passes. `main` has one commit that the branch doesn't, #779, and its new test file calls none of the three commands.
- **Repeated in the three engines:** a press that gives no focus, and `clickCentre` without a press. The three changed test files were also run unmutated in each.
- **In Chromium alone:** Safari simulated, with and without the hook, as #650 r7 asks.
- **Read from the implementer's record alone:** a press that focuses nothing, a native button included. With it, the four new rows pass in Chromium.
- **Baselines: none owed.** No source and no visual row changes, and there is no proposal.

**Not covered:**

- No Safari run was started. The nine rows, and the hook itself in real Safari, have no reading there until the first scheduled run after the merge.
- The points of the feature proof that the rulings don't touch weren't read again.

## The merge of `main` at `86a880f47`

A second recheck, limited to what came after `3b23eb936`: the merge `4a50d0931`, and the report's [section on it](../../safari-triage-1/safari-tests-report.md#the-merge-of-main-at-86a880f47) in `35a55fd27`. It reads the branch at **`35a55fd274bb513d320c985882ee4b1441c1840e`**. The [readings](checks/merge-recheck.txt) are in Chromium.

**Verdict: accepted at `35a55fd27`. No finding.** The acceptance at `3b23eb936` stands for this head.

- **The resolution keeps both sides.** The import block has #809's two menu modules and this unit's `pressFocuses`. Git's own merge of the two parents differs from `4a50d0931` in that hunk alone.
- **The unit is unchanged by the merge.** Outside `.plan`, its diff against `main` is the one that was accepted, but for the context lines of that import. The one other file that both sides changed is `tooltip.fixtures.ts`: this unit's Option-Tab is in `tabOnto`, which #809's five rows use.
- **The report's section is true.** The new rows are 3, 2 and 58. With a press, a click, a drag and a picture made to [throw](probes/merge-no-press.txt), all 63 pass, so none depends on a press (#791), a click (#792) or a picture (#790). None is tagged, so none calls a command that needs Playwright (#650). None is about the menu's colour or the switch (#788, #789). Scroll bars (#793) and the window (#796) are repaired for every file that a Safari project runs. The site has no Safari project.
- **The count of 476 passed and 2 skipped** in Chromium repeats.
- **`verify`** [49877022142](https://github.com/ausginer/material-x/actions/runs/49877022142) passes on this head at its second attempt, with as many skipped rows in each engine as on `1a1a2ab70`. The first attempt's one failed row is PK3's of the site's colour picker, with #814's error. This unit changes no file of the site.

**Not covered:** the 63 rows have no reading in Safari, as the report says, and neither has the question whether Safari matches `:focus-visible` on a button that gets its focus back. The first scheduled run after the merge of #806 reads them. #809 and #779 themselves weren't reviewed again, and no mutation was repeated, because the merge changes no mechanism of this unit.
