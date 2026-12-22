# #918 (Closes #914 r1): recheck of `reviewer-3`

**Files read at `703982f36`**, the head of `material-x/fab-label-1` and of #918, in slot e. The change read is `2cc852237..703982f36`.

Written by the reviewer on 2026-12-22, on the coordinator's task.

**Governing records:** [#914](https://github.com/ausginer/material-x/issues/914) revision 1, the [first recheck](recheck-claude.md) at `067819338`, and section _The repair after the recheck_ of the [report](../../fab-label-1/fab-label-report.md).

**Verdict: `reviewer-3` is resolved, there is no new finding, and #918 is accepted at `703982f36`, on the condition that `verify` passes there.** Run [51001057900](https://github.com/ausginer/material-x/actions/runs/51001057900) was in progress when I read it, and the coordinator follows it.

## Scope

- **Read:** the whole change. It touches the command, its declaration, the rows' use of it and the unit's record, and no product file. So the feature proof and the first recheck stand for the rest.
- **Ran locally**, one engine at a time ([transcript](checks/recheck-2-runs.txt)): `fab-label.browser.test.ts`, the only file that uses the command, in WebKit and Chromium; the mutations below; and the first recheck's [probe](probes/recheck.browser.test.ts.txt) in WebKit.
- **Not run:** Firefox, where the name rows don't run, and every other file. They are `verify`'s.
- **Baselines:** no proposal is recorded, and none is owed.

## `reviewer-3`: resolved

- **The command** returns `null` for a FAB in a frame with `aria-hidden="true"`, `inert`, `visibility: hidden` or `display: none`. It returns the role and the name for an exposed one, and an exposed FAB with no label still reads as a button with an empty name. Its documentation, in both places, says so.
- **The rows can now fail** when WebKit hides the FAB, as Chromium's do (K2). The new condition is what makes them fail: without `!ignored`, all of them pass again (K3).
- **What held before still holds:** the names of the probe's 9 labels are the same as in the first recheck. A host or an element that doesn't exist throws, and a click through the provider arrives after a reading.

## The mutations

| Mutation | WebKit | Chromium |
| --- | --- | --- |
| None | 140 of 140 rows pass | 140 of 140 rows pass |
| K2: `aria-hidden="true"` on the rows' frame | 32 of 32 name rows fail | 32 of 32 name rows fail |
| K3: K2, without `!ignored` in the command | all pass | not run |
| K1: Playwright's private member renamed | 32 of 32 name rows fail | not run |
| N1: the label's rule without `white-space: nowrap` | 12 name rows fail | not run |
| M2: the label's rule with `display: none` | 24 name rows fail | not run |

K1 and K3 change the WebKit command, which Chromium doesn't call. N1 and M2 in Chromium are read from the first recheck.

## Findings

None.
