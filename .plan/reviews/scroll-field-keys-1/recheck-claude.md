# Recheck of the scroll field's pause of the page (#1379)

**Verdict at `9627711f2`: the unit is accepted, and no finding blocks it.** `proof-1` to `proof-3` of the [feature proof](feature-proof-claude.md) are answered. The field keeps its number, its one movement and its `change` through a pause in the three engines. Two small findings are new. `recheck-1` is for the architect to route: two of the three new rows fail when the browser draws no frame for more than 200ms, as the rows of #1404 do.

**Read at** `9627711f242fe25094c5f0a933357140d1cb52cc`, what changed since `62a2fba95`. The repair's source is `f1aa96092`, and the commits after it change only records. #1354 is merged at its head, `723f49a8f`, so nothing of it is missing. **Contract:** #1272 r4, [`repo:RD-225`](../../decisions/RD-225.md) properties 6 and 11 with the third amendment of 2027-01-01, and the [ruling](../../scroll-field-keys-1/ruling.md). The [report](../../scroll-field-keys-1/report.md) was read as a claim.

**Not covered:** a real phone, a screen reader's adjustment, a pen, and the visual rows, which `verify` ran. There is no baselines proposal, and the unit changes no style. A pause that begins 150 to 200ms after the last move is a known limit, and wasn't read.

## The ruling's list

| Step | Reading |
| --- | --- |
| 1, the wait in two parts | Done: 150ms and 50ms, in the one variable `rest`. So `isMoving`, `wait`, `place` and `touchstart` treat the second part as the first. The comment of `REST_END_MS` says why there are two |
| 2, three rows | Done. Each fails in each engine with one timer (P1). The one of the zoom doesn't run in WebKit, as the ruling says. See `recheck-1` |
| 3, the probe with its aimed pause | Repeated: 65 of 65 series of arrows in Firefox, and 40 of 40 flings in Chromium, of which 37 had the pause |
| 4, #1387's blocked page | Repeated in Chromium: 36 of 36. Firefox and WebKit are new, below |
| 5, `proof-2` and `proof-3` | Done. The wrong reason in `go` is gone, and the comment of `olderSign` is true of each value |
| 6, the texts | Done. The amendments' status names #1379, and the pull request's description calls the late pause a known limit |

**Neither reason to stop applies.** No row that existed expects anything else. The `change` without a pause comes 188 to 210ms after the last scroll event in Chromium, 180 to 234ms in Firefox and 181 to 210ms in WebKit, with medians of 198 to 202ms.

## What is proven

[Readings](checks/recheck-readings.txt). Other sessions kept the load at 28 to 65 on 12 cores.

- **The field's files,** whole and not mutated, the visual one left out: 385 of 385 in Chromium, 360 of 360 in Firefox and 343 of 343 in WebKit.
- **`verify` passes on the head** with a full run in the three engines ([run 53216864298](https://github.com/ausginer/material-x/actions/runs/53216864298)).
- **The three new rows,** 20 runs each: every run passes, and so does every run on a page that is blocked for 260ms in every 600ms. That is 320 of 320.
- **More keys and a press with the aimed pause:** 20 of 20 each for the arrows and PageUp in WebKit, and for PageUp, a press and a PageUp in a wheel's glide in Firefox. The press never went the old way, so it had no pause, and the glide had one in 4 runs.
- **#1387's small steps and notches in Firefox:** 12 of 12 each. #1387 has 3 of 8 and 1 of 8 right there before the repair.
- **The same in WebKit:** 12 of 12 small steps, and 10 of 12 series of notches. The other two rest on 134 for 133 with one `change`. #1387 has the same number in 2 of 12 runs at `723f49a8f` without a blocked page, and says that WebKit's short glide causes it. I didn't trace my two.

## Findings

### recheck-1 (B): the new rows of the wheel and the zoom fail when the browser draws no frame for more than 200ms

**Current behavior.** `pausePage` in `scroll-field.fixtures.ts` first waits for two frames. The field's 200ms already run then, from the row's own last move. When the two frames take longer than that, the field rests before the pause that the row is about, and the row fails on a field that is right.

| Firefox, with its main process stopped for 300ms again and again | First series | Second series |
| --- | --- | --- |
| _should count the steps of a wheel before and after a pause of the page as one movement_ | 14 of 20 fail | 2 of 20 |
| _should keep the number that is reached when the page pauses before the scroll goes on_ | 10 of 20 | 3 of 20 |
| _should keep its number when the page pauses before the older scroll turns back_ | 1 of 20 | 1 of 20 |

In the second series I also read how long the two frames took. Each of the 6 runs that failed had 242ms or more, and each run below 242ms passed. The wrong runs have a `change` before the pause, as a field without the repair has.

**Why it is a problem.** The rows run in the merge queue, and can stop a pull request that has nothing to do with the field. #1404 is open for this same cause in two older rows.

**Why it doesn't hold the unit.** The field does what `RD-225` says: a browser that draws nothing for 200ms is a known limit. Without the stopped process, no run of 320 failed, nor one in `verify`. The rows do what the ruling's list asks for, and they fail on the source before the repair each time.

**Required property.** Each of the three rows gives the same result when the browser draws no frame for 300ms before the row's pause, and still fails with one timer of 200ms. **For the architect:** whether #1404 takes these rows too. Its property 1 is the same, and the plan of #1387 already has #1404's four rows.

### recheck-2 (C): the JSDoc of `pausePage` explains a step of its own body to its caller

**Current behavior.** The second paragraph says _"The browser's events of the last move come before the pause. One that came after it would start the rest again, also in a field that takes the pause for a rest."_ That is why the body waits for two frames, and the caller has nothing to do for it. The two lines that wait have no comment.

**Why it is a problem.** [`documentation.md` §5.4](../../../.agents/docs/documentation.md#54-how-a-jsdoc-is-built) has an edge case in a JSDoc only when its reader can act on it. Who removes or moves the two waits doesn't find the reason there, and without them a row passes with the fault.

**Required property.** The reason is where the step is. The `comments` agent found it, and I confirmed it in the code. It doesn't hold the unit.

## Mutations

[Output](checks/recheck-mutations.txt).

- **Repeated in the three engines:** P1, P2 and P4 to P7 of this repair, and M1 to M11 of the first one on this source, which the report had as not read. Each fails a row in each engine.
- **Read from the implementer's record:** none.
- **P2 and P4,** in which a new move doesn't stop the second part, fail the row of the wheel alone. Its last steps are there for that.
- **P5,** a rest of 250ms, fails a row in each engine: _should reach the first number at once when the page changes it during a movement and right after it_. The other failures with it are rows that are known to fail at random, and I didn't read their cause.

## Comments

The `comments` agent read `useScrolling.ts`, `scroll-field.fixtures.ts` and `scroll-field-zoom.browser.test.ts` whole, and lines 561 to 700 and 2441 to 2620 of `scroll-field-scrolling.browser.test.ts`, from `5d38237f6` to the head. Its growth report: _"No JSDoc of an exported declaration or its member changed."_ No condition is lost: the sentence that left `go` was the wrong one of `proof-2`.

It also named the last sentence of `REST_END_MS`, which isn't so for a pause that begins in the last 50ms. That isn't a finding: the ruling says that the comment is right as it is.

## Limits

- **The stopped process is made by a script.** How often a runner draws nothing for 200ms at that moment wasn't read.
- **The rows were repeated from copies** that [this script](probes/repeat-rows.mjs.txt) makes, and the files themselves ran once whole and once before the mutations in each engine.
