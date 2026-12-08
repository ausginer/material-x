# #645, a row for the shared settling's own read: feature proof

**Files read at `18e18d01d`**, the head of `material-x/settle-own-animations-1` and of #645, in slot c. Core and the assets plugin were rebuilt there first. Diff reviewed: `ecf24990b...18e18d01d`, all of it. #645 merges cleanly with `main`.

Written by the reviewer on 2026-12-08.

**Governing records:** #633 r0 (tier C), which names no decision, and the implementer's [report](../../settle-own-animations-1/report.md) and [witness](../../settle-own-animations-1/checks/witness.txt).

**Verdict: accepted at `18e18d01d`.** There are no findings.

- **`verify` run [48152945564](https://github.com/ausginer/material-x/actions/runs/48152945564) passed** on the head. In the `chromium`, `firefox` and `webkit` jobs, `tests/settle-animations.browser.test.ts` and `tests/button/split-button.browser.test.ts` passed. The latter holds #552's rows.
- **Properties 1 and 2 hold** as the body states them. Mutation L fails the new row in the three engines with the same reading, and nothing else.
- **No baselines proposal is owed.** The unit changes no source and no visual row. #645 carries no `record-baselines` label.

## Scope

- **Read:**
  - `settleAnimations` and `shadowRootsUnder` in `packages/material-x/tests/browser.ts`, and the new file `tests/settle-animations.browser.test.ts`.
  - `src/fab/styles/default/main.styles.css`'s `:host` transition.
  - The places in `src/` that wait on an animation's end or listen for one: `ripple.ts`'s `opacityAnimation.finished`, and `navigation-rail.ts`'s `transitionend` and `transitioncancel`.
  - `verify`'s three engine jobs on the head, from their logs.
- **Ran** in slot c, one engine at a time with nothing else running ([transcript](checks/runs.txt), [script](probes/mutate.sh)):
  - The new file and `split-button.browser.test.ts`, unmutated and under L, in Chromium, Firefox and WebKit.
  - The new row alone in WebKit, 8 times.
  - A probe of the rail in the three engines ([probe](probes/zz-reviewer-settle-probe.browser.test.ts.txt)). It was removed from `tests/` after it ran.
- **Not run:** the other 24 test files that call the helper. `browser.ts` changes only in comments, and CI ran them in the three engines on the head.

## Properties

### Property 1: a row settles an element whose host transitions

- **The row** connects an `mx-fab` and reads its style. It sets `--md-fab-level` to `3`, which starts the `--_level` transition of the FAB's `:host` rule on the next style read. It settles the FAB and waits a frame.
- **It then reads** `fab.getAnimations({ subtree: true })` and every shadow root under the FAB, nested ones included. It expects no animation that is unfinished and finite.
- **Unmutated,** the two files pass in each engine: 64 rows in Chromium, and 60 plus 4 skipped in Firefox and WebKit. The new row passed in each of 8 WebKit runs.
- **Mutation L** changes the helper's read to `[...shadowRootsUnder(element)]`. The new row fails in Chromium, Firefox and WebKit with `expected [ '--_level' ] to deeply equal []`. No other row fails. This agrees with the implementer's witness, so the row reads the same in each engine, as the body asks.

### Property 2: the comment

`settleAnimations`' JSDoc says each of the things that the body asks:

- the element's own read is what reaches the transitions of its host and its light subtree, with the FAB's `:host` `--_level` as the example;
- no material-x element starts an animation when another finishes;
- the re-read keeps the result settled when one does;
- for that reason no row shows it.

The inline comment that gave the old reason is gone. The code is unchanged.

**I checked the claim against the rail.** Its code says that WebKit starts a second transition when a running one is sought to its end, and `finish()` seeks to the end. My probe gives the rail `expanded` after a style read and settles it with a copy of the helper's loop. A frame later it reads again. In Chromium, Firefox and WebKit, the loop finds the `width` transition in one read, and a frame later nothing runs. That holds with the re-read and without it (mutation S), 3 runs of each. So the rail doesn't contradict the comment: its `transitionend` handler sets the items' inline size, which doesn't transition. The ripple waits on its fade's end only to cancel its own animations.

## Mutations

| Mutation | Removes | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| L | the element's own read, `element.getAnimations({ subtree: true })` | the new row fails | the new row fails | the new row fails |

No witness is owed for S (body, property 2), and my rail probe found no row that needs it.

## Next

None from this review. #645 can be proposed for merging. `verify` passed on its head.
