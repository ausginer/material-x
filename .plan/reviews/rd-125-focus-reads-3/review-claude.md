# `RD-125`'s bounding bullet names the element that a cancel focuses again (#641): review

**Files read at `7bddac342`**, the head of `repo/rd-125-focus-reads-3` and of #641, from `origin`, detached in slot f. Diff reviewed: `origin/main...7bddac342`, one commit that changes only `.plan/decisions/RD-125.md`. #641 merges cleanly with `main`. The branch doesn't change `packages/drag/src/kernel/session.ts`, which reads the same on it as on `main`.

Written by the reviewer on 2026-12-08.

**Lens:** the corrected bullet against drag's code, and the record's form, against `review-1` of #638's [review](../rd-125-focus-reads-2/review-claude.md). The pull request changes records only.

**Verdict: accepted at `7bddac342`.** There is no finding.

- **`verify` run [48139623742](https://github.com/ausginer/material-x/actions/runs/48139623742) passed on the head,** in its records-only form. `scope` and `records` passed, and the other jobs were skipped.

## `review-1`, answered

`review-1` required that _"the bullet's `focus()` clause covers the element recorded when an operation concludes without a drop"_.

| What the clause now names | Where drag does it |
| --- | --- |
| _"the element that was focused at the drop"_ | `#drop`: `this.#focused = focusedWithin(this.#drag.item)` |
| _"when an operation that dropped nothing concludes"_ | `#conclude`: `if (!dropped) { this.#focused = focusedWithin(this.#drag.item); }`, with `dropped = this.#phase === DROPPING` |
| _"or before the promotion"_ | `showKeepingFocus` in `lift.ts`, unchanged |

In each of `#conclude`'s two endings, `restoreFocus(this.#focused, this.#drag.pointerId)` focuses the recorded element after `end`, or after the phase is ended. So the clause now matches the code in the cancel case, and the rest of the bullet is unchanged.

## The record's form

- **The bullet's marker** now reads _"(Amended 2026-12-07, with property 2's third exception, corrected the same day, and corrected again on 2026-12-08.)"_.
- **The correction paragraph** sits after the first correction's. It gives the date, the architect, the branch, the base `de4f4ed88`, and the cause, `review-1` of #638's review, whose relative link resolves. #638 is the pull request of `repo/rd-125-focus-reads-2`. The paragraph names `#conclude` and `restoreFocus` with their file. It says why property 2's third exception already covered the case, and why no decision is minted.
- **The end of the decision** quotes the bullet before this correction. A script compared the quote with `main`'s bullet with its marker removed, and they are equal, word for word. The first correction's quote leaves the marker out the same way.
- **No status line needs the date.** `RD-125` has no status line, and its earlier correction added none.

## Scope

- **Read:**
  - the diff;
  - `#drop`, `#conclude`, `focusedWithin` and `restoreFocus` in `packages/drag/src/kernel/session.ts`;
  - the review that `review-1` is in;
  - `verify`'s jobs on the head.
- **Not read:** drag's behavior. The correction changes no requirement and no code. #638's review read the rest of the bullet against the code.
