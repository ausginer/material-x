# Focus after a chip's removal, and from a snackbar after the window lost focus: the recheck

**Files read at `918263fa1`,** the head of `material-x/focus-return-1` (#1210), in slot k, with `main` at `d9f161b2d` merged. The last commit that changed the unit's code or tests is `b73e08662`. Written on 2026-12-28, on the coordinator's task.

**Contract:** [#1207](https://github.com/ausginer/material-x/issues/1207) r3 and [#1215](https://github.com/ausginer/material-x/issues/1215) r1, with [`repo:RD-154`](../../decisions/RD-154.md) properties 10 and 17 and [`repo:RD-125`](../../decisions/RD-125.md) property 2 as they are at `c7be731b8`. The author's [report](../../focus-return-1/focus-return-report.md), and the [feature proof](feature-proof-claude.md).

**Verdict: not accepted.** `proof-1` to `proof-4` are repaired as answered, and each witness of #1207 r3 and #1215 r1 holds in Chromium, Firefox and WebKit. Two cases that property 10 promises still fail, and each holds the unit. No head is accepted.

| Finding | Tier | State |
| --- | --- | --- |
| `recheck-1`: a chip that fired `remove` and that the page kept is counted as removed when the page draws the chips again, so focus goes to a chip too early | A | from this unit: right on `main` with `createElement()`. Holds it. The rule is property 10's own, so it is for the architect |
| `recheck-2`: focus is lost when a dialog closes while another window has focus and the page then removes the chip, in Chromium and Firefox | A | on `main` too, and it is the loss that #1215 is about. Holds it, unless the architect narrows property 10 |

## Findings

### A chip that was kept shifts the place: `recheck-1`, tier A

- **Current behavior,** the same in the three engines ([readings](checks/recheck-readings.txt), P1 to P4). The set has chips A, B, C and D.
  - Delete on A, and the page keeps A. Delete on B, and the page draws A, C and D again. Focus goes to A, and C took the place.
  - A and B asked and were kept. Delete on C in a dialog, confirmed, and the page draws A, B and D again. Focus goes to A, and D took the place.
  - Delete on A and on B, and the page has the answer for B first and draws A, C and D again. Focus goes to A.
- **On `main`,** the first and the third are right with chips from `createElement()`. With HTML text they go to A there too.
- **Contract.** Property 10: the set moves focus _"to the chip that took its place"_, and _"It is the same place when the page draws chips again"_.
- **The plan is wrong here.** The property's rule for the place says that a chip _"that left after its `remove` was removed and doesn't"_ count. The code follows that rule. But a chip that left after its `remove` was replaced when the page had kept it, or hasn't answered yet.
- **Why it is a problem.** The page of `mx-input-chip` says of the event: _"remove the element in the handler, or later, or keep it"_. A dialog that a person cancels is such a case, and #1207 names both the dialog and the page that draws its chips again as usual designs. The set remembers a `remove` for as long as the chip exists, so one cancelled removal shifts the place of each later one.
- **No row shows it.** In each row, every chip that asked is removed.
- **Required property:** an earlier chip that asked, and that the page kept, counts for the place when the page draws the chips again. The rows for two removals still pass.

### A dialog that closes while another window has focus: `recheck-2`, tier A

- **Current behavior,** with a real change of the window ([readings](checks/recheck-window.txt), the steps `dialog` and `mx-dialog`). Delete on B opens a modal dialog, and the person confirms with Enter. The dialog stays open while the page waits for its server, and the person changes to another window. The page then closes the dialog and removes B in one task. In Chromium and Mozilla's Firefox, focus is on `body`, also when the window has focus again. In WebKit it is on C. Without the change of the window it is on C in each engine.
- **Contract.** Property 10: _"When focus left the chip after its `remove` and came back, as after a dialog that asks to confirm, the set moves focus as if it had never left"_, and _"While another window has focus, the chip that has focus in the document still has it, and its removal counts as any other"_. After the dialog closed, B was the document's active element.
- **Why it is a problem.** It is the loss of #1215, in the order that both pages ask for: close the dialog, then remove the chip.
- **Cause, by the source.** The browser gives focus back to B and fires no `focusin` while another window has focus. The set last heard that B lost focus to the dialog.
- **This is the case that the author names for the architect,** and it is wider than the report says. The report has only a page's own script that focuses the chip. That form reads the same (the steps `script`), and I know no page that does it. The dialog needs no such script.
- **On `main`** focus is lost after a dialog in the three engines, also without a change of the window. So this isn't worse than `main`.
- **Required property:** the removal of a chip that fired `remove` and is the document's active element moves focus, however the chip got it.

## The author's rule beyond the list

**It is no finding.** The set notes the chip that it gave focus to itself. Property 10 needs it: two removals while another window has focus otherwise lose focus. It reads only the set's own chip, which property 17 allows. Its row fails without it in the three engines (D4), and the real window reads right in each.

## The two conditions on the read

Both hold.

- **Only right before moving focus.** I recorded each read of `document.activeElement` by the set's code. There is none when focus moves between chips, at a `remove` event, at the arrival or the removal of a chip without focus. In a removal that passes over a disabled chip there is one before each chip, and one that ends the search (R1 in the readings).
- **Only whether an element has focus.** The code compares `activeElement` with `body` and uses it for nothing else. The question whether a chip has focus goes to that chip's own shadow root.

## What holds

- **`proof-1`:** the chip in the place gets focus for chips from `createElement()`, `innerHTML` and a `<template>`, in the handler and later, and also when the page draws them in a microtask.
- **`proof-2`:** with a real change of the window, focus is on the chip in the place in Chromium, Mozilla's Firefox and WebKit, also for the last chip, for two removals and for chips drawn again.
- **`proof-3`:** the four forms leave focus on the page's element. So do an element in an `<iframe>`, one that the page focuses after the removal, also after an `await`, and one that it focuses while another window has focus.
- **`proof-4`:** property 10 no longer names one source.
- **A set in an `<iframe>`** takes no focus from the page around it, and Backspace there fires no `remove`. In WebKit it is read for the same origin only.
- **#1207 property 1:** both pages say the two cases, and ask for no later task.
- **The parts that the architect's list removes** are gone.
- **#1191:** the snackbar's code and rows are the same as at the feature proof, and focus returns to the page's button with a real window in each engine.
- **The JSDoc** that the unit changes is internal, breaks no rule of `documentation.md` §5.1, and loses no condition. The §5.4 that a reviewer reads doesn't exist on this branch.

## Runs

- **The 22 behavior and spec files that name a chip, a chip set or a snackbar,** unmutated, one engine at a time: Chromium 2027 passed and 1 skipped, Firefox 1829 passed and 199 skipped, WebKit 1800 passed and 228 skipped. None failed. The author's 20 files are fewer, and I didn't compare the lists.
- **Mutations repeated in the three engines:** all of the chip set's, H, D1 to D4, P1 to P5 and C1 to C7 ([counts](checks/recheck-mutations.txt)). The counts are the author's in each engine, but for P5, where my form of it fails 7 rows and the author's 8. The two zeros of C4 are where only Chromium has the case, as the report says.
- **Read from an earlier record:** the snackbar's S1 to S3, from the [feature proof](checks/feature-proof-mutations.txt), because that code hasn't changed.
- **CI:** `verify` passes at `918263fa1` ([run](https://github.com/ausginer/material-x/actions/runs/52307357447)), with every row in Chromium. Its Firefox and WebKit jobs were skipped.
- **Baselines:** the unit changes nothing that is drawn, and the pull request has no proposal, so there is nothing to inspect.
- **Probes:** [focus](probes/recheck-focus.browser.test.ts.txt) and [the window](probes/recheck-window.ts.txt).

## Not read

- Safari itself, a screen reader, and the two pages in Storybook.
- A chip in another site's `<iframe>` in WebKit, where the probe couldn't give it focus.
- `recheck-2` with `main`'s code and a real window. With no focus events in a row, focus is lost there too.
- The visual files, and the rest of the package's browser tests in Firefox and WebKit.
