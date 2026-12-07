# A transform error ends a browser run at once (#598): the report

**Implemented 2026-12-07 by the implementer, on `repo/browser-error-overlay-1`,** on the coordinator's task for #598 r0, decisions at `593347573`. The repair's head is `11ae0fe10`. It repairs the architect's [reading](checks/error-overlay.txt) with the candidate that the reading's probe tried.

## What changed

- **`.scripts/vitest-config.ts`:** `createBrowserTestConfig` gives every browser project two guards. Each one is a style that hides Vite's `vite-error-overlay`:
  - `browser.orchestratorScripts` runs `HIDE_ERROR_OVERLAY` in the orchestrator's page;
  - the setup file `.scripts/no-error-overlay.browser.ts` runs first in each tester frame, before Safari's window setup and before the project's own setup files.
- The overlay can't be turned off by configuration. Vitest sets `server.hmr` to `false`, and Vite then enables the overlay. [Which guard a run needs](#which-guard-a-run-needs) says when each guard is needed.
- The probe's `hide` mode took Safari's setup file out of the list. The repair keeps it.

## Witness

[`probes/error-overlay-repair.sh`](probes/error-overlay-repair.sh) ([transcript](checks/error-overlay-repair.txt)) runs the reading's probe files, material-x's `tests/core/elements` and `tests/switch`, from the root. It runs them once without the error and then with the same syntax error appended to `checkbox.ts`.

| Engine | Without the error | With the error |
| --- | --- | --- |
| Chromium | 20 s, 7 files, 299 passed | 16 s, 3 files failed, 150 passed |
| Firefox | 28 s, 7 files, 269 passed, 30 skipped | 19 s, 3 files failed, 139 passed, 11 skipped |
| WebKit | 17 s, 7 files, 268 passed, 31 skipped | 14 s, 3 files failed, 138 passed, 12 skipped |

- In each engine, the three files that fail are the ones that import `mx-checkbox`: `CheckableCore.browser`, `CheckableCore-a11y.browser` and `checkbox-radio.spec.browser`. They fail to import.
- The other four files have 150 rows in each engine, and every row that isn't skipped passes. No line names the overlay.
- Each run with the error ends sooner than the run without it, because the three importing files don't run.
- Without the repair, at `9848131c9`, the reading's probe reached its 300 s timeout in Chromium and in Firefox.

## Which guard a run needs

_Added 2026-12-07, on the feature proof's `reviewer-1` ([review](../reviews/browser-error-overlay-1/feature-proof-claude.md))._

- **Where the overlay is drawn.** When a module fails to transform, Vite's `logError` sends the error with `server.environments.client.hot.send(…)`, which names no client. So every page whose Vite client is connected at that moment receives it and draws the overlay. Read in `node_modules/vite/dist/node/chunks/node.js` at `11ae0fe10`, Vite 8.4.0-beta.1.
- **Which pages are connected then.**
  - In each browser page of a run, Vitest's orchestrator gives every test file a new tester frame. `runIsolatedTestInIframe` removes the file's former frame and loads a new one, and each new batch of files removes the batch before it. Read in `@vitest/browser`'s `orchestrator-*.js` at `11ae0fe10`, Vitest 5.1.0.
  - So the pages connected when the error is sent are each worker's orchestrator page, the importing file's own frame, and the frame of any file that another worker is running at the same moment.
  - The importing file's frame runs no row, because the file fails to import. A file that starts later gets a new frame, and that frame never receives the error.
- **The orchestrator's guard is needed in every engine.** The orchestrator page stays for the whole run, and its overlay covers every later file's frame. The architect's reading (Chromium, orchestrator guard missing) and the review's m1 (Chromium, Firefox and WebKit) time out.
- **The tester frame's guard is needed only while another file's frame is open when the error is sent.** That needs two workers or more, as Chromium's and WebKit's projects have (`BROWSER_WORKERS`, 2).
  - In the review's m2 with two workers, Chromium and WebKit each fail one row, `switch.spec.browser.test.ts:186`, in the frame that the other worker had open.
  - Firefox's projects run one file at a time (`fileParallelism: false`, `maxWorkers: 1`), as do Chromium's with `VITEST_MAX_WORKERS=1`. There, no other frame is open, so m2 passes the witness.
  - Safari's projects also run one file at a time. They receive the frame guard anyway, so the configuration doesn't depend on the worker count.
- **Limit of the witness.** It catches the frame guard's removal only when a pointer row of another file is running at the moment of the error, which depends on scheduling. The review's two-worker runs caught it in Chromium and WebKit. The repair keeps the guard in every engine, because the worker count is a setting (`--maxWorkers`, or Vitest's `VITEST_MAX_WORKERS`) and not a property of the engine.

## CI

_Added 2026-12-07, on the feature proof's `reviewer-2` ([review](../reviews/browser-error-overlay-1/feature-proof-claude.md))._

- `verify` run 47801738269 on the repair's head, `11ae0fe10`, passed in full, `scope`'s _"mode: full"_. In each engine's job, every browser file ran with both guards. The review's [transcript](../reviews/browser-error-overlay-1/checks/ci.txt) has the counts:
  - `chromium`: 301 files passed;
  - `firefox`: 212 passed and 1 skipped;
  - `webkit`: 211 passed and 2 skipped.
- The commit that adds this section changes records only. `verify` on it is pending when it is pushed.

## Other checks

- Core's, box-quad's and drag's browser projects pass in Chromium: 68 files and 1,334 tests.
- The root `just typecheck` passes, and format and lint pass on both changed files.

## Limits

- Safari wasn't run locally, and neither was a CI run with a build error.
- Material-x's own browser suite wasn't run in full.
