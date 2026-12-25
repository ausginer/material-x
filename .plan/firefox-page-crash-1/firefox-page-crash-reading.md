# Why Firefox's page crashes between two projects

The reading for [#941](https://github.com/ausginer/material-x/issues/941), 2026-12-22.

## The cause

**The page of the next project crashes while it opens, on an assertion in Firefox 159's module loader:** `MOZ_RELEASE_ASSERT(!ModuleIsLinked(module))` in `JS::ResetPreloadedModule`, [`js/src/vm/Modules.cpp` line 483](https://github.com/mozilla-firefox/firefox/blob/FIREFOX_159_0_RELEASE/js/src/vm/Modules.cpp#L483). The three cores of [run 2](checks/run-2.txt) have this reason and this line. No test file has loaded at that point, and memory isn't involved.

Three things meet:

1. **Vitest turns on `dom.multiple_import_maps.enabled`,** which is off by default in Firefox 159. `resolveLaunchOptions` in `@vitest/browser-playwright` 5.1.0 sets it, so that Vitest can mock a module with an import map.
2. **Vitest's page adds an import map each time it opens,** to learn whether the browser takes one after a module has loaded (`supportsLateImportMaps` in `@vitest/browser`). With the preference on, Firefox then resets every module that is still marked as preloaded.
3. **A module can keep that mark although the page has linked it.** Vitest's page has a `modulepreload` link to `defineProperty-….js`, and Vite serves the main script's import of the same file under another address. The two module graphs meet at `/@vite/client`, which imports `env.mjs`. Firefox 159 clears a module's mark only when a real load asks for that module. When the preloaded graph is complete before the main script's graph reaches `/@vite/client`, no real load asks for `env.mjs`. It is linked and still marked, and the reset asserts.

The order in the third point is a matter of chance, so the crash is rare. When the server holds back the two files through which the main script reaches `/@vite/client`, [every first opening crashes](checks/forced-order.txt), in Vitest's page and in a page without Vitest.

That the assertion belongs to this path is a reading of the source at `FIREFOX_159_0_RELEASE` and of Firefox's own log of its module loader. Playwright's build has no symbols, so the cores name the assertion and not its callers.

## Why the logs of `verify` show the next page

Vitest attaches the handler of a run's promise only after the page has opened. A page that crashes before that gives an "Unhandled Rejection" and no summary, as in both logs of `verify`. A page that crashes during a test gives an "Unhandled Error" and a summary. A page killed on purpose in each place gave these two outputs.

## How often

| Reading | Openings or changes | Crashes |
| --- | --- | --- |
| `verify`, 924 jobs that passed and the two that crashed, about 7 openings each | about 6,500 | 2 |
| [Run 1](checks/run-1.txt), changes of project | 5,373 | 0 |
| [Run 2](checks/run-2.txt), openings without a test | 17,517 | 3 |
| Run 2, changes of project after the suite's history | 608 | 0 |

The crash needs only an opening of Vitest's page and nothing of the suite, so nothing ties it to the last change of project: that both occurrences came there is taken for a coincidence. Run 1's result fits this rate, because it would have given about one crash.

Two of the owner's three runs were used. [Run 51055411513](https://github.com/ausginer/material-x/actions/runs/51055411513) gave no reading, because the probe hung before its loop, and doesn't count.

## The repair

| Way | What it does | What it costs |
| --- | --- | --- |
| **Turn the preference off for Firefox** | Firefox refuses the late import map, so it never resets a module. Vitest reads that and mocks a module through Playwright's request interception | One launch option in `.scripts/vitest-config.ts` |
| Playwright 1.66.1, with Firefox 162.0.1 | Mozilla rewrote the reset (bug 2061323), and the forced order doesn't crash it | Chromium and WebKit change with it, and perhaps the baselines |
| Run the job again when it crashes | Hides the crash | The job stays unsound |

**Chosen: the preference.** It removes the cause on the pinned Firefox, and it changes no other engine and no baseline. The one browser mock of the repository, in `packages/drag/tests/support/oracles.source.ts`, works without it: `drag`'s 34 files on its source pass. A launch option of the config wins over Vitest's own.

The setting is for Firefox before 162. It leaves when Playwright's Firefox is 162 or later, so its comment says that.

**The setting is in `createEngineProvider`, and [its witnesses](checks/repair.txt) pass.** Before it, the forced order crashed Vitest's page at the first opening. With it, 20 openings didn't crash, and a page killed during a test file still failed the run with Vitest's message. The `firefox` job of the pull request reads the rows of the packages other than `drag`.

## Probes

- [`force-crash.ts`](probes/force-crash.ts) forces the crash in a page without Vitest.
- [`open-pages.ts`](probes/open-pages.ts) opens Vitest's page again and again. With `PROBE_HOLD=300` it forces the crash there, so it is the cheap witness of the repair.
- [`kill-page.sh`](probes/kill-page.sh) ends a page during a test file, and [`kill-opening-page.ts`](probes/kill-opening-page.ts) while it opens.
- [`firefox-page-crash.yml.txt`](probes/firefox-page-crash.yml.txt) is the workflow of the two runs. It was at `.github/workflows/firefox-page-crash.yml` on this branch alone, and it doesn't go to `main`.
