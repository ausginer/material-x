# The wave of a touch ends when the touch leaves its element (#1372 r2): recheck

The recheck of pull request #1371 after the repair of the [feature proof](feature-proof-claude.md)'s findings on #1372, against #1366 r1 and #1372 r2. **Files were read at:** `e171d4d44` (`material-x/held-item-tint-1`, slot `b`), on 2027-01-02. Its source and tests are those of `337501395`. **Base of the recheck:** `1407736ba`.

**Verdict: accepted at `e171d4d44`.** reviewer-1, reviewer-2 and reviewer-3 are repaired. One new finding, reviewer-5, is of tier C and doesn't hold the unit. `verify` passes on this head ([run 53215840316](https://github.com/ausginer/material-x/actions/runs/53215840316)), with Chromium's jobs only. Firefox and WebKit were read here.

## The findings of the feature proof

| Finding | Result | Evidence |
| --- | --- | --- |
| reviewer-1: a touch taken over in `pointerdown` leaves its wave | Repaired. On all 18 elements nothing is left after a hold or a tap, and a move ends the wave while the finger is down | The matrix, and the two rows on a capture in `pointerdown` |
| reviewer-2: a touch that stays with the element shows two waves | Repaired. One wave on 15 elements when the page moves the capture to the element, and on 17 when it releases it. The others are the accepted case of property 2, and are as at `b45776b88` | The matrix, and the two rows on a capture that the page moves or releases |
| reviewer-3: no row fails without the check of the pointer's id | Repaired. The row on a second finger fails without it | The last mutation |
| reviewer-4: a touch released without a `click` leaves its wave | Not this unit's. It is #1392, and pull request #1411 repairs it |  |

## The five rows

Each fails for the reason that it names, and reads what the contract asks:

- **A capture in `pointerdown`, with a move after the delay and during it.** They read the wave with the finger still down. Both fail with the source of `1407736ba` and without the listener. The second alone also fails when the listener leaves out the delay.
- **A capture that the page gives to the button, or releases, at a move.** They read that the capture was lost once, that the wave is still drawn before the release, and that one wave started in all. Both fail with the source of `1407736ba`, and when the leave after a release ends the press.
- **A second finger that taps.** It reads that only the second finger left the button, so it can't pass because no event came.

Their timers are fake and their touch is real, so a busy machine doesn't move a press across the delay. They passed at a load of 35 to 70 on 12 cores.

## What changes for each kind of press

18 elements, and up to 24 kinds of press, against `b45776b88` in Chromium:

| Press | Against `b45776b88` |
| --- | --- |
| A touch that something else takes, in `pointerdown` or at a move | The wave ends. It stayed before |
| The same, lifted within the tolerance for a tap | The `click` shows a wave of its own, which ends. Property 1 accepts it |
| A touch whose element is disabled during the delay | No wave starts. One started before, undrawn |
| Every other press | The same number of waves, and nothing left |

**The disabled element agrees with the architect's ruling:** the 18 elements differ only in a wave that isn't drawn, and nothing is left on either source.

In Firefox and WebKit, the mouse, the keys, `click()` and a dispatched touch give the same counts as in the feature proof.

## Finding

### The function of the new rows doesn't keep the browser from panning (reviewer-5)

Tier C. It doesn't hold this unit, because pull request #1411 repairs it.

- **Current behavior.** `createTouchTarget` in `ripple.browser.test.ts` says that it makes _"A button that the browser doesn't pan from"_. It sets `touch-action: none` on the host of `mx-button`, which is `display: contents` (`button/styles/default/main.styles.css`, line 52). The host has no box, so the property does nothing there.
- **Why it is a problem.** The five rows aren't affected, because their finger moves 3 px at most and the browser doesn't pan for that. A later row that moves farther gets a `pointercancel`, which ends the wave, and can pass for the wrong reason. #1411's report says that this happened to two of its rows.
- **Required property.** The browser doesn't pan from the button that the function makes, or the JSDoc doesn't say so.
- **Evidence.** Read from the sheet and the rows. I made no run of it.

## What ran

Everything is in [`recheck-runs.txt`](checks/recheck-runs.txt).

- **The affected files, unmutated, one engine at a time:** the 24 files of the feature proof. Chromium passed 2190 with 11 skipped, Firefox 2162 with 39 skipped, and WebKit 2158 with 43 skipped. None failed.
- **Mutations repeated:** the source of `1407736ba`, no listener, the leave after a release, the leave during the delay, and another pointer's leave. In Chromium each is caught by the rows that the implementer's record names, and by no other.
- **In Firefox and WebKit,** the rows on a touch don't run, because the driver has none. There I took the listener out and dispatched the events of a touch: the wave stays on 17 elements in both engines, and with the listener nothing stays. The eighteenth, `mx-input-chip`, starts no wave for those events, because they are outside its press area.
- **Read from the implementer's record:** the source of `b45776b88` and of `97b0c1266`, and the mutations of #1366's layer. The repair doesn't touch the layer, and the feature proof repeated those.

## The comments

The `comments` pass read `1407736ba`...`e171d4d44` and has no findings. It read `ripple.ts` whole, and the changed parts of `ripple.browser.test.ts`. reviewer-5 is mine. The growth report's line: _"No JSDoc of an exported declaration or its member changed."_ No published JSDoc is rewritten.

## What wasn't read

- Safari, and a real touch that moves in Firefox and WebKit.
- **Baselines:** no proposal exists and none is owed, as in the feature proof. The repair changes no resting look, and `verify` passes.
