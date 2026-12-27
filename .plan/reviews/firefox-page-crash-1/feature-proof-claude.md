# #969 (Closes #941): feature proof

**Files read at `a21657c48`** (`a21657c48f57b2f16ef7279f2947b1e44096ac81`), the head of `repo/firefox-page-crash-1` and of #969, in slot l. Its merge base is `main` at `4cae95967`, so the diff against `main` is the whole unit.

Written by the reviewer on 2026-12-22, on the coordinator's task.

**Governing records:** #941 r1, the [reading](../../firefox-page-crash-1/firefox-page-crash-reading.md) and [its witnesses](../../firefox-page-crash-1/checks/repair.txt).

**Verdict: #969 is accepted at `a21657c48`, with one finding of tier C, on the condition that `verify` run [51083721989](https://github.com/ausginer/material-x/actions/runs/51083721989) passes on it.** That run's `firefox` job is part of property 2's witness, and it was in progress when this was written. The forced crash is gone, a page that is killed still fails the run, the mock and the oracles of `drag` still work in Firefox, and the reading establishes its cause.

## Scope

- **Read:** the diff outside `.plan/`, the reading, its checks and the probes that this review ran, Vitest 5.1.0's provider and mock code, and Firefox's source at 159.0, 161.0 and 162.0.
- **From CI:** `static`, `docs` and `measurements` had passed. **Pending:** `chromium`, `firefox` and `webkit`. The Firefox rows of the packages other than `drag` are read only there.
- **Local runs:** one engine at a time in this review. Another session ran WebKit in the container at the start.
- **Not run:** the whole suite in any engine, Firefox 162, and the CI probes. Safari has another provider, which didn't change.
- **No baselines proposal is owed:** the visual project runs in Chromium only, and Chromium's provider didn't change.

## The contract

| Property of #941 | Reading |
| --- | --- |
| 1. The record names the cause | **Holds.** See [the cause](#the-cause) |
| 2. Every Firefox project starts with the preference off, and the page opens in any order | **Holds locally, and waits for the `firefox` job.** The configurations of the root, `material-x`, `core`, `drag` and `box-quad` were loaded, and each of their Firefox browser projects has the preference off. The site's Firefox rows start Firefox through Playwright alone, where the preference is off by default. The forced order gives `OPENED 20 no crash, 40 files held 300 ms` |
| 3. A page that crashes while a test file runs fails the run | **Holds.** `kill-page.sh` with the setting: exit 1, _"The firefox page crashed while running tests"_, `VITEST_BROWSER_CONNECTION_CLOSED`. A page killed while it opens fails the run too |
| 4. The comment says why the setting is there and when it leaves | **Holds.** Firefox 161.0 still has the old reset, and 162.0 has the new one. One other sentence of the comment is wrong: reviewer-1 |

## The cause

**The reading establishes it.** Each step was checked again:

- **The assertion has one way in.** At `FIREFOX_159_0_RELEASE`, line 483 of `Modules.cpp` is the assertion. Its function is reached only through `ClearPreloadedModuleGraph`, which `ScriptLoader.cpp` calls only for an import map and only with the preference on. So the three cores of run 2 name this path, although they have no symbols, and with the preference off the path isn't reachable.
- **The forced crash is the same crash.** The record leaves open which reason Firefox gave in the forced crashes. `strace` shows a fault at address 0 at `libxul.so` file offset `0x869fbe4`, both in `force-crash.ts` and in Vitest's own page without the setting. The kernel's lines in [run 2](../../firefox-page-crash-1/checks/run-2.txt) have the same offset for the three crashes on GitHub's runner, in the same build of Firefox.
- **The order is the one that the reading describes.** In 159.0 a module loses its preload mark when a real load reuses the preloaded request.

**What stays an inference:** that the two crashes in `verify` were this one. They left no core. The form of their output, their place before any test file and their rate all fit it.

## Whether a test loses its meaning

**None does, as far as this review read.** The preference decides only whether Firefox takes a second or late import map. No browser row adds one, and the repository has one module mock in a browser, in `packages/drag/tests/support/oracles.source.ts`.

- **The mock takes effect with the preference off.** Without the `vi.mock` call, the row _should build the controller's and the session's stacks from the polyfill_ fails in each of the three engines. With it, the file passed in 10 of 10 more runs in Firefox.
- **The oracles stay connected.** The liveness rows in `equivalence-check` and `refusals` pass in Firefox, on the source and on the build.
- **The same rows run.** Those three files give 17 passed and 1 skipped in Firefox with the preference on and with it off.

## Mutations

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The setting removed, forced order | not applicable | crashes at the first opening | not applicable |
| `vi.mock` removed from `oracles.source.ts`, `disposable-drag-stack` | 1 failed | 1 failed | 1 failed |

Unmutated, `disposable-drag-stack`, `equivalence-check` and `refusals` give 17 passed and 1 skipped in each engine. No test covers `.scripts/vitest-config.ts` itself.

**Read from the implementer's record and not repeated:** the 34 files of `drag` on its source, the forced order in Firefox 162.0.1, and the two CI runs of the probes.

## Findings

### reviewer-1, tier C: the comment names the wrong way in which Vitest mocks a module

- **Current behavior:** the comment at the setting says _"With the preference off, Vitest mocks modules through its server."_ The reading's table of repairs and the description of #969 say the same.
- **Why it is a problem:** a reader who looks into a mock that fails in Firefox would look in the wrong place. No behavior depends on the sentence.
- **Evidence:** with Playwright's provider, Vitest doesn't use its server's mock registry. `registerMock` in `@vitest/browser` calls the provider's `mocker`, which registers a Playwright route. In Firefox's protocol log, the run with the preference off has `Browser.setRequestInterception` and `Network.fulfillInterceptedRequest`, whose body is the mock of `disposable-drag-stack.ts`. The run with it on has neither.
- **Required property:** the comment, and the reading where it says the same, name the mechanism that Vitest uses with the preference off.
