# #590, a collapsed rail's label: recheck of `reviewer-2`

**Files read at `ff9df5f43`**, the head of `material-x/rail-label-wrap-1` and of #590, detached in slot e. **Diff reviewed:** `4a2dcdf01..ff9df5f43`, one commit, three lines of `tests/navigation/navigation-rail.spec.browser.test.ts`. Written by the reviewer on 2026-12-07.

**Governing record:** [`reviewer-2`](feature-proof-recheck-claude.md#reviewer-2) in the first recheck. Its required property: _"The comment claims no more than the record measured."_

**Verdict: `reviewer-2` is resolved, and the commit changes nothing else. I accept the unit at `ff9df5f43`.** `verify` run [47790535951](https://github.com/ausginer/material-x/actions/runs/47790535951) passed on `ff9df5f43`, its three engine jobs included. Run 47790279930 is on `4a2dcdf01`, the first recheck's `[noci]` commit, and skipped the engine jobs.

## Readings

1. **The comment** above R8's long-word `it.each` now reads: _"Of the three Playwright engines on Linux, none hyphenates English, so its word breaks between letters in each. Chromium and Firefox hyphenate German, and WebKit doesn't. Safari on macOS wasn't read."_ That is the scope of the report's _Which engines hyphenate_ and of the feature proof's [probe](checks/hyphenation.txt), and it claims nothing beyond them.
2. **Nothing else.** The diff changes only the comment's lines, and no statement moves. `oxfmt --check` and `eslint` pass on the file. The row's code is unchanged since `456d0fc10`, where the first recheck ran it unmutated and mutated in the three engines, so those runs stand.

## Findings

None.

## Scope

**Covered:** the diff `4a2dcdf01..ff9df5f43`; `reviewer-2`'s required property; format and lint on the changed file; `verify` on the head. **Not covered:** anything that the first recheck and the feature proof cover, which this commit doesn't touch.
