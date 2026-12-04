# The split button's disabled event rows observe the part's native button — implementation report

**Written by the implementer on 2026-12-01,** on the coordinator's task for #393 r1, on `material-x/split-leading-key-1` from `1da621391`, branched from `main` at `b065504db`. It implements the [plan](split-leading-key-plan.md). The pull request is #396.

## Outcome

- **Rows:** in each `disabled` block of `packages/material-x/tests/button/split-button.browser.test.ts`, _should fire no event for a click on the %s button_ and _should fire no event for a key on the %s button_ record the events at the host and at the part's native button, `getNativeButton(splitButton, part)`, and expect none at either. `recordEvents` takes the element that it observes, and the rows call it twice. The `enabled` rows call it with the host, as before.
- **Comment:** above those rows, it names #393 and says why the native button is observed.
- **Source:** unchanged. No size reading and no `record-baselines`.

## Verification

- **Unmutated:** the file passes in Chromium, 59 of 59, before M3 and after its revert.
- **M3,** the split button without `DISABLEABLE_ATTRS` in its transfer of attributes to its group, in Chromium, Firefox and WebKit ([reading](checks/m3-split-button.txt)). In each engine 24 rows fail, among them the three leading key rows and the three leading click rows:
  - the leading click row receives no event at the host and one `click` at the native button, in the three engines;
  - the leading key row receives no event at the host and two `click` events at the native button in Firefox and WebKit. In Chromium the host receives two `click` events, and the assertion message doesn't print the native button's.

  The other failures, in each engine, are _should disable both native buttons_, _should leave no tab stop_, _should draw the %s button as disabled_ for each part, and the trailing click and key rows. The trailing rows weren't run under M3 without this unit's change.

- **Format, lint and typecheck** of the changed test file pass.
- **CI:** `verify` passed on `b13b4dbbb`, which has the test change, in run [46636035625](https://github.com/ausginer/material-x/actions/runs/46636035625).

## Pending

The architect's acceptance of #393, which the coordinator routes.
