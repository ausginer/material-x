# PR #577, the repair of the feature proof's `reviewer-1`: recheck

**Files were read at:** `60a885516`, the head of `material-x/checkable-core-1` and of PR #577, detached in slot f. **Diff reviewed:** `3cdd035e6..60a885516`. The [feature proof](feature-proof-claude.md) was committed at `3cdd035e6`. `60a885516` changes four files ([§1](checks/recheck-checks.txt)):

- `src/checkbox/styles/default/main.styles.css` and `src/radio/styles/default/main.styles.css`: `outline: none` on each element's `:host`, as `mx-switch`'s `:host` has;
- `tests/core/focus-layer.spec.browser.test.ts`: a new row, _"should draw no browser focus ring on the host on keyboard focus"_, for each case of the file;
- the implementer's [report](../checkable-core-report.md), its section _Repair of `reviewer-1`_.

**Governing records:** [`repo:RD-133`](../../decisions/RD-133.md) property 6, which says that the focus indicator and the focus layer _"draw what they draw today"_. The [plan](../checkable-core-plan.md)'s stopping boundary, _"a visual row draws differently"_. The feature proof's [`reviewer-1`](feature-proof-claude.md#reviewer-1).

**Lens:** a recheck of what `3cdd035e6..60a885516` changes, under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The affected files are `focus-layer.spec.browser.test.ts`, which the repair changes, and the checkbox's and the radio's `browser` and `spec` files, which test the two sheets that it changes. The packages were built in slot f at `60a885516`. The runs are in [`checks/recheck-checks.txt`](checks/recheck-checks.txt).

**Verdict: `reviewer-1` is resolved, and the repair has a witness in the three engines. As far as this lens goes, the PR is ready to merge.** `verify` run 47701109972 passed on `60a885516`. Its `chromium` job passed the checkbox's and the radio's visual files, which include the two keyboard-focused rows that failed at `7ef192269`. No baseline was recorded again. This recheck has no finding.

## Scope

- **Read:** each file that `60a885516` changes. The two sheets' other `outline` rules: the indicator's outline is on `.indicator` in the checkbox and on `.off` in the radio, under `:host(:focus-visible)`, so the host's `outline: none` doesn't remove it.
- **Ran, locally, one engine at a time:**
  - **Unmutated, Chromium:** the five affected files, `browser` and `spec` projects, 135 passed and 1 skipped ([§2](checks/recheck-checks.txt)).
  - **The mutation that removes the repair's mechanism,** both `outline: none` declarations, in Chromium, Firefox and WebKit. In each engine the new row fails for the checkbox, the checkbox with `error` and the radio, 3 failed and 5 passed ([§3](checks/recheck-checks.txt)). The implementer's record states only Chromium. The feature proof saw the ring in the three engines, and the row catches it in each of them. One more mutated Chromium run, not saved, ran the whole Chromium suite, because `just test` split the `-t` pattern into words: 3 failed and 6395 passed, the same three rows. So no other non-visual row catches the ring.
  - **Unmutated, the new row in Firefox and WebKit:** 8 passed in each ([§4](checks/recheck-checks.txt)).
- **From CI:** `verify` run 47701109972, on `60a885516`, passed in full. The five affected files are `✓` in its `chromium`, `firefox` and `webkit` jobs, and `focus-layer.spec` has 82 tests in each ([§5](checks/recheck-checks.txt)).
- **Limits:**
  - Another session ran WebKit tests in slot g while these runs ran. The rows read computed styles after `Tab`, which don't depend on timing, and each run gave the same result in each engine.
  - The sizes in the implementer's report weren't measured again. The repair adds two declarations.
  - **Not covered:** the visual project, which is CI's, and the feature proof's other mutations, whose files and rows didn't change. The feature proof's runs stand.

## The repair against `reviewer-1`

`reviewer-1` required that a keyboard-focused `mx-checkbox` and `mx-radio` draw Material's focus indicator and focus layer and no other ring, as before the move (`RD-133` property 6). At `60a885516`:

- the host's computed `outline-style` is `none` after `Tab`, for all six cases, in the three engines;
- the indicator rules are unchanged, and the row _"should draw the focus indicator on keyboard focus"_, which reads the indicator's outline, passes in the three jobs;
- the two keyboard-focused visual rows pass in CI's `chromium` job against the baselines on `main`, which the PR doesn't change.

So the elements draw what they drew before the move, and the plan's stopping boundary is no longer crossed.
