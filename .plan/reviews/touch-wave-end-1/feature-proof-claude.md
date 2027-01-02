# The press wave of a touch ends at its release (#1392 r3): feature proof

**Files were read at:** `778bfb415` (`material-x/touch-wave-end-1`, slot `j`), on 2027-01-02. Its source and tests are those of `e30c0587f`. **Base:** `e171d4d44`, pull request #1371. **Subject:** #1392 r3, the [plan](../../touch-wave-end-1/plan.md) and the [report](../../touch-wave-end-1/implementation-report.md).

**Verdict: accepted at `778bfb415`, with no finding.** The three properties hold, #1372's rows still prove what they prove on #1371's head, and the merged listener loses nothing. `verify` passes on this head ([run 53226131066](https://github.com/ausginer/material-x/actions/runs/53226131066)), with Chromium's jobs only. Firefox and WebKit were read here.

Two rows failed once each in the runs of the affected files. Neither is this unit's: see _What ran_.

## The properties

- **Property 1 holds.** The wave ends after a finger slides off, and after a release with a second finger on the element, whichever finger is lifted first. It also ends when the page stops the `click` or cancels `touchend`, which the finding didn't read. Both rows of the witness fail with the source of `1407736ba` and with that of `e171d4d44`.
- **Property 2 holds.** A real tap gives one wave on 18 elements in Chromium, Firefox and WebKit, also in a `<label>`, and the same again for the next tap. In WebKit the `click` has the other pointer's id there. Two quick taps, whose second `click` has a `detail` of 2, show two waves.
- **Property 3 holds.** After a finger slid off, Enter, Space, a mouse click and a tap each show their own wave. At `e171d4d44` each of them only ended the old one.
- **The accepted case is as written.** I didn't repeat the tap on the `<label>` of `mx-fab` after a slide.

**The reason for `detail` is right.** I looked for a touch whose `click` a component replaces with one that has a `detail` of 0, because such a tap would show two waves:

- `mx-checkbox`, `mx-radio` and `mx-switch` replace a `click` that is aimed at the host. When a script dispatches a touch and a `click` with a `detail` of 1 there, two waves show.
- No real tap got there in the three engines: not when the page gives the host padding or a larger box, and not 1 px inside its edge. The press target covers the host's whole box. Each tap that started a wave showed one, as at `e171d4d44`.

So this is a script's case alone, and no finding.

## #1372's rows on this head

The unit changed the function that makes their button, and how they count waves and read the width. Each row still fails for its own reason:

| Mutation of this head's source | #1372's rows that fail |
| --- | --- |
| No `pointerleave` | The 2 on a drag, the 2 on a capture in `pointerdown`, and #1366's 2 on a touch |
| `lostpointercapture` in its place | The 2 on a capture in `pointerdown`, and the 2 on a capture that the page moves or releases |
| The leave during the delay ends nothing | The drag and the capture in `pointerdown`, each during the delay |
| Another pointer's leave ends the press | The second finger, the tap, and the 2 on a capture that the page moves or releases |

These are the rows that fail on #1371's head, and the last mutation catches three more here. There, the leave after a release had a check of its own. Here the release forgets the press, and the same three rows hold that.

**The new function is right, and the old one wasn't.** With `touch-action` on the host of `mx-button`, as on #1371, the browser pans, and two of this unit's rows fail because the wave is already gone before the release. #1372's rows pass with both, because their finger moves 3 px at most. This repairs reviewer-5 of [#1371's recheck](https://github.com/ausginer/material-x/blob/material-x/held-item-tint-1/.plan/reviews/held-item-tint-1/feature-proof-recheck-claude.md).

## The merged listener

- **A mouse and a pen are as before** in each press of the matrix, on 18 elements.
- **The report's effect on a mouse was read:** on a button that is disabled in the press, the leave now ends the press, in the three engines. Nothing is drawn on either source.
- **One more effect, from the source:** the old listener asked for the left button alone to be down. So a mouse that leaves with a second button down too now ends its wave, and it didn't before. This is right, and I didn't run it.

## What ran

[`runs.txt`](checks/runs.txt) and [`presses.txt`](checks/presses.txt) have everything.

- **The affected files, unmutated, one engine at a time,** the 24 files of #1371's review: Chromium 2198 passed, 11 skipped, 1 failed. Firefox 2167 passed, 43 skipped. WebKit 2162 passed, 47 skipped, 1 failed.
- **Chromium's failure is #1413:** _"should let a page’s --md-fab-level on mx-link-fab win"_. Of six more runs of the two rows on each source, one failed on this head and one on `e171d4d44`, each time the sibling on the FAB.
- **WebKit's failure** is _"should time the neighbor's animation by the list's private properties, with a duration of 250ms"_ in `sortable-list.browser.test.ts`. It didn't come back: the two rows of that title passed six times on each source, and then the whole file passed on this head.
  - It moves an `mx-list-item` by a key. That element has no ripple, so this unit can't change it.
  - It reads an animation of 250 ms after the key and a frame. On a busy machine the animation can be over by then, which is my conclusion and not a reading.
  - No issue has it. **It outlives this branch,** so it is proposed as one.
- **Mutations repeated in the three engines:** the source of `e171d4d44` and of `1407736ba`, and each of the record's seven others. Mine are `lostpointercapture`, the leave during the delay, and a release that ends no wave. In Chromium each of the record's fails the rows that the record names. With a release that ends no wave, both rows of property 1 pass, because the leave after the release then ends it. #1372's tap and the rows of property 2 catch it. In Firefox and WebKit the dispatched rows and the mouse's row fail in the same way. The rows on a real touch don't run there, as the finding says, so the mutations of the delay and of the pointer's id pass there.
- **Read from the implementer's record alone:** nothing.

## The comments

The `comments` pass read `e171d4d44`...`778bfb415`: `ripple.ts` whole, and the changed parts of `ripple.browser.test.ts`. The growth report's line: _"No JSDoc of an exported declaration or its member changed."_ No published JSDoc is rewritten.

It had one point, which it called borderline: _"A released touch leaves too, and is no longer the press in progress"_ names nothing for the reader to keep. I don't report it. The sentence says why the listener needs no check of the state, which the base's listener had, and a maintainer who changes what a release forgets needs it.

## What wasn't read

- Safari on a device, and a real touch that moves in Firefox and WebKit.
- An assistive tool that sends a `click` with a `detail` above 0 and no `pointerdown`.
- **Baselines:** no proposal exists and none is owed. The unit changes no resting look, and `verify` passes. The `baselines` pass wasn't launched.
