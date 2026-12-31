# PR #990, the dev server's include row and the message of a wrong reduced-motion reading: feature proof

**Files were read at:** `846d5d2c1`, the head of `repo/include-row-1` and of PR #990, in slot p. **Change reviewed:** against `origin/main`, `c0c661a77`.

**Governing records:** #984 r1, #671 r3 property 5, and the architect's evidence in [`.plan/include-row-1/`](../../include-row-1/).

**Lens:** feature proof.

**Verdict: the three properties hold at `846d5d2c1`, and nothing blocks the merge except CI.** `verify` run `51300828943` on that head was in progress when this was written. Its `static` job passes, and its `chromium`, `firefox` and `webkit` jobs were running. One finding, tier C, which the pull request doesn't cause.

## Scope

- **Read:** the diff of the two test files, the plugin's `addWatchFile` calls, `setReducedMotion` and `nextPaint`, and the watcher that Vite bundles.
- **Ran, one engine at a time:** the two files unmutated, `includes.node.test.ts` in Node and `reduced-motion-document.browser.test.ts` in the three engines, with every witness below. The [readings](checks/readings.txt) and the [mutations](checks/mutations.txt) are beside this report. They are the record's own, because the implementer's are only in the pull request's description.
- **Mutations repeated in the three engines:** the five of #671 below. **Read from the implementer's record:** none.
- **Baselines:** no visual row changes and no proposal is recorded. No inspection is owed.
- **Not covered:** the cause of the two WebKit failures of #671, which stays unknown, properties 1 to 4 of #671, and the other test files of the plugin's package, which CI runs. Other sessions ran tests in the container at the same time.

## #984

| Property | Case | Result |
| --- | --- | --- |
| 1 | Each scan of `lib` delayed by 1 s, `main`'s row | fails in 5 of 5 |
| 1 | The same delay, the repaired row | passes in 5 of 5 |
| 1 | Only `lib/a.tpl.html` delayed, by 3 s, `main`'s row | fails in 2 of 2 |
| 1 | The same delay, the repaired row | passes in 2 of 2 |
| 2 | Neither included file is watched | fails in 6 of 6, 3 of them with the 1 s delay |
| 2 | `lib/a.tpl.html` alone isn't watched | fails in 6 of 6, at the second write |
| 2 | `lib/b.tpl.html` alone isn't watched | fails in 6 of 6, at the first write |

**The wait is the right one.** The watcher adds a file to the list that `getWatched` gives and calls `fs.watch` on it in one synchronous call, so a write after the wait can't be lost. The comment in the test says the same.

**The wait ends after 10 s.** No write is lost then, because the row fails before it writes, with `expected [] to include 'b.tpl.html'`. That takes a delay of 2 s for each scan. Without a delay, the server watched the file 5 to 31 ms after `createServer` returned, and 176 to 689 ms after it on a core shared with ten busy loops. So this is a limit and not a finding.

**The loss without the delay wasn't seen today.** On a core shared with ten busy loops, `main`'s row passed in 6 of 6, as the repaired one did. That the repair ends the failures of the merge queue rests on the delayed runs and on the watcher's code.

## #671, property 5

The file passes 42 of 42 in Chromium, Firefox and WebKit. The numbers are the rows that fail, the same in each engine.

| Mutation | Failed rows | What the message says |
| --- | --- | --- |
| The page forces the old setting on the root until the next frame, which is the contract's witness | 24 | The old value on the root and the element at the reading, the right one a frame later, and the new setting as `matches` at both |
| Only the element has the old setting | 24 | The old value on the element alone |
| The page's listener isn't registered | 24 | The listener didn't run, and no reading was taken |
| The root has the old setting after the change | 16 | As for the first, for the rows after the change |
| The same, without the listener | 40 | The listener didn't run, with the values where a reading was taken |

- **The messages are the same in WebKit as in Chromium.** The reporter that CI uses prints them whole there. Vitest's JSON reporter gives only the stack in WebKit and Firefox, without the message.
- **The next failure separates the browser from the style.** An old `matches` means the engine's query. A new `matches` with an old `--_motion`, or with only the reading old, means the style. No mutation made `matches` itself old.
- **The rows pass and fail on the same readings as before.** The expected values are unchanged, the additional reads come after the row's reading, and a row that passes makes none.

## Findings

### Finding feature-1: the titles of two moments are the same in the log

**Tier C. It is older than this pull request and outside property 5.**

- **Current behavior:** Vitest shortens the moment's name in the row's title. _"the element drawn before, connected again in the page's listener"_ and _"… connected again after the change"_ both become _"should follow reduce for the element drawn before, connected aga…"_, for each kind and each direction of the change. The new message doesn't name the moment either.
- **Why it is a problem:** a failure of one of these 16 rows doesn't say by its title whether the element was connected in the listener or after the change. Only its place in a list of all rows does. The two failures that #671 describes were of new elements, whose titles stay distinct.
- **Evidence:** the titles in my runs, and in the log of job 157660996125, the WebKit failure at `3148fad01`.
- **Required property:** a failure of any row of the file names its moment.
