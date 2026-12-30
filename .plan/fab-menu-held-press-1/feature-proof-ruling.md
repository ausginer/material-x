# Ruling on reviewer-1 of the feature proof of #1316

By the architect, on the coordinator's task, 2026-12-30, on `reviewer-1` of the [feature proof](../reviews/fab-menu-held-press-1/feature-proof-claude.md#reviewer-1) at `713f0327e`. The runs are in WebKit, at the same commit.

**Ruled: `reviewer-1` isn't a defect, and gets no issue.** When no transition of the elevation starts in the `click`, the elevation that is drawn is 8 already, so nothing steps. `repo:RD-196` properties 11 and 11.4 hold there. The ruling changes nothing in #1305, #1306 or #1318.

## Why

The proof shows that no transition starts. It doesn't show what was drawn before the release, and says so. This [probe](probes/drawn-level.browser.test.ts.txt) reads it, in each frame from the start of the press's motion, in short presses on a closing FAB menu ([readings](checks/drawn-level.txt), parts 1 and 2):

| The elevation before the release | Openings | A transition starts in the `click` |
| --- | --- | --- |
| Never left 8 | 30 | in none |
| Below 8 | 118 | in each |

In most of the 30, the first frame of the press's motion is drawn at its start, still at 8, and the release comes before the next one. In two, no motion of the press started, so the probe read no frame of them. In two more it was canceled at 8, as the next section says.

**The reads can change what they measure,** so the same probe also ran 148 openings with no read before the `click`. No transition started in 30 of them too. What was drawn there wasn't read. For these, and for the reviewer's 4 of 23, the ruling is concluded from the first 148.

## Also seen, and not a finding

**When the button is held on a closing FAB menu, WebKit can stop matching `:active` before the release** ([probe](probes/held-while-closing.browser.test.ts.txt), readings part 3). It did in 12 of 40 presses of about 250 ms, and in 0 of 40 on a closed FAB menu. The elevation then goes back to 8 early. It does so with a transition in 10 of the 12, and in the other 2 it had never left 8. The FAB menu draws what `:active` says, and the press still opens it. The cause isn't established.

## Not read

- Chromium and Firefox, and Safari itself.
- A quiet machine. Other sessions' browsers ran at the same time, so none of the shares is a rate for a person's browser.
