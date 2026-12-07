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
