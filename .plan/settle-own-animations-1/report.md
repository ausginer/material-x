# #633 r0: the settling's own read has a row, and its comment says why it reads again

**Branch:** `material-x/settle-own-animations-1`, from `origin/main` at `ecf24990b`. Decisions are at `ecf24990b`. The issue is #633 r0 (tier C). No decision is added or needed.

## What changed

- **New file `packages/material-x/tests/settle-animations.browser.test.ts`,** row _"should run no finite animation a frame after settling an element whose host transitions after its first style read"_. The row:
  1. connects an `mx-fab` and reads its style;
  2. sets `--md-fab-level` to `3` and reads its style again, which starts the `--_level` transition that the FAB's `:host` rule declares, with the unfold duration;
  3. settles the FAB with `settleAnimations` and waits a frame;
  4. reads `fab.getAnimations({ subtree: true })` and every shadow root under the FAB, nested ones included, and expects no finite animation.
- **`settleAnimations`' comment in `packages/material-x/tests/browser.ts`:**
  - the element's own read is what reaches the transitions of its host and of its light subtree;
  - no material-x element starts an animation when another finishes, the re-read keeps the result settled when one does, and no row shows it for that reason.

  The inline comment that gave the old reason is removed. The code is unchanged.

## Witness

[`checks/witness.txt`](checks/witness.txt) has the new row and `split-button.browser` (#552's rows), one engine at a time:

- **At the branch,** both files pass in Chromium, Firefox and WebKit.
- **Under L,** where the helper reads `shadowRootsUnder(element)` alone without `element.getAnimations({ subtree: true })`, the new row fails in each engine with the same reading, `expected [ '--_level' ] to deeply equal []`. No other row fails.

## Checks

- `just fmt`, `lint-fix`, `fmt` and `lint` on both files: clean.
- `just typecheck` in `packages/material-x`: clean.
