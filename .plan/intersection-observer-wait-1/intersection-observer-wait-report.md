# The intersection observer hook's rows wait for the reports, not for frames (#602): the report

**Implemented 2026-12-07 by the implementer, on `core/intersection-observer-wait-1`,** on the coordinator's task for #602 r0, decisions at `42699a18c`, from `origin/main` at `42699a18c`.

## What changed

Only `packages/core/tests/controllers/useIntersectionObserver.browser.test.ts` changed. `nextFrames()` is gone, and with it the fixed wait of two animation frames.

- **The rows that expect a report** poll the callback's calls with `expect.poll` until they reach the expected value. _"Should report a change of the intersection"_ waits for the first report before it moves the target.
- **The rows that expect no report** await `dueReports(target)` and then read the callback. `dueReports` creates a new observer on the target and resolves at its first report. The engine notifies a document's intersection observers in one task, in the order in which they were created. So the new observer's first report comes after any report that the hook's older observer has due for the same rendering update. The rows don't depend on how late the engine delivers.

The hook's source doesn't change.

## Witnesses

[`probes/run.py`](probes/run.py) ([transcript](checks/witnesses.txt)) runs the file in each engine. [`probes/delay-intersection-reports.ts`](probes/delay-intersection-reports.ts) is the probe: it delays every report by 100 ms, and the file imports it first.

- **Property 1.** With the probe, all 6 rows pass in Chromium, Firefox and WebKit. With the probe, the rows as at `42699a18c` fail the three rows that expect a report, in each engine.
- **Property 2.** With the probe:
  - m1, which starts observation when the hook is called, fails _"should observe nothing while the host is disconnected"_;
  - m2, which removes `observer.disconnect()` from `disconnected()`, fails _"should report nothing after the host disconnects"_.

  Each mutation fails only that row, in each engine.

- Without the probe, all 6 rows pass in each engine.

The finding's witness requires all three engines, so the rows ran in Firefox and WebKit as well as Chromium.

## Other checks

- Format, lint and core's typecheck pass on the test file.

## Limits

- The order in which observers are notified is the HTML specification's, and these runs show it in each engine. A repeated run of the file under load in Firefox wasn't made.

## After the feature proof

- **[`reviewer-1`](../reviews/intersection-observer-wait-1/feature-proof-claude.md#reviewer-1).** The rows that expect no report don't depend on the order in which the engine notifies different observers any more, which Chromium doesn't keep.
  - **What they read:** they have the hook's own observer, which the hook returns, observe a new element, and wait for that element's report.
  - **Why that is reliable:** one observer queues its reports in the order of its rendering updates and delivers them in that order. So every report that was due for the target comes before that report.
  - **The expectation:** the rows then expect no report for any target other than the new element. `dueReports` is gone.
- **Repeated runs with the 100 ms delay** ([script](probes/repeat.py), [transcript](checks/reviewer-1.txt)):
  - unmutated, the 6 rows pass in each run;
  - m1 fails _"should observe nothing while the host is disconnected"_, and m2 fails _"should report nothing after the host disconnects"_;
  - each mutation fails its row in 20 of 20 runs in Chromium and 5 of 5 in Firefox and WebKit.
- **Without the delay,** m1 and m2 each fail their row in 10 of 10 runs in Chromium.
- **Not changed:** the hook's source, and the report rows' `expect.poll` bound of 1 s, which the review noted and didn't make a finding.
