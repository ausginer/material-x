# The held item's state layer and the wave of a touch that something else takes over (#1366 r1, #1372 r1): feature proof

**Files were read at:** `ad6b34b38` (`material-x/held-item-tint-1`, slot `b`), on 2027-01-01, with the source of `3f45adedf`. **Base:** `b45776b88`. **Subject:** the [report](../../held-item-tint-1/implementation-report.md), #1366 r1 and #1372 r1.

**Verdict: not accepted yet. reviewer-2 needs a ruling or a repair.** Every row and witness that the two contracts name holds. But the new listener changes one kind of press that #1372's property 2 keeps as before, and reviewer-1 says that a reason in #1372 is wrong. `verify` passed on this head ([run 53187279314](https://github.com/ausginer/material-x/actions/runs/53187279314)), with Chromium's jobs only. Firefox and WebKit were read here.

## Findings

| Id | Tier | Claim | Since |
| --- | --- | --- | --- |
| reviewer-1 | A, on the contract too | A touch that is taken over in `pointerdown` still leaves its wave for good | Before this unit |
| reviewer-2 | A | A touch whose capture the page moves to the element itself, or releases, now shows two waves | This unit |
| reviewer-3 | C | No row fails without the listener's check of the pointer's id | This unit |
| reviewer-4 | A | A touch that is released without a `click` leaves its wave for good | Before this unit |

### A touch taken over in `pointerdown` still leaves its wave (reviewer-1)

- **Current behavior.** When the page calls `setPointerCapture` on another element in its `pointerdown` listener, the pressed element gets no `lostpointercapture`. Its wave stays after the finger is lifted, both after a hold and after a tap. All 18 elements that were read do this, and `b45776b88` does the same.
- **Why.** The touch's own capture takes effect at its next event after `pointerdown`. Here the other element's capture replaces it before that, so the pressed element never had a capture to lose.
- **Requirement.** #1372's property 1 ends the wave "at the `lostpointercapture` that the browser sends to that element", and says that the browser sends it with the touch's next event, "its release included". Here the browser sends none. Amendment 1 says that a wave that stays after the release "can't come back this way", and the description promises the repair "on every component that shows one". Both are too wide.
- **Scope.** `mx-sortable-list` isn't affected, because drag takes the capture in a `pointermove`. A page with its own drag that captures in `pointerdown` is.
- **Required property.** Either the wave ends in this case too, or the contract names it as a case that isn't covered.
- **Evidence.** [`press-matrix.txt`](checks/press-matrix.txt), _captured by another at pointerdown_: 2 animations left, with no `lostpointercapture` in the log.

### A touch that stays with the element can show two waves (reviewer-2)

- **Current behavior.** The listener ends the wave at each `lostpointercapture` that reaches the host. That event also comes when nothing else takes the touch:
  - the page calls `setPointerCapture` on the element itself in a `pointermove`, for example to make an `mx-fab` draggable;
  - the page calls `releasePointerCapture` for the touch in a `pointermove`.

  In both, the wave fades while the finger still holds the element. When the finger is then lifted within the browser's tolerance for a tap, the `click` starts a second wave.

- **At the base** there is one wave, which stays until the release. The result changes on 15 of the 18 elements for the first case, and on 17 for the second. The other elements already showed two waves at the base.
- **Requirement.** #1372's property 2: "A touch that is released on the element shows one wave, as before." Property 1 is about something _else_ that takes the capture. The report's "nothing else of their press changes" isn't true here.
- **Scope.** Nothing in the repository does either of these, so only a page's own code meets it. The same calls in `pointerdown` change nothing against the base.
- **Also seen:** when another element takes the capture at the first move and the finger is lifted within the tolerance, the `click` starts a second wave too. At the base, the first wave stayed for good. `mx-sortable-list` doesn't show this, because drag stops that `click`.
- **Required property.** A touch that the element still has, and that is released on it, shows one wave. If the two cases are to be accepted, the contract says so.
- **Evidence.** [`press-matrix.txt`](checks/press-matrix.txt), _captured by the host itself at the first move_ and _its capture released by the page at the first move_.

### The check of the pointer's id has no row (reviewer-3)

- **Current behavior.** The listener is right: when a second finger taps a button that a first finger holds, the first finger's wave stays. Without `startEvent?.pointerId === pointerId`, that tap ends it.
- **Why it is a problem.** With the check taken out, the 17 touch rows of `sortable-list.browser.test.ts` and all 50 rows of `tests/core/animations` pass. So a later change can lose it unseen.
- **Required property.** A row fails when another pointer's lost capture ends the wave.
- **Evidence.** [`drags-and-fingers.txt`](checks/drags-and-fingers.txt) and the last mutation in [`runs.txt`](checks/runs.txt).

### A touch that is released without a `click` leaves its wave (reviewer-4)

- **Current behavior.** After `pointerup`, the wave of a touch waits for a `click`. The browser sends none when the finger slides off a button that the page doesn't pan (`touch-action: none`), or when two fingers were on the button. The wave was still there 1.5 s and 0.6 s after the release.
- **Scope.** `b45776b88` does the same, and neither #1366 nor #1372 covers it. **It outlives this branch,** so it is proposed as an issue.
- **Required property.** The wave of a touch ends after its release, whether or not a `click` follows.
- **Evidence.** [`drags-and-fingers.txt`](checks/drags-and-fingers.txt), read on `mx-button` only.

## What changes for each kind of press

18 elements, at least one for each of the 14 uses of `useRipple`, with the ripple of the head and of the base:

| Press | Against the base |
| --- | --- |
| Mouse, pen, Enter, Space, a script's `click()` | The same waves |
| Touch: a tap, a hold, a swipe that scrolls the page | The same waves |
| Touch, taken over at a move | The wave ends. At the base it stayed |
| Touch, taken over in `pointerdown` | The same: it stays (reviewer-1) |
| Touch, its capture moved to the element itself or released, at a move | Two waves in place of one (reviewer-2) |
| Touch, and the element is disabled during it | No wave starts. At the base one started, undrawn, because a disabled element hides its ripple |

Firefox and WebKit gave the same counts as Chromium for the mouse, the keys, `click()` and a touch that a script dispatches. They have no driver for a real touch that moves, but a real tap sends its events in the same order in all three: `lostpointercapture` after `pointerup` and before `click`. So property 2's order holds there.

## The properties

- **#1366, property 1 holds.** The rows pass in three engines. By touch, from the surface and from a button as the handle, started during the delay or after it, the item draws the same color 60 ms and 1 s after the lift as in a mouse drag.
- **#1366, property 2 holds,** also after Escape, which has no row.
- **#1366, property 3 holds.**
- **#1366, property 4 holds: the new rows don't depend on when they read.** They pass after 300 ms and after 1 s, and the five rows on a touch's wave pass too, with the page's CPU slowed 6 and 20 times. In the old row's place, no row reads an opacity during a fade.
- **#1372, property 1 holds as written,** in a drag of the list. The accepted case was read: a finger that starts a drag and sends no more events keeps its wave, and the wave is gone after the release. It is the same when Escape cancels that drag.
- **#1372, property 2 holds for its witness,** and not in reviewer-2's two cases.
- **#1372, property 3 holds.** Without the listener, the four rows that the contract names fail.

## What ran

- **The affected files, unmutated, one engine at a time:** 24 files, listed in [`runs.txt`](checks/runs.txt). Chromium passed 2185 with 11 skipped, Firefox 2162 with 34 skipped, and WebKit 2158 with 38 skipped. None failed.
- **_"should let a page's --md-fab-level on mx-link-fab win"_ passed** in each of these three runs and in `verify`. I didn't see it fail.
- **Mutations repeated in the three engines,** each caught by the same rows in each: the layer never drawn, which the implementer's record doesn't have; the wave drawn with the layer; the layer after the drop; the lifted look in a key move; the ripple in forced colors.
- **Mutations repeated in Chromium alone,** whose driver has a touch: the lost capture ignored; the loss after a release; the loss during the delay. Each was caught by the rows in the record. The check of the pointer's id survived (reviewer-3).
- **Read from the implementer's record:** the source of `b45776b88` and of `97b0c1266`.

## The comments

The `comments` pass read `b45776b88`...`ad6b34b38` and has no findings. It read `ripple.ts` and `sortable/tokens.ts` whole, and parts of `interactive-box.styles.css`, `sortable-list.spec.browser.test.ts` and `sortable-list.browser.test.ts`. The growth report's line: _"No JSDoc of an exported declaration or its member changed."_ No published JSDoc is rewritten, so no condition for a caller could be lost.

## What wasn't read

- Safari, and a real touch that moves in Firefox and WebKit.
- The tooltip around such a handle, which #1372 leaves out.
- **Baselines:** no proposal exists and none is owed. No visual row draws an interactive item of a sortable list in a drag, and `verify` passed. The `baselines` pass wasn't launched.
- The implementer's one failure in `scroll-field.browser.test.ts`, which has no part in this diff.
