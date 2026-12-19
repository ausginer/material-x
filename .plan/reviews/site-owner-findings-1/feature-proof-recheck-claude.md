# #861 (Closes #848, #849, #850), the site's small repairs: recheck of the feature proof

**Files read at `848312908`**, the head of `repo/site-owner-findings-1` and of #861, in slot e. The remediation `d184ac160..848312908` is read against the [feature proof](feature-proof-claude.md) at `c49d1bf58`. Written by the reviewer on 2026-12-19, on the coordinator's task.

**Governing records:** #848 r0, #849 r0 and [#850](https://github.com/ausginer/material-x/issues/850) r1, read with `node .scripts/finding.ts`, with decisions at `45b1ae626`. The [plan](../../site-owner-findings-1/site-owner-findings-plan.md)'s _Feature proof's rulings_, and #850's Amendment 1. The implementer's [report](../../site-owner-findings-1/small-repairs-report.md), _Remediation of the feature proof_, and its [transcript](../../site-owner-findings-1/checks/remediation.txt).

**Verdict: not accepted at `848312908`.** What the ruling asks holds:

- #850 property 5, property 6 and `reviewer-3` hold in Chromium, Firefox and WebKit.
- A mutation that removes each mechanism fails its rows in each of the three engines.
- The merge keeps #839's rows.
- `verify` passed on this head.

One defect that the remediation adds holds the unit:

| Finding | Tier | Whose |
| --- | --- | --- |
| `recheck-1`: the close button of a failure's message draws a "C" in a filled circle, not a close icon | A | the implementer |

## Scope

- **Read:** the diff `59c11bb9f..848312908` of `packages/site`, which is 6 source files and `spec-page.node.test.ts`. Also the merge `59c11bb9f`, which is `d184ac160` with `origin/main` at `7850fc2e6`. And #850 r1, the plan's rulings, the report's remediation section and its transcript, the pull request's description, `mx-snackbar`'s documentation and Material's snackbar page in `m3-spec/pages/components/snackbar.md`.
- **From CI:** `verify` run [50487802317](https://github.com/ausginer/material-x/actions/runs/50487802317) on `848312908`. Every job passed, except `records` and `deploy`, which were skipped. In its `firefox` and `webkit` jobs, `spec-page.node.test.ts` (62 rows) and `components.node.test.ts` (113 rows) pass, and so do the other 13 files of the site's rows.
- **The affected files** are `spec-page.node.test.ts`, which the remediation changes, and the site's rows, because they test the pages that it changes.
- **Ran locally:**
  - **Chromium, unmutated.** The site's whole suite ran twice while slot d's tests ran on the same machine. Run 1 read 619 of 623 rows, and run 2 read 622 of 623. Then 7 files together read 345 of 345 rows: `spec-page`, `components`, and the five files whose rows had failed. The rows that failed were four timeouts and PL-3, in files that the remediation doesn't change. `spec-page` and `components` passed in each run ([transcript](checks/recheck-mutations.txt), at its end).
  - **The mutations below** in the three engines ([transcript](checks/recheck-mutations.txt), [code](probes/recheck-mutations.js.txt)).
  - **Three probes,** two of them in the three engines ([readings](checks/recheck-probes.txt)).
- **The machine was shared.** I waited for other slots' runs to end before each run up to R3 in Firefox. After that they didn't end, and R3 in WebKit and R4 ran beside them. No mutated row timed out, and each failure is an assertion of the row's reading.
- **Baselines:** no proposal is owed. The site has no baselines, the pull request has no label, and the remediation changes no file of `material-x`. The merge brings `main`'s own changes to `material-x`. Nothing was inspected.
- **Not covered:**
  - the scripts' sizes after the merge, which the report leaves unread too;
  - a screen reader's announcement;
  - Safari;
  - whether the rows of property 5 fail in Firefox and WebKit without #844's repair. The ruling says that they need it, and CI's pass is with it.

## What had to hold

| What | Reading |
| --- | --- |
| #850 property 5 | **Holds.** On `/components/snackbar/`, _Show_ and then the code's copy leave one snackbar open, _"Copied the code"_. _Show_ then leaves one open, _"Email archived"_. A refused copy closes the playground's snackbar too, and _Show_ closes the failure's message, as the ruling says. This is the same in the three engines (_recheck-snackbars.ts_). M2 and M3 each fail the row in the three engines: `afterCopy` reads both snackbars, and `afterShow` reads _"Copied the code"_ still open. |
| #850 property 6 | **Holds,** apart from what the close button draws (`recheck-1`). A token's copy refused, the code's copy refused, and _Copy as Markdown_ with the Markdown failing each give a message that is still open 4.5 seconds later, with `timeout` null. The pressed button keeps focus. The close button closes the message. A copy that works then shows its own message with no close button, and that message closes by itself. M4 (`open: false` after 4.5 seconds), M5 (`closable: false`), M6 (the last message never closes) and M8 (`focused: false`) each fail both rows in the three engines. |
| `reviewer-3` | **Repaired.** M1 is the `>= 840px` grid of `45b1ae626` with the card's `<pre>` hidden from 840px, which is the repair that passed before. It fails both box rows in the three engines, on the `tall` reading. At 840px, the introduction is at 848px where 76px is expected, and the first group at 952px where 180px is expected. At 1280px they are at 890px and 910px, where 88px and 108px are expected. |
| The merge keeps #839's rows | **Holds.** Each of the 34 `it` and `describe` titles of `spec-page.node.test.ts` at `7850fc2e6` is in the file at `59c11bb9f`, and so is each of the 40 at `c49d1bf58`. Against the merge, `848312908` renames one title, the box row of #849, and removes none. #839's rows pass in the three engines (CI, and Chromium locally). |
| #850 property 1, after the merge | **Holds.** #844 changes `show()` on an open snackbar, and `announce` now sets `timeout` at each message. A second copy 3 seconds after the first still restarts the time: the message is open 2.5 seconds after it and closed 5 seconds after it, in the three engines. |

**Repeated in the three engines** (R1: M1, M2 and M4 together; R2: M3 and M5; R3: M6; R4: M8). Each one is attributed to the field of a row's reading that it changes, and each engine reads the same fields:

- the mechanism of each of the three: M1, M2 and M3, and M4, M5 and M6;
- the mechanisms that engines implement differently: the top layer and the timer (M2, M3, M4 and M6), and focus (M8).

**Read from the implementer's record (Chromium):** `packages/site/src` as at `c49d1bf58` fails the three rows of properties 5 and 6. And the grid of `45b1ae626` with the card as built fails both box rows.

**Read, no finding:** Escape with focus on the pressed button doesn't close a failure's message. `mx-snackbar`'s documentation names Escape on an element in the snackbar, and #850 asks for neither.

## Findings

### The close button of a failure's message draws a "C" in a filled circle: `recheck-1`, tier A

- **Current behavior.** `announceFailure` puts an `mx-icon-button` with `aria-label="Close"`, no `color`, and `<mx-icon>close</mx-icon>` in the snackbar's `close` slot. It draws the icon button's default filled container, a light green circle, with a white "C" in it. The three engines draw the same thing ([Chromium](checks/recheck-close-chromium.png), [Firefox](checks/recheck-close-firefox.png), [WebKit](checks/recheck-close-webkit.png), [Chromium, 3×](checks/recheck-close-zoom-chromium.png)).
- **Why it draws a "C".** The site's Material Symbols request names the icons that its pages use, and `close` isn't one of them ([readings](checks/recheck-probes.txt), _recheck-close-zoom.ts_). In the font that the page loads, the text "close" is 122.5px wide, five letters, where "check" is one glyph 24.5px wide. The 24px icon shows the first letter.
- **Why it is a problem.** #850 r1 property 6 asks that the message has a close button. Material's snackbar page names that part _"Icon (optional close affordance)"_. `mx-snackbar`'s documentation draws it as `<mx-icon-button slot="close" color="standard" aria-label="Close"><mx-icon>close</mx-icon></mx-icon-button>`. A sighted visitor sees a letter in a coloured disc beside the message, not a close sign. The accessible name _Close_ is right, so a screen reader isn't misled.
- **Why the rows pass.** `closable` reads only that an element with `slot="close"` is in the snackbar, which M5 shows. No row reads what the button draws.
- **Whose.** The implementer's. The remediation adds the button, and the contract and the element's documentation say what it is.
- **Required property.** The close button of a failure's message draws Material's close icon, as a standard icon button, as `mx-snackbar`'s documentation shows, in the three engines.

## Next

The implementer repairs `recheck-1`. A recheck then reads the close button in the three engines, and what changed.
