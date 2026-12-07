# The intersection observer hook's rows wait for the reports (#605, #602 r0): feature proof

**Files were read at:** `c06985885` (`core/intersection-observer-wait-1`, slot `e`, detached, clean). **Diff reviewed:** `42699a18c..c06985885`, one commit. It changes `packages/core/tests/controllers/useIntersectionObserver.browser.test.ts` and adds the implementer's record in `.plan/intersection-observer-wait-1/`.

**Governing records:** #602 r0, read with `.scripts/finding.ts`, with decisions at `42699a18c`, as the coordinator pinned them. Its properties 1 and 2 name `repo:RD-20`'s floor and no other decision. The implementer's [report](../../intersection-observer-wait-1/intersection-observer-wait-report.md) and [witnesses](../../intersection-observer-wait-1/checks/witnesses.txt).

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The affected file is the one test file. The hook's source doesn't change. Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/) and [`probes/`](probes/).

**Verdict: not accepted at `c06985885`.**

- **Property 1 holds** in Chromium, Firefox and WebKit.
- **Property 2 holds in Firefox and WebKit, but not in Chromium.** There, each row that expects no report passes at random with the mutation that it guards: `reviewer-1`, tier C.
- **`verify` run 47807599160 on the head fails** on one row outside the unit: `split-button.visual`, which is #552. The affected file passes in its three engine jobs ([CI](#ci)).

No baselines proposal exists for the unit, and none is owed: it changes no visual row.

## Scope

**Covered.**

- The test file's change, against #602's two properties.
- **The implementer's witnesses, repeated.** `probes/run.py` ran in each engine, one engine at a time.
- **The reviewer's probes** ([`probes/run-review.py`](probes/run-review.py)):
  - m1 and m2 without the delay;
  - m1 and m2 with the delay on the rows as at `42699a18c`;
  - the order in which each engine delivers two observers' reports, with no delay ([`probes/observer-order.browser.test.ts.txt`](probes/observer-order.browser.test.ts.txt), copied into core's tests to run);
  - a delay of 1500 ms in Chromium;
  - m1 and m2 with the delay, repeated: 10 runs each in Chromium, and 5 each in Firefox and WebKit.

  [Transcript](checks/feature-proof.txt).

- `verify` on the head ([CI](#ci)).

**Not covered.**

- Safari. It needs macOS.
- Whether Chromium's order of delivery departs from the Intersection Observer specification. The specification's order of notification wasn't read.
- Another session's short Vitest run in slot `f` was active during these runs, and the machine wasn't idle. Whether load changes Chromium's order of delivery wasn't read.

## The required properties

**Property 1, each row that expects a report passes with every report delayed by 100 ms: holds.** With the implementer's delay probe, all 6 rows pass in Chromium, Firefox and WebKit. With the probe, the rows as at `42699a18c` fail the three rows that expect a report, in each engine. Both results match the implementer's.

**The rows' bound.** The report rows wait through `expect.poll`, whose timeout is 1 s by default: `timeout = 1e3` in `vitest/dist/chunks/index.CZzC1gGg.js`, and core's configuration sets none. With a delay of 1500 ms in Chromium, four rows fail after about 1 s:

- the three rows that expect a report;
- _"should report nothing after the host disconnects"_, which polls for the first report before it disconnects the host.

#602's property and its witness ask for more than two frames and at least 100 ms, so this isn't a finding. Before the change, the rows waited two frames. Now they wait 1 s, and `dueReports` waits for the test's timeout.

**Property 2, each row that expects no report fails when the hook observes its target while the row expects it not to: holds in Firefox and WebKit, not in Chromium.**

| Mutation, with the 100 ms delay | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| m1: observation starts when the hook is called | caught in 9 of 10 runs, and passed in the reviewer's run of `run.py` | caught in 5 of 5, and in each single run | caught in 5 of 5, and in each single run |
| m2: `disconnected()` doesn't disconnect the observer | caught in 6 of 10 runs | caught in 5 of 5, and in each single run | caught in 5 of 5, and in each single run |
| m1 without the delay | passed: not caught | caught | caught |
| m2 without the delay | caught | caught | caught |

- **The rows as at `42699a18c`** with the delay, under m1 and under m2, fail only their three report rows in each engine. Both no-report rows pass, so the base doesn't catch either mutation, as #602 expects.
- **Order of delivery, 50 rounds per case, no delay.** One case is two observers' first reports, an older observer created and observing before a newer one. The other is an older observer's report of a change against a newer observer's first report.
  - Firefox and WebKit: the older observer's report came first in 50 of 50 rounds, in both cases.
  - Chromium: the older observer's report came first in 22 of 50 rounds, in both cases. In the other 28, the newer observer's first report was delivered with no report from the older observer before it.

## Mutations

**Repeated in the three engines:** m1 and m2, which remove property 2's two mechanisms. Intersection observer delivery and its timing are engine-specific. The implementer's m1 and m2 were single runs per engine, each recorded as caught.

**Read from the implementer's record, not repeated with other inputs:** none. The implementer's runs were repeated in full.

**A mutation that one engine catches and another doesn't:** m1 and m2 in Chromium against Firefox and WebKit. See `reviewer-1`.

## CI

`verify` run 47807599160 on `c06985885`, event `pull_request`, concluded **failure**. [Transcript](checks/ci.txt).

- **`chromium`** (job 146589804553): `Test Files 1 failed | 307 passed (308)`. The failure is `visual/material-x`, `split-button.visual.browser.test.ts`, _"should match the sizes, closed and open"_, _"4 pixels (ratio 0.01) differ"_. That is #552, open: _"The split button's sizes screenshot fails in CI on unchanged code, by four edge pixels"_. The unit changes only a core test. `browser/core (chromium)`'s `useIntersectionObserver.browser.test.ts` passes, 6 tests.
- **`firefox`** (job 146589804606): `Test Files 214 passed | 1 skipped (215)`. The affected file passes, 6 tests.
- **`webkit`** (job 146589804520): `Test Files 213 passed | 2 skipped (215)`. The affected file passes, 6 tests.

The base `42699a18c`'s `verify`, run 47804374149, passed. Nothing is accepted until a `verify` run passes on the head.

## Findings

### `reviewer-1`: in Chromium, `dueReports` doesn't wait for the hook's due report, so the rows that expect no report pass with the defect at random (tier C)

- **Finding.** _"Should observe nothing while the host is disconnected"_ and _"should report nothing after the host disconnects"_ pass in Chromium with the mutation that each guards, in some runs. With the 100 ms delay, m1 passed in 2 of 11 runs and m2 in 4 of 11. Without the delay, m1 passed its one run.
- **Current behavior.**
  - `dueReports(target)` creates a new observer on the target and resolves at its first report. Its JSDoc, and the report's _What changed_, say that the engine notifies a document's observers in creation order, so the new observer reports after each older observer's due report.
  - Chromium delivered the newer observer's first report with no earlier report from the older observer in 28 of 50 rounds, for a first report and for a change report alike. Firefox and WebKit delivered in creation order in 50 of 50.
  - So in Chromium the rows can read the callback before the hook's due report arrives.
  - The implementer's witness recorded m1 and m2 as caught in Chromium from one run each. The reviewer's run of the same `run.py` passed m1.
- **Why it is a problem.** #602 property 2 requires each such row to fail when the hook observes its target while the row expects it not to, in each engine at `repo:RD-20`'s floor, with the delay of property 1's probe. In Chromium the rows still _"pass with the defect that they guard"_, which is what #602 reports of the base. The tier is the finding's own: no consumer observes it.
- **Evidence.** [`checks/feature-proof.txt`](checks/feature-proof.txt) at `c06985885`:
  - the order probe's counts per engine;
  - the reviewer's run of `run.py`: Chromium m1, `Tests 6 passed (6)`;
  - m1 without the delay in Chromium, `6 passed`;
  - the repeated runs: Chromium m1 caught in 9 of 10, m2 in 6 of 10, and Firefox and WebKit 5 of 5 each.
- **Required property.** #602 property 2: each row of the file that expects no report fails when the hook observes its target while the row expects it not to, with property 1's delay, in Chromium as in Firefox and WebKit, on every run.

## Limits

- Repeated runs show rates, not bounds. A mutation that Firefox or WebKit catches in 5 of 5 runs may still pass a rarer run.
- Chromium is Playwright's build, `chromium-1254`.
