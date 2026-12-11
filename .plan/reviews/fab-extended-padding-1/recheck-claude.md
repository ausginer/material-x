# #712's recheck: `reviewer-1` and `reviewer-2` of the feature proof

**Files read at `01d341fb2`**, the head of `material-x/fab-extended-padding-1` and of #712, from `origin`, in slot e with a detached head. Since the [feature proof](feature-proof-claude.md), recorded in `25b81f75c`, there is one commit: `01d341fb2`, the implementer's repair of the two findings. Written by the reviewer in slot e on 2026-12-11, on the coordinator's task.

**Verdict: both findings are resolved. #712 is accepted at `01d341fb2`.** `verify` [48788754461](https://github.com/ausginer/material-x/actions/runs/48788754461) passes on that head. The recheck has no new finding.

## Scope

- **Read:** the diff `25b81f75c..01d341fb2`, which changes `tests/fab/fab.spec.fixtures.ts` and `tests/fab/fab.spec.browser.test.ts` only. Nothing else changed, so the feature proof's runs and mutations stand.
- **Ran,** in Chromium at `01d341fb2`: `tests/fab/fab.spec.browser.test.ts`, 66 of 66.
- **From CI:** `verify` 48788754461, `pull_request`, on `01d341fb2`.

## The findings

- **`reviewer-1`: resolved.** `FABSizeCase` loses `extendedSet`: the field, its comment and the three values. At the head, `grep -rn extendedSet packages/material-x/tests` finds the `FABColorCase` field, its six values, and the hovered elevation row that reads them (spec, line 188). No size case declares the field, and no reader expects it.
- **`reviewer-2`: resolved.** `createFAB`'s doc comment is one paragraph, wrapped at the formatter's width, and its wording is unchanged.

## `verify`

**[48788754461](https://github.com/ausginer/material-x/actions/runs/48788754461), `pull_request`, on `01d341fb2`: success, every job.**

- **The `tests/fab` files** pass in the `chromium`, `firefox` and `webkit` jobs:
  - `fab.spec` 66 of 66, `link-fab.spec` 33 of 33, `fab-extended-transition` 8 of 8 and `fab-disabled-press` 7 of 7;
  - `link-fab` 25, with 3 skipped in Firefox and WebKit, as at `919f189e2`.
- **The visual rows** pass in `chromium`: `forced-colors.visual` 27 rows and `navigation-rail.visual` 4 rows. No image changed.
- **The job totals** are the same as at `919f189e2`.

## Remaining

- **Nothing for the implementer.**
- **The merge still needs the architect's closure acceptance** of #706, which has a tier label. Nothing in the feature proof or this recheck blocks it.
- **For the architect's reading:** the feature proof's two notes, the open extended FAB's inline padding no longer reading `--md-fab-container-width` and the `record-baselines` label question.
