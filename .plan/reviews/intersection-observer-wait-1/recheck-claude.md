# #605, the intersection observer hook's rows wait for the reports: recheck

**Files read at `5eb0d48b0`**, the head of `core/intersection-observer-wait-1` and of #605, from `origin`, detached in slot f. The delta from the [feature proof](feature-proof-claude.md) at `c06985885`, which `68d576a47` recorded, is `68d576a47..5eb0d48b0`.

- It changes `packages/core/tests/controllers/useIntersectionObserver.browser.test.ts`.
- It adds the implementer's [script](../../intersection-observer-wait-1/probes/repeat.py) and [transcript](../../intersection-observer-wait-1/checks/reviewer-1.txt), and a section of the [report](../../intersection-observer-wait-1/intersection-observer-wait-report.md).
- The hook's source doesn't change.

Written by the reviewer on 2026-12-07, on #602 r0 with decisions at `42699a18c`. I ran it in place of the reviewer of the feature proof, at the coordinator's request.

**Verdict: `reviewer-1` is resolved over repeated runs, and nothing else is broken. #605 is accepted at `5eb0d48b0`.**

- `verify` run [47815247702](https://github.com/ausginer/material-x/actions/runs/47815247702) passed on `5eb0d48b0` in every job.
- The affected file passed its 6 rows in each of `chromium`, `firefox` and `webkit`.
- The unit changes no visual row, so it has no baselines proposal to inspect.

## `reviewer-1`: resolved

- **The repair.**
  - `dueReports`, which waited on a second observer and so on the order between observers, is gone.
  - `reportsBeforeDue(observer, callback)` has the hook's own observer, which the hook returns, observe a new 10 px element. It polls the callback until that element's report arrives, unobserves it, and returns every other reported target.
  - The two rows that expect no report expect `[]`.
- **Why the wait is sound.** One observer's reports don't depend on other observers.
  - The row's change and the new element's observation happen in the same task, so one rendering update computes both, for the same observer.
  - Within one update, the observer queues entries for its targets in the order in which they were observed. The target comes before the new element, and one callback delivers them.
  - Reports from an earlier update come in an earlier or the same callback. The delay probe defers each callback by 100 ms, and that keeps their order.
  - So a report that m1 or m2 causes reaches the callback no later than the new element's report.
- **Repeated runs** ([transcript](checks/recheck.txt)): the implementer's `repeat.py`, unchanged, with the 100 ms delay, and the same script without the delay ([variant](probes/recheck-repeat-nodelay.py)).

  | State | Chromium, delay, 20 runs | Firefox, delay, 5 runs | WebKit, delay, 5 runs | Chromium, no delay, 10 runs |
  | --- | --- | --- | --- | --- |
  | unmutated | all 6 pass in 20 | all 6 pass in 5 | all 6 pass in 5 | all 6 pass in 10 |
  | m1: observation starts when the hook is called | its row fails in 20 | in 5 | in 5 | in 10 |
  | m2: `disconnected()` doesn't disconnect the observer | its row fails in 20 | in 5 | in 5 | in 10 |
  - Before the fix, the feature proof found m1 caught in 9 of 10 runs and m2 in 6 of 10, in Chromium with the delay, and m1 not caught without it.
  - Each mutation fails exactly the row that guards it, in every run.
  - This matches the implementer's transcript.

## Nothing else

- The rows that expect a report and the row on the returned observer don't change.
- Property 1's results stand: the delay doesn't break the rows unmutated in any engine.
- The `expect.poll` bound of 1 s that the feature proof noted is unchanged. `reportsBeforeDue` polls under the same bound. With the 100 ms delay, the new element's report comes well within it, as the runs show.

## Scope

- **Covered:**
  - The delta `68d576a47..5eb0d48b0`.
  - #602's property 2 over 20 runs in Chromium and 5 in Firefox and WebKit, with the delay, and 10 runs in Chromium without it.
  - `verify` on the head.
- **Not covered:** Safari, which needs macOS. Rates over repeated runs aren't bounds, as the feature proof's _Limits_ say.

## Routing

- **The coordinator:** #605 is accepted at `5eb0d48b0`. A head that adds only records keeps the acceptance.
