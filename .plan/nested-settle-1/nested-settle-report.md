# The settling finishes the animations of nested shadow trees (#552): the report

**Implemented 2026-12-07 by the implementer, on `material-x/nested-settle-1`,** on the coordinator's task for #552 r2, decisions at `c249c062a`, from `c249c062a` merged with `origin/main` at `948d3d269`. The cause is the architect's reading in [`checks/settle-probe.txt`](checks/settle-probe.txt).

## What changed

- **`packages/material-x/tests/browser.ts`, `settleAnimations`.** The helper first waits for a task, so that the task that built the fixture ends and its microtasks run before the helper reads any style. The connected button group gives its end members their outer corners in one of those microtasks. It then reads the finite animations of the element and its light subtree, and of every shadow root under the element, nested ones included. It finishes them, waits for them to finish, and reads again, until a read finds none. A finished animation that a `forwards` fill keeps in `getAnimations()`, such as a ripple's, doesn't count as running: without that, the loop never ends on a pressed button. Before, it read and finished the animations of the element's own shadow root only, in the task that built the fixture.
- **`packages/material-x/tests/button/split-button-sizes.ts`.** The sizes fixture of `split-button.visual.browser.test.ts`, moved out of that file without a change, so that the visual row and property 2's row build the same fixture.
- **`packages/material-x/tests/button/split-button.browser.test.ts`.** Property 2's row, _"mx-split-button settled sizes fixture"_, in two cases:
  - the fixture as the visual row builds it;
  - the same fixture after a style read while it is built, as the probe's case C. That read starts the 46 transitions before the helper runs, so only the walk of nested shadow roots finishes them.

  Each case settles every split button with `settleAnimations`, as the visual row does, and waits one frame. It then reads `getAnimations()` of every shadow root under the fixture, and expects no finite animation that hasn't finished. A failure lists each animation by its host, its target's class and its property.

## Witness

From [`checks/settle-mutations.txt`](checks/settle-mutations.txt), in Chromium:

| `settleAnimations` | as built | after a style read |
| --- | --- | --- |
| as at `c249c062a` | fails, 46 | fails, 46 |
| the repair without the first task | fails, 46 | fails, 46 |
| the repair, reading the element's own shadow root only | passes | fails, 46 |
| the repair | passes | passes |

The 46 animations are the probe's case B: `border-radius` transitions of the parts' `.host`, on the outer corners.

## Other checks

- material-x's `browser` and `spec` projects in Chromium: 112 files, 6409 tests passed and 13 skipped. Core was rebuilt after the merge, since the `search-view` rows read the merged `useRovingTabindex`.
- material-x's typecheck passes. Format and lint pass on the four changed files.

## Property 3

The visual project runs only in CI, so property 3's witness is `verify`'s `chromium` job on this head. The repair changes what a capture includes only where an animation was still running when the capture was taken, and the matcher waited for stable captures before. So no reference is expected to change. If one does, it is recorded again, and this report names the row and the animation.

## Limits

- Firefox and WebKit weren't run locally. CI's `verify` runs them.
