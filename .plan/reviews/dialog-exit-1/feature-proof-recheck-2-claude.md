# PR #1259, the row of the closing `mx-dialog`'s fade: second recheck

**Files were read at:** `c984155c1`, the head of `material-x/dialog-exit-1` and of PR #1259. Runs and mutations were made in the worktree of that branch, and each mutation and scratch file was removed.

**Scope:** `proof-4` of the [recheck](feature-proof-recheck-claude.md), and `090bdb4ae..c984155c1`: `tests/dialog/dialog-motion.browser.test.ts` alone, and the [report's section](../../dialog-exit-1/implementation-report.md#after-the-recheck) as a claim. **Governing record:** #944 r5. No source changed.

**Verdict: `proof-4` is repaired at `c984155c1`, in Chromium, Firefox and WebKit.** One finding is new: `proof-5`, tier C, in the same row and older than this change. It shows no defect of `mx-dialog`, and other rows of the file catch what it misses. `verify` passes on this head, run 52641680050, with its tests in Chromium only.

## proof-4

The row's result no longer depends on how long the press takes to return ([readings](checks/recheck-2-readings.txt)). The results are the same in the three engines.

| What was forced | Row at `090bdb4ae` | Row at `c984155c1` |
| --- | --- | --- |
| a wait of 1 s after the close, in all seven cases | 7 fail | 0 fail |
| mine: Escape held down for 1 s, in both layouts | 2 fail | 0 fail |

- **The held key is a real press that returns late.** The dialog closes when the key goes down, and the row goes on when the key comes up.
- **The fade is paused before it has run.** Each of the file's 16 pauses finds the fade at 0 ms, in the three engines. Seven are the changed row's, and nine are of the rows that close the dialog by `close()`. So the report is right that those rows needed no change.

## Finding

### The row's color check passes when the dialog is gone before the capture

**proof-5, tier C. To the architect: repair it here, or leave it.** It doesn't hold the pull request.

- **Current behavior:** the row compares the color drawn at the cover with a color that it computes after the capture, from the opacities at that time. When the dialog has gone by then, the computed color is the bare cover's, and so is the drawn one. The check passes with nothing drawn above the page.
- **Evidence:** I hid the layer one frame after the close. In Chromium, the cases of `close()` and `requestClose()` then pass in both layouts. They draw `255 0 0`, the cover, where the fading dialog gives `228 87 83` or `253 93 89`.
  - **The other cases catch it only when a frame comes before the press returns.** Of the seven cases, 3 fail in Chromium, 3 in Firefox and 1 in WebKit.
- **Why it is tier C:** the file still catches that change. In each engine, the row of the close that isn't delayed and the row of the page's endless animation fail in both layouts.
- **Where it comes from:** `5f7f5bb5d`. The old row fails in the same cases, so this change made nothing weaker. The feature proof missed it, because its mutation hid the layer at the close itself, and all seven cases catch that.
- **Required property:** the row fails when the fading dialog isn't drawn above the page at the capture.

## Runs

**The file, unmutated,** one engine at a time: 20 of 20 rows pass in Chromium, in Firefox and in WebKit, and none is skipped.

**The mutations, each repeated in the three engines.** None was read from the implementer's record alone. The counts are of the file's 20 rows.

| Change | Chromium | Firefox | WebKit | Of the row's 7 cases |
| --- | --: | --: | --: | --- |
| no transition of the closing dialog or its scrim | 18 | 18 | 18 | 7 |
| no transition of the closing dialog alone | 10 | 10 | 10 | 7 |
| no transition of the closing scrim alone | 11 | 11 | 11 | 7 |
| the layer hidden at the close | 16 | 16 | 16 | 7 |
| mine: the layer hidden one frame after the close | 8 | 8 | 6 | 3, 3 and 1: `proof-5` |

The first four agree with the report's counts. The report has the fourth in Chromium only.

**Baselines:** the change touches no image and has no proposal, so the `baselines` pass had nothing to inspect.

## Not checked

- **A press that is slow by itself.** Both forms force the delay, as the report's does.
- **Other test files,** and whether one of them waits for a press in the same way.
- **The source, the plan and the earlier findings,** beyond what this row needs. `proof-1` to `proof-3` stand as the recheck left them.
- **Format, lint, typecheck and the legacy scan,** which I didn't run. `verify`'s `static` job passes on this head.
- **The text of #944 r5,** which I took from the earlier recheck and the plan.
- Safari itself.
- **A quiet machine.** Other sessions ran tests meanwhile. One of my WebKit runs also overlapped the wait's run in Firefox, and I repeated that WebKit run alone.
