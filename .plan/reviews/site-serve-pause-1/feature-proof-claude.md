# #906 (Closes #901 r0): feature proof

**Files read at `9b1f29ea9`**, the head of `repo/site-serve-pause-1` and of #906, in slot i. The branch's base on `main` is `2174350cd`.

Written by the reviewer on 2026-12-21, on the coordinator's task.

**Governing record:** [#901](https://github.com/ausginer/material-x/issues/901) revision 0, read with `node .scripts/finding.ts 901 r0`. It names no decision.

**Verdict: #906 is accepted at `9b1f29ea9`.** Both required properties hold, each witness fails without the mechanism that it is for, and `verify` passed on this head. The pass has no findings. One departure from `handoff.md`, which the implementer reported, is described below for the coordinator.

## Scope

- **Read:** the whole diff against `2174350cd`, the implementer's [readings](../../site-serve-pause-1/checks/witnesses.txt), the architect's reading and probe that #901 cites, and the pull request's description.
- **From CI:** `verify` run [50855968876](https://github.com/ausginer/material-x/actions/runs/50855968876) on this head passed. `records` and `deploy` were skipped. `serve.node.test.ts` passes with 3 rows in each of the `chromium`, `firefox` and `webkit` jobs, and the four other files named below pass there too, apart from one skipped row of `fonts` in WebKit and three of `page-change` in Firefox. No row failed in any of them, so #895 didn't show in this run.
- **Ran locally:** the new file and the four files whose rows give the server a pause or a hold (`home`, `picker`, `page-change` and `fonts`), unmutated in Chromium, 169 of 169 rows; the mutations below in the three engines' projects; and two probes. The [transcript](checks/runs.txt) has all of them.
- **Static checks** of the two changed source files: `lint`, `fmt-check` and the site's `typecheck` pass.
- **Not run locally:** the rest of the site's suite, which is CI's.
- **No baselines proposal is owed:** the unit changes only the tests' server and adds a row file.

## The properties

| Property | Reading |
| --- | --- |
| 1. When the pause's promise rejects, the server ends that answer and leaves no error unhandled. The page arrives cut, never as a whole one | **Holds.** The client gets the first part and then an error, and the run has no unhandled error. With `serve.ts` as it is at `2174350cd`, the answer never ends and `ERR_HTTP_HEADERS_SENT` is unhandled |
| 2. A missing file, and a `hold` that rejects, still answer with 404 and the site's `404.html` | **Holds.** Both rows read the status and the whole body |

**The mutations, all repeated in the three engines' projects** ([script](probes/mutations.sh.txt), [configuration](probes/mutations.config.ts.txt)). The results are the same in each, as expected: the rows start no browser, and the server and the client are Node's.

| Mutation of `serve.ts` | Result |
| --- | --- |
| Without the new branch, as at `2174350cd` | The pause's row times out, and the run reports the unhandled error |
| The answer is ended, not cut, once its head is sent | The pause's row fails: the client reads a normal end |
| Without the `return` after the cut | The 3 rows pass, and the run fails by the unhandled error, as the row's comment says |
| Each failed answer is cut | The rows of the missing file and of the `hold` fail |
| Each failed answer is ended | All 3 rows fail |

The first and the fourth are also in the implementer's record, and agree with it. No mutation is taken from that record alone.

**A first batch of these runs was void, and isn't evidence.** All of them passed, because Vitest's file cache gave each run the `serve.ts` of the first one. The transcript's batch runs without that cache, and prints that each mutation was applied. I removed the two copies of `serve.ts` that my runs had left in the slot's cache.

## Beyond the rows

**The case that #901 reports, in the three engines** ([probe](probes/failed-answers.ts.txt)). A row's `page.waitForFunction` is the pause, and the page closes while it waits. With the old server the error is unhandled in Chromium, Firefox and WebKit. With the new one there is none in any of them.

**Other ways for the answer to fail.** None leaves an unhandled error. In the first two, the answer is cut and the server answers the next request:

- The pause rejects 50 ms after the last part. All the text has arrived, and the client still gets an error in place of a normal end.
- The pause rejects at once, or throws, or `splitPage` throws. The connection is cut before the first part leaves, so the client gets no status either. Property 1 holds, but a row that needs the first part must reject later, as the new row does.
- The client has already left when the pause rejects.

**A page that stays open** sees its document's request fail in each engine ([probe](probes/open-page.ts.txt)). Its `page.goto` still waits for its own limit, 5 s in the probe. The contract is about the answer, so this isn't a finding, and no row does it.

## For the coordinator: a lint error was cleared by hand

The implementer reports that `lint-fix` left one error in the new file, and that it changed a type by hand. [`handoff.md`](../../../.agents/docs/handoff.md#verify-what-you-changed) step 4 says to list such an error and not to resolve it by hand.

- **What changed:** `Promise.withResolvers<void>()` became `Promise.withResolvers<never>()`. The rule is `typescript/no-invalid-void-type`. I got the same error from a copy of the file with `void`.
- **Effect on the unit:** none. The type is accurate, since the row's promise only rejects, and it doesn't exist at runtime. The change came during the implementer's run of the whole suite, but all of this review's runs and CI's are of the final file.
- **What is left:** the rule wasn't followed, and the pull request's description and the implementer's readings don't name the lint error. `verify`'s `static` job runs `lint`, so the step followed as written would have left this branch failing its gate. Whether the step should say otherwise is the architect's call.
