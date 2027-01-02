# WebKit frees no memory under pressure in the tests (#671 property 6)

Contract: #671 r7, property 6, with the decisions at `ed388116c`. Code: `561ba0b7a`.

## What changed

- `createEngineProvider` in `.scripts/vitest/vitest-config.ts` starts WebKit with `WEBKIT_DISABLE_MEMORY_PRESSURE_MONITOR=1` beside `process.env`.
- `launchBrowser` in `packages/site/tests/support/site.ts` does the same. The issue's recommendation names only `createEngineProvider`, but the property covers the tests of every package, and the site's rows start WebKit themselves.
- `commands.emulateReducedMotion` of material-x's tests no longer computes a style before the command (#1074).

## Witnesses

All in Playwright's WebKit in the development container, while other sessions worked.

| Witness | Without the variable | With it |
| --- | --- | --- |
| 1800 MB held, and 33 s between the last style computation and the command: the microtask's two rows of the wavy linear indicator | Both fail, with the new setting as `matches` and the old value on the root at both moments | Both pass |
| `reduced-motion-document.browser.test.ts`, with the circular indicator's rule under `@media` | Not run | 5 of 42 rows fail |
| The same file, unmutated | Not run | 42 pass |
| Largest resident memory of a web process, in a whole run of material-x's WebKit rows | 1706 MB | **3808 MB** |

Transcripts: [`witnesses.txt`](checks/witnesses.txt). The wait: [`held-wait.patch.txt`](probes/held-wait.patch.txt).

## Memory of a whole run

Each run was one run of the `browser` and then the `spec` project, two web processes at a time, read every 3 s ([script](probes/suite-memory-whole.sh.txt), [readings](checks/suite-memory.txt)).

- **With the variable, the largest process is under the limit of 4 GB, and near it.** It grew through the whole `browser` project and was largest at its end, 1649 s after the start. The other process then held 3041 MB, so the two held 6849 MB together. The `spec` project's processes reached 1642 MB.
- **Without it,** the two largest held 1706 MB and 1453 MB.
- One process runs its project's files one after another, and its memory grew until the last one. So a `browser` project with more rows can probably pass 4 GB. The memory in CI wasn't read.

**Rows that failed in these runs.** With the variable, 4 of 13,699: two of `parent-child-sequences`, which ran out of time, and two of `scroll-field-scrolling`, which read times. Without it, 1, in `chip-press`, which reads frames. The load average was 72 at the first run's start and 35 at the second's. The three files then passed with the variable, 174 rows, in a run of their own. So the load is the probable cause, which these runs don't prove.

## Other checks

- The site's `scheme` and `page-change` rows pass in WebKit, 18 rows, in 541 s on the busy machine, partly beside the next run. No run without the variable was made to compare the time.
- In Chromium, the 10 files of material-x for reduced motion, the progress and loading indicators and the switch's motion pass, 492 rows.
- Lint on the changed files and the root `typecheck` pass.
