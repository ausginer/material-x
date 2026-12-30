# Focus after a chip's removal, and from a snackbar after the window lost focus: the feature proof

**Files read at `93978fe96`,** the head of `material-x/focus-return-1` (#1210), in slot k. The last commit that changed code is `4c62c0bcf`, and the last that changed a test is `7a43d0d26`. Written on 2026-12-28, on the coordinator's task.

**Contract:** [#1207](https://github.com/ausginer/material-x/issues/1207) r1 with [`repo:RD-154`](../../decisions/RD-154.md) property 10 and its fourth amendment, and [#1191](https://github.com/ausginer/material-x/issues/1191) r3 with [`repo:RD-152`](../../decisions/RD-152.md) properties 6 and 14 and its fifth amendment, with the decisions as they are at that head. The author's [report](../../focus-return-1/focus-return-report.md).

**Verdict: not accepted.** Every witness of the two issues holds in Chromium, Firefox and WebKit. But the unit breaks a case that works on `main`: `proof-1`. The other three findings don't hold the unit. The snackbar's part (#1191) has no finding.

| Finding | Tier | State |
| --- | --- | --- |
| `proof-1`: when the page renders the set again after a removal, focus goes to the first chip, not to the one that took the place | A | new, from this unit, holds it |
| `proof-2`: when the page removes the chip while another window has focus, focus is lost in Chromium and goes to the wrong chip in WebKit | A | on `main` too, for the architect |
| `proof-3`: the set can take focus from an element that the page focused before the removal, and the two pages say that it doesn't | B | on `main` too, for the architect |
| `proof-4`: `RD-154` property 10 names one source for the loss of a chip's focus, and the set needs two more | C | on the decision, for the architect |

## Findings

### A set that the page renders again gets focus on its first chip: `proof-1`, tier A

- **Current behavior.** The set has chips A, B, C and D, and B has focus. At B's `remove`, in the handler or 50 ms later, the page renders the set again with `replaceChildren()` and new chips A, C and D from `createElement()`. Focus goes to A. It is A too when C or D was the removed chip. When the page keeps the element A and makes the others again, the removal of C puts focus on B.
- **On `main`** focus goes to the chip in the removed one's place each time: C, D and, after the last one's removal, C. The three engines agree, at the head and on `main`.
- **Contract.** Property 10: the set moves focus _"to the chip that took its place, or to the previous chip when the removed one was last"_, and the place _"is the one that the removed chip had at its removal"_.
- **Why it is a problem.** A page that draws its list again from its data is a usual design. A person who removes the eighth of ten chips starts again at the first.
- **Cause, by the source.** The place is counted after the last earlier chip that is still in the set. When no earlier chip is left, that is the start.
- **No row shows it.** Mutation C3, which counts the place by the index in the last read as `main` does, fails only the row that removes two chips in one task.
- **Not from this unit:** when the page renders the set again from HTML text, with `innerHTML` or a `<template>`'s copy, focus goes to A on `main` too.
- **Required property:** the chip in the removed one's place gets focus also when the page replaces the chips before it, and the row for two removals in one task still passes.

### A removal while another window has focus: `proof-2`, tier A

- **Current behavior,** with a real change of the window ([readings](checks/feature-proof-window.txt)). Delete on B, the window loses focus, the page removes B, the window gets focus back. In Chromium focus is on `body`. In WebKit it is on A: the set gave focus to C, D and A in turn. On `main` it is on `body` in Chromium and on D in WebKit.
- **Contract.** _"What counts is the chip's focus at its removal"_, and B was the document's active element then. But the property also says that the set moves nothing when the chip lost focus to no element in an earlier task, which is all that Chromium's events tell. So the decision doesn't settle this case.
- **Why it is a problem.** A page that removes the chip after its server answers meets it when the person looks at another window meanwhile. #1191 repairs the same loss in the snackbar.
- **When the window comes back before the removal,** the unit repairs the case: focus goes to C in both engines, and on `main` it is lost in Chromium. Firefox isn't read.

### The set takes focus from an element that the page focused: `proof-3`, tier B

Between Delete on B and its removal, the page focuses a button of its own. Focus stays there in most of the 24 forms that I read. Beside the limit for an `<iframe>`, which the decision and the pages name, it goes to C in these four, at the head and on `main`:

- the page calls `blur()` on the chip, focuses the button and removes the chip in one task, in the three engines;
- the page moves the chip within the set, focuses the button and removes the chip in one task, in the three engines;
- the page sets `hidden` on the chip, focuses the button and removes the chip in one task, in Chromium;
- the page takes the whole set out of the document, focuses the button in a later task, and then in one task removes the chip and puts the set back, in Firefox and WebKit.

**Contract.** In the first three the chip lost focus to no element, and property 10 lets the set move focus when the removal follows in the same task. So the code follows the decision, whose two limits don't name the case. But the pages of `mx-chip-set` and `mx-input-chip` say without a condition that _"Focus stays on an element that the page focuses before the removal"_. The fourth is against the property, because the chip didn't have focus at its removal, and it is rare.

### The decision's account of what the set reads: `proof-4`, tier C

Property 10 says that the set knows of focus that moved _"from the `relatedTarget` of the `focusout` that reaches its host"_. Firefox and WebKit fire no `focusout` at a chip that the page moves, and no event tells the set of a chip that had focus before the set was created. The set reads `:focus` of its own chips for both, which property 17 and `repo:RD-125` property 1 allow. The sentence is narrower than what the property needs.

## The two cases beyond the witnesses

**The contract covers the behavior of both,** and #1207 names no witness for either.

- **A chip that the page moved within the set and then removed.** Property 10 covers it: the chip's focus at its removal counts, and it had none. On `main`, Firefox and WebKit take focus from the page's button. At the head it stays there. Without the repair (C6), the row fails in those two engines. When all of it is one task, `proof-3` applies.
- **A chip that had focus before its set was created.** Property 10's first sentence covers it. Without the repair (C7), the row fails in the three engines, and with `main`'s `:focus-within` (C8), in Chromium. It also holds after a dialog, and focus stays on a button that the page focuses in between.

## The departure from the witnesses

#1207 describes a removal 200 ms after each `remove`, and one 300 ms after Delete. The author's rows run them after the last key. I read both as the issue describes them, with real timers. Focus goes to C in the three engines, and on `main` to D and to `body`. In the first, the page removed A after the last key each time, so the rows have the same order. **The departure loses nothing.** The architect rules on the issue's text.

## What holds

- **#1207's witnesses:** the dialogs, two removals, the iframe and the disabled chip. Also when the page removes the chip right after `close()` in the click handler, or 50 ms later, in a native `<dialog>` and in `mx-dialog`.
- **#1207 property 1:** both pages say it.
- **#1191's witnesses.** With a real change of the window, focus returns to the page's button in Chromium and WebKit, and on `main` it is lost in Chromium.
- **Focus on an element of the page** stays there when the chip gets `disabled`, `inert`, `hidden` or `display: none`, or the set gets `inert` or `hidden`, and the removal comes in a later task. It also stays on a plain button in the set, in an iframe before a later removal, and with two removals pending.
- **Focus that the page gives back** after it moved the chip, and a chip that `moveBefore()` moves with its focus, go to the chip after the new place.

The other readings are in [the list](checks/feature-proof-readings.txt).

## Runs

- **The 17 behavior and spec files that name a chip set or a snackbar,** unmutated, one engine at a time: Chromium 1607 passed and 1 skipped, Firefox 1418 passed and 190 skipped, WebKit 1397 passed and 211 skipped. None failed.
- **Mutations repeated in the three engines:** all 16 of the author's, S1 to S3 and C1 to C13, and the hooks of `main`. The [counts](checks/feature-proof-mutations.txt) are the author's in each engine. The three zeros, C6 in Chromium and C8 in Firefox and WebKit, are where the engine doesn't have the case. None is read from the author's record.
- **CI:** `verify` passes at `93978fe96` ([run](https://github.com/ausginer/material-x/actions/runs/52257519561)), with every row in Chromium. Its Firefox and WebKit jobs were skipped.
- **Baselines:** the unit changes nothing that is drawn, and the pull request has no proposal, so there is nothing to inspect.
- **Probes:** [focus](probes/feature-proof-focus.browser.test.ts.txt) and [the window](probes/feature-proof-window.ts.txt).

After a restart of the container, the runs above were made in a scratch worktree at `93978fe96`, which is removed.

## Not read

- Firefox with a real change of the window, Safari itself, and a screen reader.
- The two pages in Storybook, and the visual files.
- The rest of the package's browser tests in Firefox and WebKit.
