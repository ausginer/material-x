# PR #1259, a page's animation and the size limits of a closing `mx-dialog`: recheck

**Files were read at:** `8cac70fc2`, the head of `material-x/dialog-exit-1` and of PR #1259. Runs and mutations were made in the worktree of that branch, and each mutation was restored.

**Scope:** `proof-1` and `proof-2` of the [feature proof](feature-proof-claude.md), and what changed since it: the shared hook `useDialogLayer` and the rows of two test files. **Governing records:** #944 r5, [`repo:RD-151`](../../decisions/RD-151.md) property 11, [`repo:RD-159`](../../decisions/RD-159.md) property 6, and the [ruling](feature-proof-ruling-claude.md). The [report](../../dialog-exit-1/implementation-report.md#after-the-feature-proof) was read as a claim.

**Verdict: `proof-1` and `proof-2` are repaired at `8cac70fc2`, in Chromium, Firefox and WebKit, and the repair holds on both sheets themselves.** One finding is new: `proof-4`, tier B, a row of this unit that can fail on a busy machine when the element is right. It shows no defect of `mx-dialog`. `verify` passes on this head, run 52621026785, in Chromium only.

## The findings of the feature proof

| Finding | State | Evidence |
| --- | --- | --- |
| `proof-1`, tier A: a page's animation keeps a closed dialog drawn | Repaired in the three engines, for `mx-dialog` and both sheets | [Below](#proof-1-on-the-elements), and four mutations |
| `proof-2`, tier C: no row reads the closing box at the size limits | Repaired. The new row fails in each engine for either limit on the open dialog alone, and for both | Three mutations |
| `proof-3`, tier C: the witness of a click outside | Closed by the ruling. #944 r5 asks for that click in the basic layout alone | Read |

### proof-1, on the elements

No row reads a page's animation on the sheets themselves, so a [probe](probes/recheck-sheets.browser.test.ts.txt) does ([readings](checks/recheck-readings.txt)). It covers `mx-bottom-sheet` and `mx-side-sheet`, modal and standard, with an animation on `::part(impl)` that is endless or 60 s long. The architect's probe, run again on the final code, adds `mx-dialog` in both layouts.

| What was read, the same in the three engines | With the hook as at `1b26a3781` | At `8cac70fc2` |
| --- | --- | --- |
| a sheet closed with an endless `opacity` or a 60 s animation | a box after 2.5 s, the layer or its place in the page kept, the dialog inert | gone after about 0.4 s, as with no animation. The layer and the inertness are gone too |
| a second opening, and a close by Escape or `close()` | the same defect again | the same as the first |
| `show({ initial: true })`, a side sheet's change to each variant, a move of an open standard side sheet, with an endless animation | an `InvalidStateError` in each | no error, the sheet open, no motion |
| `mx-dialog` in both layouts, with an endless `opacity` | a box after 2.5 s, in the architect's readings | gone after 130 to 226 ms |

- **An opening during a sheet's closing** works in each case, and the page's animation keeps its time.
- **An endless animation of `translate`** replaces the property that moves the sheet. A sheet then often leaves sooner, within one frame at the shortest. That is what `RD-159` property 6 says: the layer waits for the component's transitions, and here none may run.

## Finding

### A row of the fade can fail when a key press returns after the fade has ended

**proof-4, tier B. To the implementer.**

- **Current behavior:** the row _"should draw the fading dialog at its place, above the page, and then nothing, on Escape"_ of `tests/dialog/dialog-motion.browser.test.ts` waits for a real key press to return, and then pauses the fade. The fade is 138 ms long. When the key press returns later than that, nothing is left to pause, and the row fails. The row of the click outside has the same order.
- **Evidence:** it failed once, in the full-screen layout in Chromium, in the run of the affected files. The trace gives 391 ms for the key press ([runs](checks/recheck-runs.txt)).
  - **The cause is inferred from that trace.** With a wait of 200 ms put before the reading, all seven rows fail with the same values.
  - **It is rare.** The file ran 30 times in this recheck, mutated or not, and failed so once. In 225 key presses and clicks, the longest return took 76 ms ([readings](checks/recheck-readings.txt)).
- **Why it is a problem:** a failure in the merge queue stops a pull request that has no defect. Earlier tests that sometimes fail, such as #1167, had tier B.
- **Where it comes from:** the row came with this unit, at `5f7f5bb5d`, and not with the repair. The feature proof ran it without a failure and missed the order.
- **Required property:** the row's result doesn't depend on how long the key press or the click takes to return.

## Runs

**The affected files, unmutated,** one engine at a time: the 12 behavior and spec files of the dialog, the hook and both sheets, and 9 suites that list the elements or hold one of them.

| Engine   | Passed | Failed | Skipped |
| -------- | -----: | -----: | ------: |
| Chromium |   1706 |      1 |       0 |
| Firefox  |   1502 |      0 |     205 |
| WebKit   |   1475 |      0 |     232 |

The one failure is `proof-4`. `dialog-motion.browser.test.ts` then passed three times alone in Chromium. The new rows have no engine condition, and none of them is skipped.

**The mutations, each repeated in the three engines** ([rows](checks/recheck-mutations.txt)). None was read from the implementer's record alone. The same rows fail in each engine.

| Change                                                    | Rows that fail |
| --------------------------------------------------------- | -------------: |
| the hook takes every animation, in its three places       |             10 |
| the hook leaves out only animations that never end        |              2 |
| mine: only the wait takes every animation                 |              6 |
| mine: only the calls that end the motion do               |              4 |
| mine: only the write before the layer is shown again does |              0 |
| `max-inline-size` on the open dialog alone                |              1 |
| `max-block-size` on the open dialog alone                 |              1 |
| both on the open dialog alone                             |              1 |

- **They agree with the report's counts,** and the 10 rows are the 10 new ones.
- **The one that no row catches asks for nothing.** That write gives an animation the time that it already has. In the probe, the page's animation keeps its time and goes on running with either form, in the three engines.

**Baselines:** the unit adds and changes no image and has no proposal, so the `baselines` pass had nothing to inspect.

## Not checked

- Safari itself, and a screen reader.
- **A quiet machine.** Other sessions ran tests meanwhile, with a load average of about 30 to 70.
- **The search view and the other suites of the feature proof,** which don't use the hook. `verify` ran them in Chromium on this head.
- **A `transition` that the page gives `::part(impl)`,** which `RD-159` property 6 now names as the closing.
- **A dismissing drag of `mx-bottom-sheet`** with an animation of the page.
- **The size,** which I read in the report only: 4660 and 68322 bytes.
- **The merge with `main`,** which has two commits more.
