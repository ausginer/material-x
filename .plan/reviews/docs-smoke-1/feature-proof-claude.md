# The docs check counts nothing that closing a page cancels: feature proof

**Commit files were read at:** `6492cf2541945b626cb956240dd9008252d0f9af` (`repo/docs-smoke-1`, #783, slot c, clean). **Diff read:** `083a96a7a` (exclusive) to `6492cf254` (inclusive), one commit.

**Governing records:** #781 r0, _Required property_, and [`repo:RD-14`](../../decisions/RD-14.md) property 6. The implementer's record is the [report](../../docs-smoke-1/docs-smoke-report.md).

**Lens:** feature proof. Nothing is repaired.

**Verdict: accepted. No findings.** Both witnesses of #781 hold, and `verify` passes on the reviewed head.

## Scope

**Covered.** `check` in `.scripts/docs-smoke.ts` and its callers, the script's header against the new behavior, the two witnesses, one mutation, a probe of this review's, the whole check, and CI's run.

**Not covered.**

- The docs site wasn't rebuilt here. The local runs read a copy of the build that slot c held. The branch changes no file that the build reads, and CI's `docs` job built the site from the pull request's merge with `main`.
- The report's 200 unforced loads on two cores weren't repeated. They are read from its record.
- The unit changes no test file and no visual row, so it has no affected files in Firefox or WebKit and no baselines proposal. The check itself runs only in Chromium, as property 6 says.

## The frame's request in flight at the close fails nothing: holds

The copy is made after `await settled` and before anything else, and `check` returns the copy. `goto` has waited for `load`, so the copy is made at the later of the two ends that property 6 names.

With the server holding the frame's answer for 2 s and `page.close()` starting 500 ms after its call, I counted the loads whose trace has the frame's request before the close and its `net::ERR_ABORTED` after it:

| Script             | Exit | In flight at the close | Failed loads |
| ------------------ | ---- | ---------------------- | ------------ |
| base (`083a96a7a`) | 1    | 20 of 20               | 20 of 20     |
| head               | 0    | 20 of 20               | 0 of 20      |

The base is the mutation that removes the mechanism.

## A failure within the observed period still counts: holds

- **The issue's witness.** With the connection of each request for the `top-app-bar.stories` chunk dropped, the base and the head both exit 1 with 284 of 288 pages, and fail the same four: `top-app-bar--docs` and the top app bar's three stories.
- **Mutation.** With the copy made before `await settled`, the same run exits 0 with 288 of 288 pages. So this witness detects a copy that is made too early.
- **The last moment of the period.** Before the change, the time that the close took also collected failures whose events reached Node late. The change removes that margin, so a failure raised just before the signal could have been lost. [`fault-before-signal.ts`](probes/fault-before-signal.ts) raises one in the same task as the signal, right before it, on every page. It ran with four faults: a console error, an uncaught exception, a 404 and a dropped connection. At the head, each fault fails 288 of 288 pages, and each failed page reports the fault itself. None is lost.

## The rest of the change

- **The first page's `isSecureContext` assertion** adds to the copy that `check` returns, so it still fails the run.
- **Timeouts and navigation errors** are recorded before the signal resolves, so the copy has them.
- **The script's header** says that a page is observed until the later of the two ends, _"and not after"_. The base contradicted it, and the head agrees with it.
- **The whole check** passes 288 of 288 pages locally at the head.

## CI

`verify`'s full run [49523244889](https://github.com/ausginer/material-x/actions/runs/49523244889) on the reviewed head passes, with `chromium`, `firefox`, `webkit`, `static`, `docs` and `measurements`. Its `docs` job passed 288 of 288 pages. The defect is intermittent, so that pass alone doesn't show the repair. The forced loads do.

## Mutations

- **Repeated here, in Chromium:** the mechanism removed (the base).
- **Added here, in Chromium:** the copy made before `await settled`.
- **Read from the implementer's record:** none other. The report has no more mutations.

The readings and their commands are in [`feature-proof.txt`](checks/feature-proof.txt).
