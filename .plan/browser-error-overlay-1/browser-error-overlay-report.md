# A transform error ends a browser run at once (#598): the report

**Implemented 2026-12-07 by the implementer, on `repo/browser-error-overlay-1`,** on the coordinator's task for #598 r0, decisions at `593347573`. It repairs the architect's [reading](checks/error-overlay.txt) with the candidate that the reading's probe tried.

## What changed

- **`.scripts/vitest-config.ts`:** `createBrowserTestConfig` gives every browser project two guards. Each one is a style that hides Vite's `vite-error-overlay`:
  - `browser.orchestratorScripts` runs `HIDE_ERROR_OVERLAY` in the orchestrator's page;
  - the setup file `.scripts/no-error-overlay.browser.ts` runs first in each tester frame, before Safari's window setup and before the project's own setup files.
- Both guards are needed, as the reading found: with either one alone, rows stay stuck on the overlay. The overlay can't be turned off by configuration. Vitest sets `server.hmr` to `false`, and Vite then enables the overlay.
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

## Other checks

- Core's, box-quad's and drag's browser projects pass in Chromium: 68 files and 1,334 tests.
- The root `just typecheck` passes, and format and lint pass on both changed files.

## Limits

- Safari wasn't run locally, and neither was a CI run with a build error.
- Material-x's own browser suite wasn't run in full.
