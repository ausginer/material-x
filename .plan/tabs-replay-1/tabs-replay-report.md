# The tab indicator's motion is a transition: the report

**By the architect, 2026-12-22, on `material-x/tabs-replay-1`, from `main` at `55f1570bb`,** for #745 at revision 4, by the [plan](tabs-replay-plan.md). The same session decided and implemented.

## What changed

- **`src/tabs/TabCore.ts` and `src/tabs/styles/tab/main.styles.css`:** the active indicator's motion is a transition of its `transform`. The two private states, the two `@keyframes`, the two private properties and the two listeners are gone.
- **`tests/tabs/tabs-reduced-motion.browser.test.ts`:** seven rows for an indicator whose box is lost and returns, and one for a tab that is selected again during its own motion. The rows of the tabs in a panel hide it at the motion's `transitionstart`, and no row waits for the motion's end event. No expectation changed.
- **`tests/reduced-motion.browser.test.ts`:** the row of `mx-tab` reads the `transform` transition.

What a user sees: tabs that return after they were hidden or removed right after a selection show the line in its place, and it no longer slides again. A tab that is selected again while its line still moves shows the line starting at the former tab. Every other motion of the line is the same, frame by frame.

## Witnesses

Chromium, one alone. The lists of the failing rows are in [the mutations' output](checks/mutations.txt).

| Source | Rows that fail |
| --- | --- |
| `26c764ef9` | none of 117 |
| `src/tabs` of `55f1570bb`, the rows waiting for `animationstart` | 8: the five that lose the box in the selection's task; the one that removes the container during the motion and inserts it in the same task; the tab that is selected again; `mx-tab`'s reduced motion. The one that hides the panel during the motion passes, as #745 says |
| The same without its `animationcancel` listener | those 8, the panel hidden during the motion, and the two rows of the tabs in a panel |
| No transition in the sheet | 8 |
| No layout read between the two places | 7 |
| The running motion not ended before the indicator's own place is read | 1: the tab that is selected again |

`tests/tabs/tabs-reduced-motion.browser.test.ts` passed in 40 of 40 consecutive runs in Chromium at `26c764ef9`.

`tests/tabs`' other files pass: the behavior files and the 89 rows of the `spec` project.

## Engines

The [probe](checks/tabs-transition.txt) read the design in Chromium, Firefox and WebKit before the plan. The rows ran in Chromium alone, and CI runs them in the three.

## Found beside it

**A tab that is selected as the page closes the selected one draws its line from the window's left edge.** When the page removes or hides the selected tab and selects another in the same task, the former tab has no box, and the line grows from a point at the window's left edge, over whatever is there, to the new tab. `main` does the same ([probe](probes/closed-tab.browser.test.ts.txt), [reading](checks/closed-tab.txt), Chromium). #745 doesn't name it, and nothing here changes it. It is proposed as a finding of its own.

## Not read

- Safari itself, beyond Playwright's WebKit.
- The painted pixels of the motion. The readings are the indicator's box.
