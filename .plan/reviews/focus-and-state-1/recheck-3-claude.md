# PR #1189 without #1170: recheck of the split

**Files were read at:** `5832a7f1a`, the head of `material-x/focus-and-state-1` and of PR #1189, in slot l, with `main` at `f22b69630` merged. Each mutation was made there alone and restored.

**Governing records:** the last section of the [split's work list](../../focus-and-state-1/split-work-list.md), and #1169 r1. The [report](../../focus-and-state-1/implementation-report.md) and its [readings](../../focus-and-state-1/checks/split.txt) were read as claims.

**Verdict: the split holds, and `5832a7f1a` is accepted.** There is no finding on it. `verify` passed on that head, run 52393657306. One gap in the menu's documentation is older than this unit and is proposed as a finding of its own, below.

| What the recheck covers                         | Result                     |
| ----------------------------------------------- | -------------------------- |
| The removal is whole and takes nothing of #1169 | Holds                      |
| #1169 without #1170's hooks                     | Holds in the three engines |
| The merge                                       | Keeps both sides           |
| The records, the title and the description      | True                       |

## What holds

- **The removal.** The three checks of the work list's step 1 give what it says. Against `main`, the source has only the four sheets of #1171, `useUnreportedClose` with its two callers, and #1169's sentences in the JSDoc and the three pages. The styles and the three test files that the table has as at the base are as there.
- **Nothing of #1170 is left at runtime.** After a dialog that an item or an action opened, the focus is on `<body>`, as the description says. The closed part has no box, and a script can't focus its content. This is the same in the three engines, by `Enter` and by a press, with a `<dialog>` and an `mx-dialog` ([readings](checks/recheck-3-readings.txt), part 1; [probe](probes/recheck-3-split.browser.test.ts.txt)).
- **#1169 needs no `focusout` listener.** In that probe the tooltip fires one `close` while the dialog is open, in WebKit too.
- **The merge.** Made again, it conflicts only in `forced-colors.spec.browser.test.ts`, and the resolution has the rows of #1171 and of the FAB menu. `menu.ts` differs from `main` only in #1169's JSDoc. `main` changed none of #1171's sheets and nothing in `packages/core/src`.
- **The records.** `RD-188` is as on `main`. `RD-155` adds only #1169's part of the twenty-second amendment. `RD-263` says that it is on hold and in force nowhere. `RD-196` has the architect's note as the work list gives it. Every relative link in the three changed decisions and in the unit's Markdown files resolves.
- **The report's numbers** are those of its readings, and my runs agree with them.
- **The title and the description** are the work list's, with the numbers of the checks filled in. No closing keyword names #1170, there or in a commit message.

## Outside the split

### The menu's page and JSDoc name a dialog as the only thing that closes it without events in WebKit

**Proposed as a finding, tier B.** It doesn't block this pull request: `main` has it too, and #1169 property 3 asks for the dialog alone, which the text names.

- **Current behavior:** in WebKit, an element that goes fullscreen closes an open `mx-menu` too, and neither `beforetoggle` nor `toggle` fires. In Chromium and Firefox both fire.
- **Evidence:** an item whose `click` is canceled and calls `requestFullscreen()` (readings, part 2). After an ordinary `click` the menu has closed itself before, and both events fire.
- **Why it is a problem:** `menu.mdx` says that the two events report each opening and closing _"with two exceptions"_, a removal and a dialog. A page that keeps its button's `aria-expanded` by them is told nothing here.
- **Required property:** the page and the JSDoc of the two events name each case in which WebKit fires none.
- **The tooltip isn't affected.** It fires one `close` there, by #1169's hook.

My second feature proof has this as a side remark in proof-12, which is on hold with #1170, so it would be lost there.

**For the architect, no finding:** #1170 r7 names properties 1 to 5 of `RD-263` and property 8 of `RD-155` by links to this branch. The files there no longer have that text, and the branch is deleted at the merge. The text is at `1dc6813c6`.

## Scope

- **Not covered,** as the work list says: proof-10 to proof-16, and #1167 and #1171 again. The two feature proofs stand for those two.
- **Read from `verify`,** in Chromium only: the suites of the buttons, the chips, the FABs and the search, and the package-wide rows.
- **Baselines:** the unit has no proposal, and `verify` passes without one.
- **Not checked:** Safari itself, a screen reader and a real fullscreen window.

## Runs

**Unmutated,** with no failure. Expected failures count as passed:

| Files | Engine | Passed | Skipped |
| --- | --- | --: | --: |
| `tests/menu`, `tests/tooltip`, `tests/select`, `tests/fab-menu` | Chromium | 1418 | 7 |
|  | Firefox | 1332 | 93 |
|  | WebKit | 1328 | 97 |
| `tooltip.browser.test.ts` and `select.browser.test.ts` alone | Chromium | 398 | 3 |
|  | Firefox | 394 | 7 |
|  | WebKit | 392 | 9 |
| Forced colors | Chromium | 230 | 0 |
|  | Firefox | 230 | 0 |

**The mutations,** each repeated in the three engines. The numbers are failing rows, and all are rows of #1169:

| Change                                  | Chromium | Firefox | WebKit |
| --------------------------------------- | -------: | ------: | -----: |
| No `useUnreportedClose` in the tooltips |        0 |       0 |      3 |
| No `useUnreportedClose` in the select   |        0 |       0 |      4 |

The zeros are explained: only WebKit closes a popover without an event. For this recheck, no mutation was read from the implementer's record alone.
