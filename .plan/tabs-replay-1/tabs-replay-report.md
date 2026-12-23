# The tab indicator's motion is a transition: the report

**By the architect, 2026-12-22, on `material-x/tabs-replay-1`, from `main` at `55f1570bb`,** for #745 at revision 4, by the [plan](tabs-replay-plan.md). The same session decided and implemented. **Amended 2026-12-23** after the [feature proof](../reviews/tabs-replay-1/feature-proof-claude.md), for #745 at revision 5, on source `74b570264`: [the answers](#the-answers-to-the-feature-proof) are below, and the sections above and after them hold for that source.

## What changed

- **`src/tabs/TabCore.ts` and `src/tabs/styles/tab/main.styles.css`:** the active indicator's motion is a transition of its `transform`. The two private states, the two `@keyframes`, the two private properties and the two listeners are gone.
- **`tests/tabs/tabs-reduced-motion.browser.test.ts`:** seven rows for an indicator whose box is lost and returns, one for a tab that is selected again during its own motion, and three for tabs in a `<details>`. The rows of the tabs in a panel hide it at the motion's `transitionstart`, and no row waits for the motion's end event. No expectation changed.
- **`tests/reduced-motion.browser.test.ts`:** the row of `mx-tab` reads the `transform` transition.

What a user sees: tabs that return after they were hidden or removed right after a selection show the line in its place, and it no longer slides again. A tab that is selected while its tabs are in a closed `<details>` or another box that skips its content shows the line in its place when the box opens. On `main`, the line may be at the former tab's place for a moment, or show the rest of its slide. A tab that is selected again while its line still moves shows the line starting at the former tab. Every other motion of the line is the same, frame by frame.

## The answers to the feature proof

The three findings are accepted, with their tiers. The reviewer agreed to the property for reviewer-1 in one round, on three conditions that are met: the tab that is selected again in a closed box is inside the property, the bound of two frames is stated, and the plan names the change under `content-visibility: auto`.

- **reviewer-1 (A), a box that closes without `display: none`: repaired.** Two changes in `moveIndicatorFrom`: `checkVisibility()` replaces the test of the indicator's width, and one more layout read starts the motion in the selection's task. The property is narrower than _in place in every case_: #745's property 3 and the plan's last section name what a box that closes during the motion may still show.
- **reviewer-2 (B), a weak witness: repaired.** The row holds each of the two motions halfway, so that the two indicators are apart, and reads where the third motion starts. The witness in #745 changed with it.
- **reviewer-3 (C), two declarations that do nothing: removed,** `--_from-x` and `--_from-scale`. This report said that the two properties were gone when the sheet still declared them.

The merge of `main` brought the rule that no statement destructures a parameter (`repo:RD-206`), so the script now reads `indicator.style` in place. That changes no behavior.

## Witnesses

Chromium, one alone. The lists of the failing rows are in [the mutations' output](checks/mutations-2.txt). [The first output](checks/mutations.txt) is from before the feature proof.

| Source | Rows that fail |
| --- | --- |
| `d3274e435` | none of 120 |
| `src/tabs` of `55f1570bb`, the rows waiting for `animationstart` | 10: the five that lose the box in the selection's task; the one that removes the container during the motion and inserts it in the same task; the tab that is selected again; the two that select a tab in a closed `<details>`; `mx-tab`'s reduced motion. The one that hides the panel during the motion passes, as #745 says |
| The same without its `animationcancel` listener | those 10, the panel hidden during the motion, and the two rows of the tabs in a panel |
| `src/tabs` of `7f46a0f9b`, which the feature proof read | 3: those in a `<details>` |
| No transition in the sheet | 9 |
| No layout read between the two places | 8 |
| The running motion not ended before the indicator's own place is read | 2: the tab that is selected again, in the open and in a closed `<details>` |
| No motion while the indicator's own motion runs, the review's M6 | the same 2 |
| No last layout read | 1: the `<details>` that closes in the selection's task |
| The test of the width in place of `checkVisibility()` | 2: the two that select a tab in a closed `<details>` |
| `checkVisibility()` before the running motion is ended | 1: the tab that is selected again in a closed `<details>` |

In Firefox and WebKit, the file `tests/tabs/tabs-reduced-motion.browser.test.ts` passes, and these fail a row in each: `src/tabs` of `7f46a0f9b` 2, the running motion not ended 1, the review's M6 2, and `checkVisibility()` before the running motion is ended 1. Of the rows in a `<details>`, the one that closes in the selection's task fails on `7f46a0f9b` in Chromium only.

`tests/tabs/tabs-reduced-motion.browser.test.ts` passed in 40 of 40 consecutive runs in Chromium at `d3274e435`.

With `main` at `be900149d` merged, the 231 rows of `tests/tabs`, `tests/reduced-motion.browser.test.ts` and `tests/private-properties.browser.test.ts` pass at `74b570264`, and so do the 89 rows of the `spec` project before the last commit, which changes no behavior.

## Engines

The [probe](checks/tabs-transition.txt) read the design in Chromium, Firefox and WebKit before the plan. The [probes of a skipped box](checks/skipped-box.txt) read the repair in the three, one at a time, and the first probe reads 42 of 42 on it again. CI runs the rows in the three.

## Found beside it

**A tab that is selected as the page closes the selected one draws its line from the window's left edge.** When the page removes or hides the selected tab and selects another in the same task, the former tab has no box, and the line grows from a point at the window's left edge, over whatever is there, to the new tab. `main` does the same ([probe](probes/closed-tab.browser.test.ts.txt), [reading](checks/closed-tab.txt), Chromium). #745 doesn't name it, and nothing here changes it. It is a finding of its own, #975.

## Not read

- Safari itself, beyond Playwright's WebKit.
- The painted pixels of the motion. The readings are the indicator's box, also in the first task after a frame's rendering.
- The one failure in Firefox that the feature proof couldn't explain, under load. The file passed in each run in Firefox here.
