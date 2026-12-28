# A disabled button's colors, checked or without a container: the report

**By the architect, 2026-12-28, on `material-x/disabled-buttons-1`, from `main` at `58ebc6642`,** for #1185 r0 and #1188 r1, by the [plan](disabled-buttons-plan.md).

## Outcome

The plan's approach holds, with no change to it.

- **`src/button/styles/utils.ts`:** the renderer gives a checked rule `notDisabled`, except the one of `selected.disabled`.
- **`src/button/styles/icon/main.styles.css`:** a disabled standard or outlined icon button has a container opacity of 0.
- **`src/button/styles/outlined/tokens.ts`:** `selected.disabled` has the container's opacity and no outline.
- **`src/button/spec-consistency.md`:** its line on the disabled colors names a checked button.
- **`tests/button/button-disabled.spec.browser.test.ts`:** 42 rows. 20 of them run with the button disabled by its own attribute and again by its group, and two are of an enabled button.

## Verification

- **Before the repair,** 24 rows fail in Chromium: every row of #1185 property 1 and of #1188 property 1. The rows of both properties 2 pass.
- **Mutations** ([readings](checks/mutations.txt)), in Chromium: each of the plan's fails the rows that the plan names. Where the container is the fault, the rows of #1188 that read the container of a standard or an outlined icon button fail too.
- **Affected files,** `tests/button/`, `tests/button-group/`, `tests/toolbar/` and `tests/forced-colors/`, one engine at a time:

  | Engine   | Passed | Expected to fail | Skipped by an engine condition |
  | -------- | ------ | ---------------- | ------------------------------ |
  | Chromium | 1841   | 0                | 0                              |
  | Firefox  | 1823   | 1                | 17                             |
  | WebKit   | 1609   | 0                | 232                            |

  The new file passes whole in each. Most of WebKit's skipped rows are those of forced colors, which Playwright's WebKit doesn't emulate.

- `just fmt`, `just lint` and `just typecheck` in `packages/material-x` are clean, and `just legacy-scan` has no finding.

## Not run

- The visual rows, which run on GitHub alone. No image is expected to change, so the pull request has no `record-baselines` label.
- The dark theme.
