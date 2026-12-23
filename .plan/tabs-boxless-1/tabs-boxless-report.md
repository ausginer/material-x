# A tab that is selected after its former tab closed shows its indicator in place: the report

**By the implementer, 2026-12-23, on `material-x/tabs-boxless-1`,** from `b6add72fc` of #973, for #975 at revision 1. The architect decided where the check goes.

## What changed

- **`src/tabs/TabCore.ts`:** `moveIndicatorFrom` starts no motion when the former tab's indicator has no width, which is how one without a box measures. The check comes after the function has ended the motion that still runs, so a tab that is selected again during its own motion is in its place too.
- **`src/tabs/utils.ts`:** the documentation of `moveIndicatorFrom` says so.
- **`tests/tabs/tabs-reduced-motion.browser.test.ts`:** five rows for a former tab without a box, and one for tabs that `content-visibility: auto` skips. No present row changed.

The five rows use a scrollable bar, whose tabs keep their widths. The new tab stays in its place when the tab after it closes, so its resting place is read before the selection.

## Witnesses

The failed rows of that file for each source, with [the lists](checks/mutations.txt):

| Source | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The change | 0 of 31 | 0 of 31 | 0 of 26, 5 skipped |
| Without the check, which is `b6add72fc` | 5 | 5 | 5 |
| The check in `TabsCore.ts`, as a skipped call | 1: the tab that is selected again | 1: the same | 1: the same |
| `checkVisibility()` without `contentVisibilityAuto` | 1: `content-visibility: auto` | 1: the same | 1: the same |

In Chromium, the file passed in 10 of 10 further runs. The 336 rows of `tests/tabs`, `tests/reduced-motion.browser.test.ts` and `tests/axe.browser.test.ts` pass, and so do the 89 `spec` rows of `tests/tabs`.

## Size

In bytes, from the source without the check to the source with it. The Brotli readings were the same in each of four builds of either source.

| Row             | Minified         | Brotli         |
| --------------- | ---------------- | -------------- |
| `tabs/tab`      | 15211 to 15222   | 5031 to 5061   |
| `tabs/link-tab` | 15487 to 15498   | 5127 to 5107   |
| `complete`      | 361184 to 361195 | 56464 to 56389 |

The check adds 11 bytes to each. The Brotli differences, down in two rows, are the compressor's and not code that went away.

## Not read

- The painted pixels, and Safari itself. The readings are the indicator's box.
- The visual rows, which run in CI. No baseline is expected to change, because no resting place changes.
