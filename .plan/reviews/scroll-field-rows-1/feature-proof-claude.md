# Feature proof of the scroll field's two rows (#1277, #1292, pull request #1350)

**Verdict at `48f6f384d`: #1292 is proven. #1277's three numbered properties are proven, and one finding of tier B is open on its row:** `reviewer-1`, the row passes when the field itself cuts a fling short. The architect rules whether the unit has to repair it. `reviewer-2` is tier C, on the text of #1277.

**Read at** `48f6f384d8dee24b88b66bcf2875e9e73ab03aec`, against its merge base with `main`, `99a70c674`. **Contract:** #1277 r2 and #1292 r2, which replaced r1 during this review, and [`RD-225`](../../decisions/RD-225.md) properties 6 and 11 as they are at that commit.

**Scope:** the two changed rows, their comments and the unit's [report](../../scroll-field-rows-1/scroll-field-rows-report.md). **Not covered:** the field's source, which the unit doesn't change, except where a reading of the fling led to it; and a machine loaded on purpose, which the task excluded.

## Runs

The [output](checks/runs.txt) has each run, and [the changes](checks/changes.txt) are there as diffs. The runs were local, one engine at a time, on a machine that other sessions share, with a load of 1 to 13 on 12 cores.

- **Unmutated, both files whole, in the three engines:** all rows pass. `scroll-field-scrolling` has 87 in Chromium, 72 in Firefox and 69 in WebKit, and `scroll-field` has 92, 91 and 90. The row of #1272 passed in this run.
- **`verify`** passed on this head in [run 52880761581](https://github.com/ausginer/material-x/actions/runs/52880761581). It ran Chromium only.

| Property | The change | Engines | New row | Old row |
| --- | --- | --- | --- | --- |
| #1277, 1 | 20 flings on a page slowed 20 times | Chromium | Passes: 60 of 60 flings, in 3 runs | Fails: 2 of 20 flings |
| #1277, 2 | The browser snaps | Chromium | Fails: 8 rows | Not run |
| #1277, 3 | One number farther | Chromium | Fails: 1047 for 1046 | Not run |
| #1292, 1 | The 30ms listener | All three | Passes | Fails: 170 to 171ms |
| #1292, 2 | A pause of 1000ms | All three | Passes | Fails: 2 `change` events |
| #1292, 3 | `REST_MS` of 150 | All three | Fails: 150 to 151ms | Not run |
| #1292, 3 | `change` at each `scrollend` | All three | Fails: 0 to 15ms | Not run |

- **The fling's row runs in Chromium only,** because the other two engines take no dispatched touch, so its mutations ran there only.
- **Two changes of the reviewer's own to #1292's row, in the three engines:** a `change` that fires twice fails it, and a pause of 400ms passes it. With 400ms the old row fails in WebKit and passes in the other two.
- **No mutation was read from the implementer's record.** All of the contract's were repeated.

## Comments

The agent `comments` read `99a70c674..48f6f384d` and has **no findings**. The unit changes no JSDoc.

- **It read** the two changed files, `scroll-field.fixtures.ts`, `useScrolling.ts`, `rows.ts`, `scroll-field.tpl.html` and a part of `RD-225`. Of the two changed files it read the changed rows and what is around them.
- **Its growth report:** _"No JSDoc of an exported declaration or its member changed."_

One comment is false in the case of `reviewer-1`, which names it. No baselines proposal is owed, because no image changes.

## Findings

### The fling's row passes when the field cuts the fling short (reviewer-1, tier B)

- **Finding:** the row takes the place where the field's own smooth scroll begins for the place where the browser's scrolling ended. When the field starts that scroll before the fling has run out, the row accepts the shorter way, as long as it is more than 30 rows.
- **Contract:** `RD-225` property 6: _"A fling goes as far as in a scroll container without snapping, and from there at most to the nearest number. Only the end of the list stops it earlier."_ The body of #1277 says that the repaired test _"still fails when a fling of the field is cut short"_. Its numbered property 2 names only the browser's snapping, and the row meets that.
- **Why it is a problem:** the old row was the one that failed for such a field. With this unit, a change of the field that ends each fling early passes the tests that were run, and the user's fling stops before it should.
- **Evidence:**
  - **A mutation that ends a finger's fling while it is slower than 2px/ms:** the field stops on 1043, and a plain container goes to 1045.58. The new row passes and the old one fails. At 1px/ms the field stops on 1045, with the same two results.
  - **No other row fails for it.** At 2px/ms, `scroll-field-scrolling`, `scroll-field` and `scroll-field-zoom` pass whole in Chromium: 87, 92 and 79 rows.
  - **A mutation that does the same to each scroll that slows down** stops the field on 1036, almost 10 rows short, and the new row passes. One other row fails for that one, _should follow a smooth scroll that comes during the field's own way_, because a script's scroll is cut too.
  - **It happened without a mutation.** On a page slowed 40 times, the `scroll` events come more than 200ms apart, and the field's own timer ended the fling. The row passed with the field on 1035 and 1036. It also passed once on 1033, in a run without the trace that shows the cause.
  - **The comment** _"Where the browser's scrolling ended"_ is false in each of these cases.
- **Required property:** a test fails when the field ends a fling clearly before the browser would have, and its result still doesn't depend on two flings going equally far.

### A rate of 6 doesn't fail the old test by itself (reviewer-2, tier C, on the text of #1277)

- **Finding:** property 1's witness needs a rate at which the old test fails in one of 20, and says _"A rate of 6 did."_ Here, with a load of 2 to 5, it didn't.
- **Current behavior:** at 6 the old row passed 100 of 100 flings, and at 12 it passed 20 of 20. At 20 it failed 2 of 20, and at 40 it failed 2 of 20. A loop took 3 to 15 times as long after the command, so the page was slowed. The implementer's 5 failures at 6 came with a load of 14.
- **At 40 the new row fails too,** in 2 of 120 flings, by its threshold of 30 rows. The flings ended after 15 and 20 rows. The field's timer had ended the first, and the second has no trace. So the witness is met at 20 and not at each rate that fails the old row.
- **Why it is a problem:** whoever repeats the witness at 6 on a quiet machine can't tell the old row from the new one.
- **Evidence:** the runs named _OLD x20_ and _NEW x20_ in the [output](checks/runs.txt).
- **Required property:** the witness names a rate, or a condition, that fails the old test when it is repeated.

## For the architect

- **The field ends a fling early on a page slowed 40 times.** It is the 200ms of `RD-225` property 11, and the unit doesn't change it. It isn't reported as a finding, because a page that is only busy for a moment doesn't show it: with one task of 100, 300 or 500ms in the middle of a fling, the field went to 1046 in 5 of 5 flings each, as a plain container did. Whether property 11 should name this limit is the architect's call.
- **The unit's report and the pull request's description follow r1.** Both still say that the witness of #1277 isn't met as it is written, which r2 changed.

## Recheck at `8af10b725`, 2026-12-31

**Verdict: not accepted. `reviewer-1` and `reviewer-2` are closed, and `recheck-1` is new, tier B.** The repaired row fails when the field's 200ms run out after the fling and before its `scrollend`, although the fling isn't cut and the field is right. That happens at random on a busy machine, so property 1 of #1277 r3 doesn't hold. Property 4 holds, and #1292 stays proven.

**Read at** `8af10b725402b0a30894ac95fc2f4619d7b2be31`, against `d3467c8c4`, the architect's answer. **Contract:** #1277 r3, #1292 r2, and the known limit that `d3467c8c4` adds to [`RD-225`](../../decisions/RD-225.md).

**Scope:** the fling's row, its comments, the unit's [report](../../scroll-field-rows-1/scroll-field-rows-report.md) and the new limit. The field's source and the row of #1292 are the same as at `48f6f384d`, so that row's mutations weren't repeated. No image changes, so no baselines proposal is owed.

### Runs

The [output](checks/recheck-runs.txt) has each run, and the [additions](checks/recheck-changes.txt) are there as a diff. The load was 5 to 102 on 12 cores, from other sessions. That is the state in which #1277 was found, so rows were also read without throttling.

- **The changed file whole, unmutated, one engine at a time:** all rows pass, with 87 in Chromium, 72 in Firefox and 69 in WebKit. The fling's row runs in Chromium only, as before.
- **`verify`** passed on this head in [run 52894973454](https://github.com/ausginer/material-x/actions/runs/52894973454), in Chromium.

| Property of #1277 r3 | The change | Row of `8af10b725` | Other rows |
| --- | --- | --- | --- |
| 1, its witness | 20 flings at a rate of 20, load 35 to 21 | Passes: 20 of 20 | Old: fails 7 of 20, just before |
| 1 | No throttling, load 25 to 64 | **Fails 1 of 120** | Old: fails 2 of 20. `48f6f384d`: passes 40 of 40 |
| 1 | One task of 200ms, 100ms after the fling's last `scroll` | **Fails 5 of 5** | Old and `48f6f384d`: pass 5 of 5 each |
| 2 | The browser snaps | Fails: 7 rows | Not run |
| 3 | One number farther | Fails: 1047 for 1046 | Not run |
| 4 | A finger's fling ends below 2px/ms, and below 1px/ms | Fails: cut short, both | Not run |
| 4 | Each scroll that slows down ends below 2px/ms | Fails: cut short | Not run |

**The mutations of properties 2, 3 and 4 were all repeated, in Chromium alone,** because the other two engines don't run this row. None was read from the implementer's record.

### The row fails for a fling that wasn't cut (recheck-1, tier B)

- **Finding:** the row takes each `scrollTo` before the first `scrollend` for a fling cut short. The field also calls it when its 200ms run out after the fling has stopped, while the `scrollend` is still to come.
- **Contract:** property 1 of #1277 r3: the test _"passes when the field rests on the number nearest to the place where the browser's scrolling of the field ended"_.
- **Why it is a problem:** Chromium sends the `scrollend` about 150ms after a fling's last `scroll`. A delay of some 50ms there is enough for the field's timer to come first. So the test can still stop an unrelated pull request on a slow runner, and its message says that the field cut the fling. This repair brought the failure in.
- **Evidence:**
  - **Without throttling or a mutation,** at a load of 51, one fling ended at 1045.58 and the field rested on 1046, with one `change`. All of that is right, and the row failed with _"expected true to be false"_.
  - **The order of the events** was traced with the 200ms task: `scrollTo` at 1045.58, 302 to 312ms after the last `scroll`, and the `scrollend` 1 to 4ms later, also at 1045.58. A plain container's fling ends at the same place. With a task of 100ms, 1 of 5 flings had that order and failed.
  - **The same order came by itself** in 2 of 40 flings with the row of `48f6f384d`, at a load of 67 and 91. That row passed both.
- **The new limit of `RD-225` doesn't cover it.** The limit is about a fling that the field ends early. Here the fling has gone all its way.
- **Required property:** the test passes when the fling has gone as far as the browser takes it and the field rests on the nearest number, whichever of the field's timer and the `scrollend` comes first. It still fails for the two mutations of property 4.
- **For the architect, on the text of #1277:** property 4 says _"before the browser's scrolling of the fling has ended"_. Read as the `scrollend` event, it asks for this failure and contradicts property 1. Read as the place where the fling runs out, it doesn't.

### The earlier findings

- **`reviewer-1`, closed.** The row now fails for each mutation that it passed before, and its comments are true.
- **`reviewer-2`, closed.** r3 asks for a rate at which the old test fails beside the new one, and the report gives it.
- **What the proof accepted is kept,** except for `recheck-1`. A fling that ends on a number no longer needs a case of its own.

### Comments

The agent `comments` read `d3467c8c4..8af10b725` and has **no findings**. I checked the three comments of the row against `useScrolling.ts`, and they are true. The unit changes no JSDoc.

- **It read** the changed test file, except a part of about 800 lines outside the changed row, and `useScrolling.ts` whole.
- **Its growth report:** _"No JSDoc of an exported declaration or its member changed."_

### For the architect and the implementer

- **The known limit is reached at a rate of 20 too, when the machine is also loaded.** At a load of 51 to 72, the new row failed 45 of 60 flings at that rate. It called 40 of them cut short, and 27 of those rested before 1045, some more than 20 rows short, where it is right to fail. In the other 5 the row's own wait of 500ms was over before the field had rested. The text of `RD-225`, none of 60 at 20, is true of its own runs. A rate alone doesn't describe the state.
- **Without throttling, no fling was cut** in the 140 that were logged, at a load of 25 to 91. In the one that the row called cut short, the field's timer ran at the fling's end.
- **The unit's report is incomplete in the same place.** It says that a call before the `scrollend` _"is the field's own way, which cuts the fling short"_, and its _Limit_ names only a fling that the field ends.

## Second recheck at `0ea86b6bd`, 2027-01-01

**Verdict: accepted. `recheck-1` is closed, and each property of #1277 r4 holds with its witness.** #1292 stays proven. `recheck-2-1` is new, tier C, on the text of a known limit in `RD-225`, and holds nothing back. The row can still fail at random in that limit alone. That took a forced pause of one of Chromium's processes, and was in none of 80 flings without one.

**Read at** `0ea86b6bd7adf15be4f12de85c930ff68832b1ca`, against `8af10b725`. The row's repair is `0c4d30314`. **Contract:** #1277 r4, decisions at `614ca3b90`, #1292 r2, and the [ruling](../../scroll-field-rows-1/ruling.md).

**Scope:** the fling's row, its comments, the unit's [report](../../scroll-field-rows-1/scroll-field-rows-report.md), the pull request's description and the limit's new text. **Not covered:** the runners of the merge queue.

**Confirmed unchanged:** the field's source is that of `99a70c674`, and the row of #1292 is that of `48f6f384d`. So that row's mutations weren't repeated. No image changes, so no baselines proposal is owed.

### Runs

The [output](checks/recheck-2-runs.txt) has each run, and the [additions](checks/recheck-2-changes.txt) are there as diffs. The load was 14 to 54 on 12 cores, mostly from other sessions. One run added six busy loops, for three and a half minutes.

- **The changed file whole, unmutated, one engine at a time:** all 87 rows pass in Chromium and all 69 in WebKit. In Firefox, all 72 passed in 2 of 5 runs. The one row that failed in the other 3 is _should follow a turn back in the middle of its way_, with 65 or 68 events in place of 64, and once on 49 in place of 48. That is #1272, which is open, and this unit doesn't change that row.
- **`verify`** passed on this head in [run 53069684768](https://github.com/ausginer/material-x/actions/runs/53069684768), in Chromium.

| Property of #1277 r4 | The change | Row of `0ea86b6bd` | Earlier row |
| --- | --- | --- | --- |
| 1 | None, load 30 | Passes: 20 of 20 | Not run |
| 1 | None, load 49, with the six loops | Passes: 60 of 60 | Not run |
| 1 | A swipe of 180px | Passes: 5 of 5 | `99a70c674`: fails 5 of 5 |
| 1 | One task of 200ms, 100ms after the last `scroll` | Passes: 5 of 5. The field began before the `scrollend` in 4 | `8af10b725`: fails 5 of 5 |
| 1 | A task of 250ms after each `scroll` | Passes: 5 of 5 | `8af10b725`: fails 5 of 5 |
| 1 | A swipe of 173.5px, which ends on a number | Passes: 5 of 5 | Not run |
| 2 | The browser snaps | Fails 3 of 3: 8 to 15 rows | Not run |
| 3 | One number farther | Fails 3 of 3: 1047 for 1046 | Not run |
| 4 | A finger's fling ends below 2px/ms, and below 1px/ms | Fails 3 of 3 each: a cut | Not run |
| 4 | A `scroll` doesn't start the 200ms again | Fails 3 of 3: a cut | Not run |

**The mutations of properties 2, 3 and 4 were all repeated, in Chromium alone,** because the other two engines don't run this row. None was read from the implementer's record.

### The search for a further way to fail

| What a busy machine can do | Flings that pass |
| --- | --- |
| Touch events come late: one of four by 100 to 1500ms, or each by 60ms | 33 of 33 |
| One task of 300 or 700ms in the page, at the finger's end or during the fling | 40 of 40 |
| Tasks of 30 to 380ms at random, through the whole fling | 12 of 12 |
| One of Chromium's processes pauses for 150ms, 1000ms after the swipe began | 8 of 8 |
| The GPU process pauses for 300ms, 250ms after the swipe began | **1 of 6** |
| The GPU process pauses for 700ms, 100ms after the swipe began | **5 of 6** |
| The browser process pauses for 500ms, 250ms after the swipe began | **2 of 6** |
| The renderer pauses for 500ms, 250ms after the swipe began | **4 of 6** |
| The GPU process for 400ms, or the browser process for 500ms, 1000ms after the swipe began | **0 of 8** |

- **The swipe is safe,** because its command gives each event its own time, so a late event doesn't slow the fling.
- **Each failure is in the known limit:** the field's 200ms ran out while the browser still had the fling. The row then finds fewer than 30 rows or a second `change`. In one fling the field rested on 1040 and the row expected 1041, because the field put back the number that it was already going to. r4 requires nothing of the row there.
- **The row calls none of them a cut,** which is right by property 4: the field had stood still for 200ms.

### One short pause reaches the known limit (recheck-2-1, tier C, on the text of `RD-225`)

- **Finding:** the limit names _"a page that draws a frame less often than every 200ms"_, and says that _"a page that is busy for a moment doesn't do it"_. One pause is enough when it stops a process of Chromium and not only the page's own code.
- **Why it is a problem:** whoever sees the row fail once on a busy runner reads in the limit that a busy moment can't be the cause, and looks for a defect in the field.
- **Evidence:** with one pause of 220 or 300ms of the GPU or the browser process, 600 or 1000ms after the swipe began, the field began its own way early in 23 of 24 flings. In the other, it fired a `change` during the fling. 17 of the 24 rested 3 to 13 rows short. The row passed 23 of the 24, and the table above has the pauses that it fails.
- **What the text has right:** a task in the page doesn't do it, here in 40 of 40 flings. Without a pause, none of 80 flings was cut, at a load of up to 49.
- **Required property:** the limit's text says that one gap of more than 200ms between two frames can be enough, and that its readings of a busy moment are of tasks in the page.

### The earlier findings

- **`recheck-1`, closed.** The row passes whichever of the 200ms and the `scrollend` comes first, and still fails for each mutation of property 4.
- **`reviewer-1` and `reviewer-2` stay closed.** r4 no longer slows the page, so the rate of `reviewer-2` is gone.
- **The unit's report and the pull request's description follow r4,** and the report's table agrees with its output.

### Comments

The agent `comments` read `8af10b725..0ea86b6bd` and has **no findings**. I checked each comment of the row against `useScrolling.ts`, and they are true. The unit changes no JSDoc.

- **It read** the changed test file up to line 529, which has every changed comment, and `useScrolling.ts` and `scroll-field.fixtures.ts`.
- **Its growth report:** _"No JSDoc of an exported declaration or its member changed."_

### For the coordinator

**#1272 can stop this pull request in the merge queue,** whose Firefox runs the same file. It failed in 3 of 5 runs here, at a load of 14 to 27.
