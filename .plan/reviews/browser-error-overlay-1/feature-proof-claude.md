# Browser projects hide Vite's error overlay (#599, #598 r0): feature proof

**Files were read at:** `11ae0fe10` (`repo/browser-error-overlay-1`, slot `e`, detached, clean). **Diff reviewed:** `origin/main...11ae0fe10`. That is `593347573`, the architect's reading and probe, and `11ae0fe10`, the repair and its report.

**Governing records:** #598 r0, read with `.scripts/finding.ts`, with decisions at `11ae0fe10`, as the coordinator pinned them. Its one required property names [`repo:RD-20`](../../decisions/RD-20.md)'s floor, read at `11ae0fe10`. The architect's [reading](../../browser-error-overlay-1/checks/error-overlay.txt), and the implementer's [report](../../browser-error-overlay-1/browser-error-overlay-report.md) and [witness](../../browser-error-overlay-1/checks/error-overlay-repair.txt).

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The unit changes `.scripts/vitest-config.ts`'s `createBrowserTestConfig` and adds `.scripts/no-error-overlay.browser.ts`. Every browser project of every package runs through them, so CI's full run is the unmutated pass of the affected files. Locally, the witness's files run: material-x's `tests/core/elements` and `tests/switch` from the root. Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/) and [`probes/`](probes/).

**Verdict: #598's required property holds at `11ae0fe10` in Chromium, Firefox and WebKit, and `verify` passes on the head.** Each guard's removal is caught. The orchestrator guard's removal is caught in all three engines. The tester frame guard's removal is caught in Chromium and WebKit and not in Firefox, and the record doesn't say why: `reviewer-1`, tier C. The report doesn't name its head or read CI, which the engines rule asks of a harness unit: `reviewer-2`, tier C. Both are in the unit's record, and neither changes a run's result. No baselines proposal exists for the unit, and none is owed: it changes no visual row.

## Scope

**Covered.**

- The two source changes against #598's property 1, and the report's claims.
- **The witness,** run by the reviewer's [`probes/feature-proof.sh`](probes/feature-proof.sh) in Chromium, Firefox and WebKit, one engine at a time, with no other test run on the machine. It runs the implementer's witness, and it also compares each row of the four files that don't import `mx-checkbox` with that row's result in the run without the error ([transcript](checks/feature-proof-probe.txt)).
- **Two mutations in the three engines** ([below](#mutations)).
- **Every browser project's resolved configuration,** read by [`probes/resolved-guards.ts`](probes/resolved-guards.ts) with all four engines and the visual project declared ([transcript](checks/resolved-guards.txt)): 29 browser projects across material-x, core, box-quad and drag, the visual and Safari projects included. Each has the orchestrator script, and each has `no-error-overlay.browser.ts` as its first setup file, before `safari-window.browser.ts` and before the project's own. No project builds a browser configuration outside `createBrowserTestConfig`.
- **`verify`** on the head ([CI](#ci)).

**Not covered.**

- Safari. It needs macOS, and the witness doesn't name it. The resolved configuration gives its projects both guards. `RD-20`'s floor includes Safari and the browsers without a suite in the gate (`RD-20`, the answer of 2026-11-21).
- A CI run with a transform error. CI's time limits were not tested with one.
- A browser project of a package other than material-x with an error. The configuration reading covers the others.
- Vitest's UI mode, and headed runs other than Safari's. The overlay is hidden in them too, and the error still reaches the terminal.

## The required property

**Property 1: holds in Chromium, Firefox and WebKit.**

| Engine | Without the error | With the error |
| --- | --- | --- |
| Chromium | exit 0 after 21 s, 299 passed | exit 1 after 16 s, 3 files failed, 150 passed |
| Firefox | exit 0 after 27 s, 269 passed, 30 skipped | exit 1 after 19 s, 3 files failed, 139 passed, 11 skipped |
| WebKit | exit 0 after 17 s, 268 passed, 31 skipped | exit 1 after 14 s, 3 files failed, 138 passed, 12 skipped |

- In each engine, the files that fail are `CheckableCore.browser`, `CheckableCore-a11y.browser` and `checkbox-radio.spec.browser`, which import `mx-checkbox`. Each fails to import, after Vite's _"Pre-transform error: Transform failed"_.
- **Each of the other four files' 150 rows has the result it has without the error,** row by row, skips included. The implementer's witness compares totals, and this comparison is per row.
- No line names the overlay, and each run with the error ends sooner than the run without it.
- The counts match the implementer's.

## Mutations

**Repeated in the three engines,** with the syntax error, by `feature-proof.sh <engine> m1|m2`. Each removes one guard, so each removes part of property 1's mechanism. Pointer interception and actionability are engine-specific.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| **m1:** remove `orchestratorScripts: [{ content: HIDE_ERROR_OVERLAY }]` | caught: exit 124 at the 420 s timeout, 26 switch rows failed, 78 overlay lines | caught: exit 124 at 420 s, 13 rows failed, 39 overlay lines | caught: exit 124 at 420 s, 22 rows failed, 66 overlay lines |
| **m2:** remove `no-error-overlay.browser.ts` from `setupFiles` | caught: exit 1 after 46 s, `switch.spec.browser.test.ts:186` fails, 6 overlay lines | **not caught:** exit 1 after 18 s, every row has its result, no overlay line | caught: exit 1 after 45 s, the same row fails, 6 overlay lines |

**m2 in Chromium with one worker** (`VITEST_MAX_WORKERS=1`): not caught. The run ends after 18 s, and every row has its result. See `reviewer-1`.

**Read from the record, not repeated:** the implementer ran no mutation. The architect's [reading](../../browser-error-overlay-1/checks/error-overlay.txt) has the base without either guard: the 300 s timeout in Chromium and Firefox, and in WebKit the project didn't start. It also has each guard alone in Chromium: frame only, timed out; orchestrator only, 77 s with two rows on the overlay.

## CI

`verify` run 47801738269 on `11ae0fe10`, event `pull_request`, concluded **success**. `scope` chose _"mode: full"_. The earlier run 47800634011, on `593347573`, was cancelled. [Transcript](checks/ci.txt).

- **`chromium`** (job 146569812346): `Test Files 301 passed (301)`.
- **`firefox`** (job 146569812627): `Test Files 212 passed | 1 skipped (213)`.
- **`webkit`** (job 146569812332): `Test Files 211 passed | 2 skipped (213)`.

Every browser file runs both guards, so these are the affected files' unmutated pass. `tests/switch/switch.browser.test.ts` (58) and `tests/core/elements/CheckableCore.browser.test.ts` (112) pass in each job. No test reads `document.head`'s or `document.styleSheets`' contents in a way that the guard's `<style>` would change: the reviewer searched `packages/*/tests` and `src` for it.

## Findings

### `reviewer-1`: the witness doesn't reach the tester frame guard when files run one at a time, and the record says both guards are needed in every engine (tier C)

- **Finding.** With the frame guard removed (m2), the witness passes in Firefox, and it fails in Chromium and WebKit on one row. The report says, without naming an engine, _"Both guards are needed, as the reading found: with either one alone, rows stay stuck on the overlay."_ The architect's reading of each guard alone ran in Chromium only.
- **Current behavior.**
  - Firefox's browser projects run one file at a time: `fileParallelism` is `false`, and `maxWorkers` is 1 (`.scripts/vitest-config.ts:316-317`). With the frame guard removed, no row there meets the overlay.
  - Chromium with `VITEST_MAX_WORKERS=1` behaves the same.
  - In Chromium and WebKit, with two workers, the one row that fails is `switch.spec.browser.test.ts:186`, in the `spec` project. The reading is that the overlay reaches only a tester frame that is open when the error is sent, and in these runs that is the other worker's. This is read from the four runs above, and Vitest's frame lifecycle wasn't read.
- **Why it is a problem.** The engines rule says that a mutation that a row catches in one engine and not another is a finding, unless the row or the contract says why. Neither does. The frame guard's witness is one row that depends on scheduling, so a reviewer can't tell from the record whether the frame guard matters in Firefox or Safari, or whether the frame guard's witness is sound. Nothing observable changes: the repair applies both guards in every engine, and property 1 holds.
- **Evidence.** [`checks/feature-proof-probe.txt`](checks/feature-proof-probe.txt), the m2 runs of each engine and the one-worker run in Chromium, at `11ae0fe10`. The report, _What changed_, third bullet.
- **Required property.** The unit's record states in which engines and conditions each guard is shown necessary, and why the frame guard's removal passes the witness in Firefox.

### `reviewer-2`: the report doesn't name its head or `verify`'s state, for a unit whose subject is the harness (tier C)

- **Finding.** [`browser-error-overlay-report.md`](../../browser-error-overlay-1/browser-error-overlay-report.md) names no head, and doesn't say that `verify` is pending or give its result.
- **Current behavior.** The report names only _"decisions at `593347573`"_. Its _Limits_ say that _"neither was a CI run with a build error"_, and say nothing of `verify` on the head.
- **Why it is a problem.** The [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) says: _"The report names the head, and says that `verify` is pending or gives its result."_ It also says: _"A unit whose subject is CI, the harness or an engine's configuration reads CI before it reports."_ The [handoff](../../../.agents/docs/handoff.md#record-the-handoff) asks for the same, for a unit with a pull request. This unit's subject is the harness. This review reads `verify` on `11ae0fe10`, and it passes, so the gate is met. The unit's own record doesn't show it.
- **Evidence.** The report at `11ae0fe10`.
- **Required property.** The unit's report names its head and `verify`'s state on it.

## Limits

- Local runs were on this machine at `11ae0fe10`, in Playwright's builds of Chromium, Firefox and WebKit, with Vite 8.4.0-beta.1 as installed by `aube install`.
- The probe's 420 s timeout ended each m1 run, so m1's row counts are of the rows that ran before the timeout.
