# A disabled button's colors, checked or without a container: the report

**By the architect, 2026-12-28, on `material-x/disabled-buttons-1`, from `main` at `58ebc6642`,** for #1185 r2 and #1188 r2, by the [plan](disabled-buttons-plan.md).

## Outcome

The plan's approach holds, with one addition after the [feature proof](../reviews/disabled-buttons-1/feature-proof-claude.md): its `reviewer-1` found that a disabled outlined split button had a gray leading half and an empty trailing one. Both halves are gray again, as on `main`.

- **`src/button/styles/utils.ts`:** the renderer gives a checked rule `notDisabled`, except the one of `selected.disabled`.
- **`src/button/styles/icon/main.styles.css`:** a disabled standard or outlined icon button has a container opacity of 0.
- **`src/button/styles/outlined/tokens.ts`:** `selected.disabled` has the container's opacity and no outline.
- **`src/button/styles/split/tokens.ts`:** the trailing half of a disabled outlined split button has the container's opacity, by the plan's [ruling](disabled-buttons-plan.md#the-split-button).
- **`src/button/spec-consistency.md`:** its line on the disabled colors names a checked button.
- **`tests/button/button-disabled.spec.browser.test.ts`:** 48 rows. 20 of them run with the button disabled by its own attribute and again by its group, two are of an enabled button, and six are of a disabled split button.

## Verification

- **Before the repair,** 24 rows fail in Chromium: every row of #1185 property 1 and of #1188 property 1. The rows of both properties 2 pass, and so do those of #1185 property 3, in the three engines.
- **Mutations** ([readings](checks/mutations.txt)), in the three engines, with the same rows in each: each of the plan's fails the rows that the plan names. Where the container is the fault, the rows of #1188 that read the container of a standard or an outlined icon button fail too.
- **Affected files,** `tests/button/`, `tests/button-group/`, `tests/toolbar/`, `tests/forced-colors/`, `fieldset-disabled` and `private-properties`, 38 files at `6b13d3208`, one engine at a time. An expected failure counts as passed:

  | Engine   | Passed | Failed | Skipped by an engine condition |
  | -------- | ------ | ------ | ------------------------------ |
  | Chromium | 1953   | 0      | 0                              |
  | Firefox  | 1936   | 0      | 17                             |
  | WebKit   | 1721   | 0      | 232                            |

  The new file passes whole in each. Most of WebKit's skipped rows are those of forced colors, which Playwright's WebKit doesn't emulate.

- `just fmt`, `just lint` and `just typecheck` in `packages/material-x` are clean, and `just legacy-scan` has no finding.

## Not run

- The visual rows, which run on GitHub alone. No image is expected to change, so the pull request has no `record-baselines` label.
- The dark theme, by the author. The reviewer read it, and the same states change there.
