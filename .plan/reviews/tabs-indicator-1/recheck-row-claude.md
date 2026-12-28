# PR #1228, the row for the bar's search (#1220): short recheck

**Files were read at:** `59d93edd2`, the head of `material-x/tabs-indicator-1` and of PR #1228. The row is of `50fe9a0be`.

**Governing records:** [#1220](https://github.com/ausginer/material-x/issues/1220) revision 5, with [`repo:RD-270`](../../decisions/RD-270.md) property 2, and the [ruling](../../tabs-indicator-1/recheck-ruling.md) on the [recheck](recheck-claude.md).

**Verdict: #1220 revision 5 is proved at `59d93edd2`,** for `mx-tabs` and `mx-link-tabs`, in Chromium, Firefox and WebKit. There are no findings. The rest of the contract rests on the recheck at `4bd0af7a1`, because no production file changed since.

**`verify` passes on this head,** in Chromium ([run 52381202999](https://github.com/ausginer/material-x/actions/runs/52381202999)).

**Scope:** the new row alone, as the ruling says, with the report and the description of #1228.

## What was read

| Question | Answer |
| --- | --- |
| Is it the row that revision 5 asks for? | Yes, for both elements and in the group that it names: 20 tabs in a bar that isn't scrollable, the three changes in one task outside a frame's callbacks, and a reading in the next frame |
| Does it pass in the three engines? | Yes. In WebKit in 6 runs of 6 |
| Does it fail in WebKit without the search? | Yes, for both elements, in 3 runs of 3, and no other row of its file does. It passes in Chromium and Firefox, as revision 5 says |
| Does it pass on `main`? | Yes, in the three engines, with `TabsCore.ts` of `6e7add69e` |
| Did a production file change since `4bd0af7a1`? | No. In `packages/`, only `tabs.browser.test.ts` did |
| Does the report say what the ruling asks for? | Yes: the row and the totals, the mutation in the three engines, the reason for each engine, when WebKit leaves a tab without its sheet, and the corrected ruling |
| Does the description? | Yes: the row, and that a bar without a drawn tab is #1233's |

**The runs** ([list](checks/recheck-row.txt)): the three behavior files of the tabs give the report's totals.

|          | Passed | Failed | Skipped |
| -------- | -----: | -----: | ------: |
| Chromium |    143 |      0 |       0 |
| Firefox  |    136 |      0 |       7 |
| WebKit   |    131 |      0 |      12 |

**The mutation repeated in the three engines** is the one without the search. The others stand from the [recheck](checks/recheck-mutations.txt).

## The recheck's findings

- **`recheck-1`** is [#1233](https://github.com/ausginer/material-x/issues/1233), and **`recheck-3`** is [#1234](https://github.com/ausginer/material-x/issues/1234). Both are open and aren't this unit's.
- **`recheck-2`** is repaired by the row and the report's new reason.
- **`recheck-4`** is corrected in the [first ruling](../../tabs-indicator-1/feature-proof-ruling.md#corrected).

## Not read

- Safari itself.
- The architect's readings and trials for #1233 and #1234, which their own units prove.
- The other files that use the tabs. They ran at `4bd0af7a1`, with the same production files.
