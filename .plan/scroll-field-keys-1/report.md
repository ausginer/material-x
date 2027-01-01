# Quick arrow keys that turn back leave a scroll field on another number in Firefox (#1272 r1)

Read on 2027-01-01 at `main` `2992e0828`, and with the source of #1354 at `d0c4c0592` and at `be4333b19`, its head when this was written. **The cause is known, and the field is at fault, not the row.** #1354 has the same fault. No source is changed: the repair touches what #1354 changes and a sentence of `repo:RD-225` property 6, so an architect decides. A trial of it passes.

**Since then, the [ruling](ruling.md) has decided, and the field is repaired** ([below](#the-repair)), also for [a pause of the page](#a-pause-of-the-page). The sections from _Cause_ on are about the source before the repair.

## The repair

Made on 2027-01-01 at `1da54d4dc`, on `863362209`, which has #1354's `be4333b19`. It follows `repo:RD-225` property 6, and only `useScrolling.ts` changes.

- **What the field does.** At a key, a press or a screen reader's adjustment, `go` tells `travel` whether an older scroll can go on. Until the position first turns round, the scroll then chooses nothing. After the turn, the field follows the position as before.
- **How the field knows that it still scrolls:** by `isMoving`, which is its own way, the user's scroll or a position that hasn't stood still for 200ms. A finger that is down doesn't count, because its scroll is no older one. A scroll without a key or a press before it behaves as before.
- **Two cases that the trial missed.** An event without a move ended the trial's wait. And a move before the key whose event comes after it looked like a scroll beyond the number, so a scroll that the browser drops, as WebKit can, would have cost the key's number. The position is now read at the key.

**The probes in Firefox,** with no load added ([readings](checks/repaired.txt)):

| Series                         | Before   | Repaired   |
| ------------------------------ | -------- | ---------- |
| Arrows                         | 17 of 20 | 40 of 40   |
| PageUp                         | 19 of 20 | 40 of 40   |
| Unannounced scroll             | 10 of 10 | 20 of 20   |
| The four of the glide together | 79 of 80 | 160 of 160 |

**The rows:**

- **The row that moves the position itself can be made.** The test does it in the key's own task, so no pause of the browser comes between two steps. On the source before the repair, it fails in Chromium in the one run that was made, and with the wait taken out it fails in the three engines. One variant has the user's scroll before the key, and one the field's own way.
- **A scroll that the engine doesn't tell of** is made in the same way, and ends on its number with one `change`.
- **PageUp after many ArrowDown, and PageUp in a wheel's glide,** are real keys and a real wheel. They show the fault only in Firefox, and there only at times, so the rows above are the sure ones.
- **Each of 11 mutations fails a row** in Chromium, and the four main ones do in Firefox and WebKit too ([list](checks/mutations.txt)).
- **On a busy machine:** with the page blocked for 260ms in every 600ms, all 11 rows pass in 12 of 12 runs in the three engines. That first showed that the number's size isn't at its end yet at times, so these rows don't read it.
- **The suites:** the field's 379 rows pass in Chromium, and the scrolling file's 127 in Firefox.

**Not read:** a screen reader's adjustment, which uses the same code as a key, and the merge queue's runners. The [feature proof](../reviews/scroll-field-keys-1/feature-proof-claude.md) has read a press on a number and a key that turns a finger's fling back.

## A pause of the page

Made on 2027-01-01 at `f1aa96092`, with #1354 merged at `723f49a8f`. It answers `proof-1` to `proof-3` of the feature proof, by `repo:RD-225` property 11 and the [ruling](ruling.md#a-pause-of-the-page). **The repair holds in every run that the ruling asks for. One case of property 11 is left, and it is a question for the architect** ([below](#a-pause-that-begins-late)).

- **What the field does.** It waits for its 200ms in two parts, 150ms and 50ms, each with a timer in the same variable. So `isMoving` and each place that stops the timer see the second part as the first.
- **`proof-2`:** the sentence that gave a wrong reason is gone from `go`.
- **`proof-3`:** the comment of `olderSign` says that the direction can be the one of the scroll to the key's number.

[Every reading](checks/pause-repaired.txt) is saved. _Before_ is this source with one timer of 200ms:

| Reading | Before | Repaired |
| --- | --- | --- |
| The three new rows, Chromium | Each fails in 10 of 10 runs | Each passes in 8 of 8 |
| The reviewer's arrows with the aimed pause, Firefox | 58 of 65, by the reviewer | 65 of 65 |
| His two flings with it, Chromium | 2 of 47, by the reviewer | 40 of 40 |
| Small steps on #1387's blocked page, Chromium | 11 of 12 | 12 of 12 |
| Notches on it | 0 of 12 | 12 of 12 |
| The finger after a zoom on it | 7 of 12 | 12 of 12 |
| The probes of the keys and the glide, Firefox | Not read again | 250 of 250 |
| The `change` after the last scroll event, without a pause, Chromium | 194 to 217ms | 198 to 216ms |

- **The rows** are one for the steps of a wheel, one for a key that turns a scroll back and one for a number that is held after a zoom. The row of the wheel also fails when a new move doesn't stop the second part.
- **The suite:** the field's 385 rows pass in Chromium, the visual ones left out. No row that existed has changed what it expects.
- **Not read:** the rows and the suite in Firefox and WebKit, which the recheck runs, and the mutations of the first repair on this source.

### A pause that begins late

**When the page's pause begins in the last 50ms of the 200ms, the field still takes it for a rest,** as it did before the repair. The first part is then over, and the second runs out in the pause. Property 11 says that a step less than 200ms after the one before belongs to the same movement, so this case is against it. The ruling's pauses all begin at a step or at a scroll event, and don't show it. One run whose pause began after the 200ms isn't counted below.

[The probe](probes/late-pause.browser.test.ts), in Chromium:

| The pause | One timer | Repaired | [A trial](probes/late-pause.patch.txt) |
| --- | --- | --- | --- |
| Begins 0, 100 or 140ms after the last move | 0 of 36 right | 36 of 36 | 36 of 36 |
| Begins 160, 175 or 190ms after it | 0 of 36 | 0 of 35 | 36 of 36 |
| A real wheel, whose second step comes in such a pause | 3 of 24 | 4 of 22 | 24 of 24 |

- **Who meets it:** a user whose steps are 150 to 200ms apart, on a page that pauses in just that time. The movement then gives two `change` events, or the field begins its way to a number between two steps.
- **The trial** waits for the second part once more when its timer comes more than 10ms late. The `change` without a pause came after 191 to 212ms with it. Only this probe was run with it, and neither the rows nor the suite.
- **The question for the architect:** does the unit take the second wait, or does property 11 name this case as a known limit?

## Cause

1. Each key starts a smooth scroll of the field's own, which replaces the one before it. **Firefox keeps the speed of the replaced scroll,** so after a turn back the position goes on the old way, by up to 9.6 rows in these runs, and then comes back. That the speed is kept is inferred from the positions.
2. The `scroll` listener of `useScrolling.ts` takes a scroll for the user's as soon as it is half a row farther from the destination than it has been (`left - nearest < rowHeight() / 2`). Its comment expects the replaced scroll to go on _"for a few pixels"_.
3. When the position goes half a row the old way between two keys, the field gives up its destination and takes the row in the middle. That is the extra `input`. **The next key counts from that row,** so the value is off by the distance. Without another key, the value follows the scroll out and back, and ends right with too many `input` events.

**The load matters because** each key sets `nearest` again. Late frames make one step longer than half a row.

From a run that ends on 50 for 48 ([whole traces](checks/traces.txt), a right run beside it), in ms and in rows:

```text
  448 ArrowUp (sent 448) at 53.97, value 54
  449     input 53 in keydown
  449     scrollTo 53.00 smooth from 53.97 in keydown
  451   scroll 54.53
  457     input 55 in scroll
  470 ArrowUp (sent 469) at 54.53, value 55
  470     input 54 in keydown
```

At 451 the position is 1.53 rows from 53, and was 0.97 at the key: 0.56 farther. The rule of step 2, applied to the 20 traces of the first series, gives the first extra `input` in each of the 15 wrong runs and none in the 5 right ones.

**One key that turns back shows it too.** After 20 ArrowDown, a PageUp from 60 to 50 came at 52.49 on `main`. The position went on to 57.93 and back, and the field fired 11 more `input` events and one more `change`. The value ended right.

## Readings

Right runs in Firefox, at a load of 19 to 78 on 12 cores from other sessions' work. The probe added one browser and no other load ([all readings](checks/readings.txt), [probe](probes/quick-keys.ts)).

- **Arrows:** 20 ArrowDown and 12 ArrowUp, the row of #1272.
- **Page:** 20 ArrowDown and one PageUp.
- **Unannounced:** 3 ArrowDown, and then a smooth scroll by a script, which stands for a scroll that tells of no finger and no wheel. It has to win, by property 6.

| Source                        | Arrows   | Page     | Unannounced |
| ----------------------------- | -------- | -------- | ----------- |
| `main`                        | 29 of 80 | 48 of 60 | 20 of 20    |
| #1354 at `d0c4c0592`          | 25 of 40 | 26 of 40 | 10 of 10    |
| #1354 at `be4333b19`          | 22 of 40 | 34 of 40 | 20 of 20    |
| Way 1 on `main`               | 40 of 40 | 40 of 40 | 20 of 20    |
| Way 1 on #1354 at `d0c4c0592` | 20 of 20 | 20 of 20 | 10 of 10    |
| Way 1 on #1354 at `be4333b19` | 20 of 20 | 20 of 20 | 10 of 10    |
| Way 2 on `main`               | 20 of 20 | 20 of 20 | 3 of 10     |
| Way 3 on `main`               | 5 of 20  | 5 of 20  | 10 of 10    |

The rates of `main` and #1354 change from run to run, so they don't show that one is better. At a load of 20 to 28 the row of #1272 still failed in 18 of 40 runs on #1354, so a machine needn't be very busy. Chromium had no wrong run on `main` or with way 1, and WebKit none with way 1.

## Ways

1. **Wait until the scroll turns, and judge at the rest.** Recommended. When the field's own scroll replaces another of its own, the field keeps its destination until the scroll first turns round. A scroll that comes to rest beyond the destination without a turn is the user's, and its row is taken then ([trial](probes/until-turn-then-rest.patch.txt), [on #1354](probes/until-turn-then-rest-on-1354.patch.txt)).
   - **Cost:** about 20 lines and one variable. An unannounced scroll that starts during quick keys changes the value only once it rests, with one `input`. Property 6 says _"The value then follows the scrolling"_, so it needs an amendment.
   - **After #1354:** the patch for `main` merges with it without a conflict and is then wrong. `take` gets an index on `main` and a place in #1354, both numbers, so no type error tells. The second patch is for `be4333b19`.
   - **Put a trial in by hand, or at its own commit.** The patches have no context lines, because `git diff --check` refuses them, so `patch` puts them in wrong places of another version and reports no error. The other four are for `2992e0828`.
2. **Wait until the scroll turns, and nothing more** ([trial](probes/until-turn.patch.txt)). About 10 lines. An unannounced scroll is lost, and the field jumps back to its number, which property 6 forbids.
3. **Stop the old scroll before a turn back** ([trial](probes/stop-first.patch.txt)). Worse than `main`. Why wasn't read.
4. **A larger distance than half a row.** Not tried. The position went up to 9.6 rows too far, so a distance that is safe for the keys would leave most of the user's scrolling unseen.

Ending the wait when the position first comes nearer repairs the arrows and not the PageUp: 16 of 20 ([trial](probes/until-nearer.patch.txt)).

**The field's rows with way 1 on `main`:** `scroll-field-scrolling.browser.test.ts` passes in Firefox, 72 rows and 13 skipped. In Chromium, 314 of the field's 315 rows passed. The other, _should submit 1 times from an mx-text-field beside a field in scroll_, failed on `main` too with an old build in the slot, and passes on `main` with a new one. The row of 40 notches 100ms apart failed once in two further runs with way 1. It is the row of #1292.

## Not read

- A quiet machine, and the runners of the merge queue.
- Presses on the numbers. They use the same code.
- A key that turns a fling or the wheel's glide back. Way 1 doesn't cover it, because the scroll that is replaced isn't the field's own.
- Way 1 with the whole suite of #1354, and in WebKit with the field's rows.

## To run the probe

Copy it to `packages/material-x/tests/scroll-field/zz-keys.browser.test.ts`, and run this in `packages/material-x`. It writes `zz-keys-<series>-<engine>.json` there.

```sh
MX_TEST_ENGINES=firefox aube exec just test tests/scroll-field/zz-keys.browser.test.ts
```
