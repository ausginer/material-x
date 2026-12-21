# The docked and floating toolbars — second recheck

**Files were read at:** `ab3b4e6be` (`material-x/toolbars-1`, slot `h`, clean, equal to `origin`), the head of #897. **Diff reviewed:** `ab26575f9`, which the [first recheck](recheck-claude.md) read, to `ab3b4e6be`. **Requested by** the coordinator.

**Governing records:** the [plan](../../toolbars-1/toolbars-plan.md#ruling-on-the-recheck-2026-12-21)'s _Ruling on the recheck (2026-12-21)_ at `252944c3b`, with its four required properties and its witnesses. `repo:RD-198` and `repo:RD-199` are unchanged. The [report](../../toolbars-1/toolbars-report.md#the-ruling-on-the-recheck)'s _The ruling on the recheck_, with `checks/recheck-ruling.txt`.

**Lens:** targeted recheck of `recheck-1` and of `verify` on the head. The commands and outputs are in [`checks/recheck-2-checks.txt`](checks/recheck-2-checks.txt). I repaired nothing.

**Verdict: accepted at `ab3b4e6be`.** `recheck-1` is closed: the four required properties hold in the three engines. `verify` `50852097011` passes on this head. `reviewer-1` to `reviewer-4` stay closed. There is one new finding, `recheck-2` (tier B). It is about the tests' shared settling helper in WebKit, which this branch doesn't change, and it doesn't hold the unit.

## Scope

**Covered.**

- The source, test and record diff since `ab26575f9`.
- Both compiled toolbar sheets, before and after.
- The affected files, unmutated, in Chromium, Firefox and WebKit, and eight mutations in each.
- CI's `verify` `50852097011`: every job, and the affected files in the three engine jobs.
- The size at the head, which the report doesn't measure again.

**Not covered.**

- What the feature proof and the first recheck covered and this change doesn't touch.
- Images: the change adds and changes none, and no proposal is pending. CI's eight toolbar visual rows pass against #898's images.
- Format, lint and typecheck: CI's `static` job passes.

**A limit.** Other sessions ran browsers on the machine during the local runs, so they weren't alone as the [rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) asks. `recheck-2` showed under that load.

## recheck-1: closed

| Required property | Reading |
| --- | --- |
| 1. The host declares `--_container-color`, unconditionally for the standard set and under `:host([color='vibrant'])` for the vibrant one | The compiled sheet has both blocks. #217's row passes in the three engines, locally and in CI |
| 2. The buttons' `--_toolbar-` properties are on the `container` and don't reach the `fab` slot | The first recheck's probe passes in the three engines, with both colour sets |
| 3. The docked toolbar keeps its whole set on its host | Its compiled sheet is identical to the one at `ab26575f9` |
| 4. `container.color` stays in the state that the contracts read | T1's and T6's rows pass, and the diff edits neither |

In the floating sheet, only the two `--_container-color` declarations moved. In `private-properties.browser.test.ts`, only the reason's text for `--_toolbar-` changed, as the ruling says.

**Size.** `toolbar/floating-toolbar` is 3525 B and `toolbar/docked-toolbar` 3071 B, the same as in the report. The link buttons, which the report also left unmeasured, read 7793 B (−4) and 8233 B (+16).

## Engines

**From CI** (`verify` `50852097011`, head `ab3b4e6be`, success): `chromium` 14448 passed, `firefox` 11556 passed, `webkit` 11313 passed, none failed. The affected files pass in each engine job. The forced-colors file is skipped in WebKit, as before.

**Locally, unmutated,** 12 files: Chromium 783 passed; Firefox 616 passed and 167 skipped; WebKit 401 passed and 382 skipped.

**Mutations repeated in the three engines.** Each fails the same rows in each engine, apart from `recheck-2`'s three extra row failures in WebKit.

| Mutation in the floating sheet | Rows that fail |
| --- | --- |
| No `--_container-color` | 3: #217's row, and T1's container colour for both sets |
| No vibrant `--_container-color` | 1: T1's container colour, vibrant |
| `--_container-color` on the container, as at `ab26575f9` | 1: #217's row |
| The vibrant `--_container-color` on `:host([color])` | 1: T15 floating `color` |
| The vibrant buttons' colours on `:host([color]) .host` | 1: T15 floating `color` |
| Both colour sets wholly on the host | 2: the probe's rows only; no row is owed, as the ruling says |
| No `--_toolbar-` colours | 23: T6, T7 and the probe |
| No vibrant `--_toolbar-` colours | 11: T6 and T7, vibrant |

**Read from the implementer's or the architect's record:** the architect's first version, with `container.color` in a state of its own, which failed T1's four colour rows. The two T15 mutations are in both lists.

## Findings

### recheck-2

**In WebKit, `settleAnimations` sometimes returns before the hovered state layer reads its end value, so T7's hovered rows can fail with nothing wrong in the toolbar.**

- **Tier:** B. An instrument that the repository relies on gives an intermittent false failure. No consumer sees anything: the layer reaches the right opacity.
- **Current behaviour:** `enter()` in `tests/toolbar/button-colors.ts` ends with `settleAnimations(button)`, and the row then reads the state layer's opacity. In WebKit the read is sometimes mid-transition.
- **Why it is a problem:** the rows can fail `verify`'s `webkit` job on a correct tree. `settleAnimations` is in `tests/browser.ts`, and its text says that it brings the animations "to their end state". Other suites use it too.
- **Evidence:**
  - Of 23 WebKit runs with both toolbar spec files, 3 had hovered rows that failed for no mutation's reason, 4 rows in all. They read 0.02 or 0.04 in place of 0.08. One of the three was of the unmutated head (`rep-5-3cpu`).
  - A [probe](probes/recheck-2-hover-settle.browser.test.ts.txt) of the same steps read 0.037, 0.032 and 0.069 right after `settleAnimations`, in 3 of 600 repeats. Each time the button still matched `:hover`, the only listed animation was the opacity transition with `playState` `finished`, and 600 ms later the opacity was 0.08.
  - It didn't show in Chromium or Firefox, in 9 runs each, nor in CI's `webkit` job on this head or on `ab26575f9`.
- **What isn't established:**
  - Why WebKit reports the transition finished while the computed opacity isn't at its end.
  - Whether it happens to a button outside a toolbar. A [second probe](probes/recheck-2-hover-settle-alone.browser.test.ts.txt) alternated the two, and neither showed it in 420 repeats, when the machine's load was lower.
- **Relation to this unit:** the change since `ab26575f9` doesn't cause it. The helper is the same as on `main`. T7 has used it since the repair of `reviewer-2`, which stays closed: that finding was the missing settling, which failed 8 focused rows in WebKit.
- **Required property:** after `settleAnimations` returns, a computed style read gives the end values of the transitions that it settled, in each engine.
- **Routed to** the architect, to open as an issue, because it outlives this branch.

## Next

The coordinator can propose #897 for merging once `verify` passes on the head that carries this record. The architect opens `recheck-2` as an issue.
