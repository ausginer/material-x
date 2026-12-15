# The menu's spec rows read the menu at its full scale in WebKit: the report

**Implemented 2026-12-14 by the implementer, on `material-x/menu-divider-row-1`,** on the coordinator's task for #754 r1, decisions at `e1be99747`, from `origin/main` at `e1be99747`. The witnesses are in [`witnesses.txt`](checks/witnesses.txt), and the probe is in [`spec-entry-timing.browser.test.ts.txt`](probes/spec-entry-timing.browser.test.ts.txt).

## Cause

The cause is #585's ([report](../menu-divider-flake-1/menu-divider-flake-report.md)). In WebKit, when a rendering update runs between `showPopover()` and `finish()` on the entry's animations, finishing them starts transitions of the host's `scale` and `opacity` from the animations' values, and one call of `getAnimations()` lists none of them. `tests/menu/menu.spec.browser.test.ts`'s `createMenu` finished the animations in that one pass, as #585's _Limits_ name, so a row could read the menu at a vertical scale below 1. The probe reproduces the CI reading: with a busy wait before `showPopover()`, the file's `createMenu` at `e1be99747` leaves the menu at `scale: 1 0.86` to `1 0.89`, and the space below the divider reads 1.49 to 1.76 where 2 is required. CI read 1.716.

## What changed

- **`tests/menu/menu.spec.browser.test.ts`,** `createMenu`: it finishes the menu's animations until `getAnimations()` lists none, as `finishEntry` in `tests/menu/menu.browser.test.ts` does. Every row of the file opens its menu through `createMenu`, so each reads it at full scale. No source changes.

## Witnesses

- **Property 1, full scale.** The probe is appended to the spec file and wraps `showPopover()` so that a rendering update is due between it and `createMenu`'s finish. It then reads the menu's `scale` and the divider's space below. In WebKit, in three repeats, `busyBeforeShow` fails with `e1be99747`'s helper each time and `busyAfterShow` fails once. Both pass with the repaired helper each time.
- **Property 2, the divider rows.** 20 consecutive whole-file runs in WebKit at the repaired head pass 54 rows each, one at a time from `packages/material-x`, with the exit code read from the test command. The whole file passes in Chromium. With the divider's block margin 1px larger in the menu's stylesheet, _"should space the line from the item below"_ and _"… above"_ fail in WebKit and Chromium, reading 3.
- **Not counted.** A first series of 20 runs read its exit code from a pipe, and under a load average of 23 to 31 from other slots, six runs in all failed _"should colour a hovered item's leading icon"_ with a hover timeout. No divider row failed. At a load average near 10, interleaved runs of the file at `e1be99747` and at the repaired head all passed, and so did the 20 runs. `witnesses.txt` has the readings.

## Limits

- The visual helpers of `menu.visual` and `forced-colors.visual` still finish the entry in one pass, as #585's _Limits_ say. Their rows run in Chromium alone, which starts no transition, and #754 names only the spec file.
- The hover row's timeouts under load aren't explained. They happened in runs at the repaired head, the only one run under that load. At a lower load the row passed at both heads, so the readings don't tie it to this change.
- CI's `webkit` job is `verify`'s, on the pull request's head.
