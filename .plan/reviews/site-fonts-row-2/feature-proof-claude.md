# The row of the six faces waits for a page that comes late (#1056, #1038 r1): feature proof

**Files were read at:** `5c165b840`, the head of `repo/site-fonts-row-2`, in slot `d`. **Diff reviewed:** `458ef2d87...5c165b840`, whose only changes outside records are `packages/site/tests/rows/fonts.node.test.ts` and `packages/site/tests/support/site.ts`.

**Governing record:** #1038 r1, read with `.scripts/finding.sh 1038 r1`. It names no decision. **The implementer's and the architect's records:** [`readings.txt`](../../site-fonts-row-2/checks/readings.txt) and [`timeout.txt`](../../site-fonts-row-2/checks/timeout.txt).

**Verdict: accepted at `5c165b840`, with no findings.** The three properties of #1038 hold in the three engines, and `verify` passes on this head.

## The properties

My own runs are in [the readings](checks/readings.txt).

- **Property 1 holds: a late page doesn't fail the row.** The finding's six conditions pass in each engine, 18 of 18. The old row fails in 10 of the same 18, as the finding says. Six later conditions also pass in each engine, 18 of 18. Two of them send the icon font 14 s late, which is longer than the poll's 10 s: the load event waits for that font, so the poll starts after it.
- **Property 2 holds: a missing font fails the row.** Without Roboto Mono, and without the icon font, the row fails in each engine, and the message shows the five other faces.
- **Property 3 holds.** On a page held after 760 bytes, `waitForFonts` returns after the rest was sent, in each engine. Without `readyState` it returns before. The comment says what the function waits for. The rows that call the function pass in `verify`.

## The two additions

- **The held timers are needed.** Without them, the row fails in each engine when the text fonts come 4 s late, and in Firefox also when the style sheets do. The list then has the icon font alone.
- **The screenshot is needed in WebKit, and I saw the state that it is for.** In 2 of 91 loads, none of the 40 faces was loaded after the wait had passed, and in one of the two the six had been loaded just before. None loaded in the next 2 s, and one screenshot loaded the six, both times. This agrees with the implementer's reading, with a probe of my own.
- **The screenshot hides no missing font,** as property 2's runs show.

## Mutations

Each ran in the three engines.

| Removed | Result |
| --- | --- |
| `readyState` in the wait | The call on a held page fails in each engine. FN7's row passes, because its poll covers it |
| The poll | WebKit failed 1 run of 5 with the icon font 4 s late. The other conditions that I ran pass |
| Both | WebKit fails in 3 conditions of 3. Chromium and Firefox pass |
| The held timers | Each engine fails, as above |
| The screenshot | **Survived:** WebKit passed 17 runs of 17, and the two other engines one each. The state is rare, so the two loads above are the evidence, with the implementer's 3 failures of 13 |

No mutation is read from the implementer's record alone.

## Limits

- **No committed row fails when `readyState` is removed.** #1038 asks for a call as the witness and not for a row, so this violates nothing.
- **The row reads the five widths once, after the list.** WebKit can drop the faces after they have loaded: in one of the two loads above, the first read had six and the next had none. A drop between the list and the widths could fail the row. I looked for one after a screenshot in 111 loads and saw none, but no load of that loop met the state at all.
- **WebKit's timeout on an overloaded container** didn't come back in my 43 passing and 2 intentionally failing runs of the head's row, at load averages of 15 to 53. I read the architect's trace and didn't repeat its load. In CI the row took 1313 ms in WebKit, of its 30 s.
- **What makes WebKit drop the faces** isn't known, and neither is whether a visitor can see it. #1038 says so under _Not read_.

## Runs

- **`verify`, run 51587159190 on `5c165b840`:** passes. `fonts.node.test.ts` and each other file that calls `waitForFonts` pass in `chromium`, `firefox` and `webkit`. Firefox's and WebKit's unmutated pass is read there.
- **Chromium, unmutated, locally:** `fonts`, `chrome`, `picker`, `home` and `code-card`, 253 of 253. The other callers' pass in Chromium is CI's.
- **`load.sh`:** its loops end with the script, also after SIGKILL.
- **Baselines:** there is no proposal, and none is owed: no source or visual row changes.

## What the closure of #1038 still needs

1. The architect's acceptance comment on #1038, at the accepted commit and revision 1.
2. `verify` on the pull request's head. The commit of this review changes only records.
3. The merge. The pull request says `Closes #1038`.

The probes are [the call of the wait](probes/wait.node.test.ts.txt), [the unloaded faces](probes/unloaded-faces.mjs.txt) and [the reads after a screenshot](probes/after-screenshot.mjs.txt).
