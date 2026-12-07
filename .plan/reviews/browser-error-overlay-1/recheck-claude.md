# Browser projects hide Vite's error overlay (#599, #598 r0): recheck

**Files were read at:** `9c85603d0` (`repo/browser-error-overlay-1`, slot `e`, detached, clean). **Diff reviewed:** `b3b23d194..9c85603d0`, one commit that changes only [`browser-error-overlay-report.md`](../../browser-error-overlay-1/browser-error-overlay-report.md). Since the feature proof's head `11ae0fe10`, nothing but records has changed.

**Governing records:** #598 r0, decisions at `11ae0fe10`, as the coordinator pinned them. The [feature proof](feature-proof-claude.md), at `11ae0fe10`, with its `reviewer-1` and `reviewer-2`.

**Scope:** whether the amendment resolves `reviewer-1` and `reviewer-2`, and whether its new claims hold. No code changed, so no row, witness or mutation runs again. The feature proof's runs stand. [Source readings](checks/recheck-sources.txt).

**Verdict: `reviewer-1` and `reviewer-2` are resolved at `9c85603d0`. No new finding.** #598's property 1 holds, as the feature proof found. The last commit that changed more than records is `11ae0fe10`, and `verify` run 47801738269 passes on it. `verify` run 47807158330 on `9c85603d0` was in progress when this recheck was written. The head is accepted for merging only when it passes.

## `reviewer-1`: resolved

The new section, _Which guard a run needs_, does three things:

- It replaces the claim, which named no engine, that both guards are needed in every engine.
- It states when each guard is needed. The orchestrator guard is needed in every engine. The frame guard is needed only when another file's frame is open at the error, which takes two workers or more.
- It says why the frame guard's removal (m2) passes the witness in Firefox, in Safari and in Chromium with one worker. It names the witness's limit: catching m2 depends on scheduling.

That is the property `reviewer-1` asked for. Its claims were checked at `9c85603d0`:

- **`logError` sends to every client.** `logError` calls `server.environments.client.hot.send({ type: "error", … })`, which names no client. Read at `node_modules/vite/dist/node/chunks/node.js:8434-8442`, Vite 8.4.0-beta.1.
- **A new tester frame per file.** `runIsolatedTestInIframe` removes the same file's earlier frame and appends a new one. Each batch starts by removing every frame of the batch before it. Read at `orchestrator-DKafhqt6.js:75-87` and `131-158`, `@vitest/browser`, Vitest 5.1.0.
- **Worker counts.** `BROWSER_WORKERS` is 2. `fileParallelism` and `maxWorkers` are parallel only for Chromium and WebKit (`.scripts/vitest-config.ts:31` and `316-317`), so Firefox and Safari run one file at a time.
- **The m2 results that the section cites** match the feature proof's [transcript](checks/feature-proof-probe.txt).

**Note, not a finding.** The section lists the pages connected at the error as each worker's orchestrator page, the importing file's frame, and another worker's open frame. The orchestrator code also leaves the frames of a batch's earlier files open until the next batch, so their clients receive the error too. Those files have finished and run no further row. So the section's conclusion doesn't change: no row of a later file meets the overlay in a frame without the guard. The feature proof's runs agree.

## `reviewer-2`: resolved

The report now names the repair's head, `11ae0fe10`. Its _CI_ section names `verify` run 47801738269 on that head, _"mode: full"_, and the three engines' file counts, which match the review's [`checks/ci.txt`](checks/ci.txt). It also says that the records commit's `verify` is pending.

## Limits

The feature proof's limits stand: Safari wasn't run, and neither was a CI run with a transform error.
