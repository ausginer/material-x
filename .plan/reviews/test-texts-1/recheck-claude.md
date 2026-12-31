# Recheck of the comment inside `resizeObserved` (#1227 r0, #1231 r0, #1254)

**Verdict at `627dbc1c2`: the unit is proved. `reviewer-1` is repaired, and there is no new finding.** #1231 and #1227 both hold. `verify` had just started on this head, and nothing is accepted before it passes.

**Read at** `627dbc1c2`, against the [feature proof](feature-proof-claude.md) at `8ce158b15`. **Scope:** what changed since then outside the review's own records, which is the comment inside the helper and one passage of the [report](../../test-texts-1/test-texts-report.md). Nothing was run: the two texts were read against the [recorded readings](checks/resize-observers.txt).

## reviewer-1: repaired

The comment now says: _"This observer is created in the call, so in every browser its first report comes in the frame that it starts observing in, after the reports of the observers that were observing already."_

- **It speaks of the helper's own observer alone,** and no longer of every observer that starts observing.
- **It holds in Chromium, Firefox and WebKit.** An observer created in the frame reports after the one that observed already, in ten of ten readings in each engine. In the 13 cases of an observer that was observing before the call, the helper resolves after its report, in the call's frame.
- **It agrees with the comment above the function,** which didn't change. A size that another observer's callback changes is reported later still, and the comment above says so.

**The report's new passage is true.** It says that an observer created earlier reports before the others in Chromium when it observes for the first time, and in Chromium and WebKit when it disconnected and observes again. The readings say the same.

## The rest of the unit

The feature proof's results stand. The helper's code, the row of #1231 and the site's source are as they were at `8ce158b15`, so its runs and mutations in the three engines still apply.

**`verify`:** [run 52578956584](https://github.com/ausginer/material-x/actions/runs/52578956584) on this head was in progress. The runs on `8ce158b15` and `7f4918ba1` were canceled, so neither gives a pass.
