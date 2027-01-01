# Quick keys that turn back in the scroll field: the ruling

The architect's ruling of 2027-01-01 on the [report](report.md) of #1272, on `material-x/scroll-field-keys-1` at `2f6d59cb1` with #1354's `be4333b19` merged. The property is `repo:RD-225`'s, [property 6](../decisions/RD-225.md), and the witnesses are #1272's. This file has the answers, the readings and the work list.

## The answers

- **The report's way 1 is accepted, and made wider.** After a key, a press or a screen reader's adjustment, the field keeps its destination until the scroll first turns round, and a scroll that rests beyond the destination without a turn is the user's.
- **Wider, because the cause isn't the field's own way alone.** The report left a key that turns back a wheel's glide under _Not read_. On #1354 that has the same fault ([below](#readings)). The trial of way 1 waits only when the replaced scroll is the field's own. The ruling waits after every scroll that still goes on.
- **No wider than keys, presses and adjustments.** The field's own last step after a finger or a wheel stays as it is. There, the scroll position is the only sign of a finger that Firefox doesn't tell of, and the owner saw that case on his phone.
- **The owner isn't asked.** What a user notices changes for the better in the usual cases, and the price has no known user, as the next section says.

## Who meets the price

The price is for a scroll that the engine tells of by no finger and no wheel, that begins after a quick key and before the position has turned round. The number in the middle goes with that scroll as today. The value, its events and what a screen reader says come once it has rested, which is the length of the scroll and up to 200ms. The value then is the same as today.

| Who | Whether they meet it |
| --- | --- |
| A finger, a wheel, a trackpad | No. The engine tells of them, and they win at once |
| A screen reader | No. The rows are hidden from it with `aria-hidden`, and it adjusts the range, which is a key's way |
| A scrollbar | No. The field draws none (`scrollbar-width: none`) |
| The middle button, or a key on the rows | No. A press on the rows is prevented, and they take no focus with Tab |
| A page that scrolls the list | Only one that reaches into the field's shadow root, which isn't supported |
| A wheel with Shift, where the engine scrolls the list by it | Yes, in the moment after a key. The field follows such a scroll by its position alone |
| A pen that an engine scrolls with and tells of by no finger | Not read. Only in the moment after a key |

The table is from the code at `be4333b19`, and no assistive technology was run.

## Readings

[The probe](probes/glide-keys.ts) sends real notches of a wheel 30ms apart and then one key, 20 times for each series. A run is right when nothing follows the key's own `input`. [Every wrong run](checks/glide-readings.txt) is saved. _Wide_ is #1354 with [this trial](probes/any-scroll-on-1354.patch.txt), which is diagnostic and no code to copy. The load was 30 to 54 on 12 cores.

| Series | #1354, Firefox | Wide, Firefox | Wide, Chromium | Wide, WebKit |
| --- | --- | --- | --- | --- |
| 3 notches, ArrowUp | 20 of 20 | 20 of 20 | 20 of 20 | 20 of 20 |
| 3 notches, PageUp | 18 of 20 | 20 of 20 | 20 of 20 | 20 of 20 |
| 8 notches, ArrowUp | 18 of 20 | 20 of 20 | 20 of 20 | 20 of 20 |
| 3 notches, ArrowDown | 20 of 20 | 20 of 20 | 20 of 20 | 20 of 20 |
| The report's arrows | 22 of 40 | 20 of 20 | not read | not read |
| The report's PageUp | 34 of 40 | 20 of 20 | not read | not read |
| The report's unannounced scroll | 20 of 20 | 10 of 10 | not read | not read |

A wrong run goes the old way and comes back, as `i35 c35 i47 i46 … i35 c35`: 10 further `input` events and a second `change`. The value ended right in each. By the code, another key in that time would count from a wrong number, as in #1272.

**The field's scrolling rows with the wide trial** had one failure in Firefox of 117 and one in Chromium of 141:

- Firefox: _should go on with a scroll when the page changes …_, 45 for 44;
- Chromium: _should go as far with a fling as a scroll container without snapping_, 1046 for 1045.

Neither row sends a key or a press, and the trial's variable changes nothing without one. So by the code the trial can't cause them. **That wasn't confirmed by a run:** the repeats on `be4333b19` were stopped, because a mistake of mine started the whole suite 12 times at once. Under that load, _should not move the scroll position when the page changes the step_ failed in 3 of those runs, without the trial.

**Not read:** a fling of a finger that a key or a press turns back, a press in place of a key, a quiet machine, and the merge queue's runners.

## The implementer's list

The work is on `material-x/scroll-field-keys-1`, which has #1354 merged. Its pull request's base is #1354's branch until that one merges.

1. **The rule,** by `RD-225` property 6. Design it from the property, and not from the trial. Three things to decide or to keep:
   - How the field knows that it still scrolls when the key comes. The field's own way, the user's glide and a position that hasn't stood still for 200ms all count in the trial.
   - A `scroll` event without a change of the position says nothing of a turn.
   - A scroll that stops short of the destination was dropped by the engine, as today. Only one that rests beyond it is the user's.
2. **The comments** of `useScrolling.ts` that the repair makes wrong, such as _"goes on for a few pixels first"_.
3. **The rows** that #1272 r2 names. The one that moves the position itself needs no load and no Firefox. It wasn't tried. When it can't be made to fail on the source before the repair, say so in the report, and the probes are then the proof.
4. **The probes** [`quick-keys.ts`](probes/quick-keys.ts) and [`glide-keys.ts`](probes/glide-keys.ts) in Firefox, before and after the repair, as #1272 r2 says. Run one at a time, and add no load to the machine.
5. **The texts:** the report and the status of `RD-225`'s amendment.

To run one file, give `just test` the file alone. `just` splits an argument with spaces, so a `-t` with a title of several words runs many other files.

**Stop and return to the architect if** a scroll without a key or a press before it behaves otherwise than before, or a key ends elsewhere than its number.

**The review** reads the change since #1354's head, the rows with their mutations, and both probes in Firefox.

## A pause of the page

The architect's ruling of 2027-01-01 on `proof-1` of the [feature proof](../reviews/scroll-field-keys-1/feature-proof-claude.md) at `62a2fba95`, together with #1387. It is added to the ruling above, which stays as it was. The property is `repo:RD-225`'s, [property 11](../decisions/RD-225.md) as amended for the second time on 2027-01-01, and the witnesses are #1272's at revision 3 and #1387's at revision 1.

### The answer to `proof-1`

**Accepted, tier A, and #1379 is repaired before it merges.**

- **The reviewer's question** was whether the property says how the user's scroll and an older one are told apart after a pause, or whether the pause is a known limit. Neither is needed. The older scroll goes on after the pause and turns round, and the field only has to wait for that. Property 6 and #1272's words stay.
- **One thing in the finding isn't so.** It says that Chromium often ends its scroll in the pause, beyond the number. With the repair's trial, a fling that a key turns back was right in 24 of 24 runs there, 20 of them with the pause, and in 8 of 24 without it. So the scroll was still to go on, and the field had gone ahead of it. The comment in `end`, _"The older scroll turns round before it ends"_, is right.
- **The cause is that of #1387.** When the page's main thread is blocked as the field's 200ms run out, the timer runs before the events that wait.

**Why it is repaired here,** and not by the unit of #1387:

- #1272 asks that each key ends on its number however busy the machine is. So the case belongs to this unit, and in Firefox the unit makes it.
- The repair is in one place, and was tried on this head. #1379 needs a recheck anyway, for the merge of #1354's last repair.
- The change touches the end of each movement. It is proven once here, and the unit of #1387 then changes rows alone.

**Rejected: to merge #1379 first, and to leave #1272 open for the unit of #1387.** It would be better than `main` in every reading without an aimed pause, and the row of #1272 would fail less often in the merge queue sooner. But `main` would get a wrong number that it doesn't have today, for a repair of a few lines.

### The approach

**The field waits for its 200ms in two parts, a long one and then a short one, such as 150ms and 50ms.** When a pause covers the end of the first part, the second still gives the page time for what waits. When nothing pauses, the `change` comes after 200ms as before.

[The probe](probes/pause-ways.browser.test.ts) pauses the page once, from a step of a real wheel until 190 to 400ms after it, with a [trial](probes/pause-ways.patch.txt) of each way ([every run](checks/pause-ways.txt)):

| Way, in Chromium | Small steps, right | `change` without a pause |
| --- | --- | --- |
| As it is | 7 of 18 | 200ms |
| 200ms once more when the timer is more than 20ms late | 26 of 32 | 200ms |
| One frame after the 200ms | 16 of 18 | Up to 25ms later |
| Two frames after them | 32 of 32 | About 30ms later |
| 20ms after them | 32 of 32 | About 20ms later |
| **180ms and 20ms** | 40 of 40 | 200ms |
| **150ms and 50ms** | 40 of 40 | 200ms |

- **The short part is longer than two frames.** 50ms is three frames of a usual screen. 20ms was right in each run too, but leaves little on a busy machine. 100ms and 100ms was no better on a page that is blocked nearly all the time.
- **The notches** were right in 12 of 12 with 150ms and 50ms, and in 6 of 12 without. In Firefox and WebKit, the small steps and the notches were right in 32 of 32, and in 28 of 32 without.
- **The keys,** with the reviewer's probe and its aimed pause ([runs](checks/pause-keys.txt)): 100 of 100 in Firefox, where his 65 runs had 7 wrong ones and mine had 1 of 30.
- **The field's files** pass in Chromium with it, 454 of 454, the visual one left out.
- **On #1387's page,** which is blocked for 260ms in every 600ms, the small steps, the notches and the finger after a zoom were right in 12 of 12 each.

**Not read:** the field's files in Firefox and WebKit with the trial, a pause that isn't the page's own, and the rows of #1354's last repair, which stop the field's clock. Their `rest()` goes on by 200ms, so by the code both parts run in it.

### The implementer's list

Merge `origin/material-x/scroll-field-moves-1`, or `main` when #1354 is there, before the work.

1. **The repair,** by property 11. Design it from the property. Two things to keep:
   - The field's movement goes on through both parts. `isMoving`, and each place that stops the timer today, has to see the second part as it sees the first.
   - A comment says why there are two parts, because one timer of 200ms looks the same.
2. **Three rows,** one each for a step of a wheel, a key that turns a scroll back, and a number that is held after a zoom. [This probe](probes/pause-rows.browser.test.ts) shows that each can fail in every run on the source before the repair: 10 of 10 in each engine, and 10 of 10 right with the trial ([runs](checks/pause-rows.txt)).
   - **The test stands in for what waits.** It lets the browser's own `scroll` event of the last move pass, blocks the page for 260ms, and gives the next move 20ms after that. Without the first of the three, that event starts the 200ms again, and the row passes with the fault.
   - **The row of the zoom doesn't run in WebKit,** which doesn't tell a page of a zoom (`RD-225`, known limits).
3. **The reviewer's probe** [`real-keys.ts`](../reviews/scroll-field-keys-1/probes/real-keys.ts) with its aimed pause: the arrows in Firefox, 65 runs, and the two flings in Chromium, 20 runs each. Each run is right.
4. **#1387's witnesses of property 11:** its runs of the small steps, the notches and the finger on a page that is blocked for 260ms in every 600ms, 12 each. The probe is `.plan/scroll-field-pause-1/probes/pauses.browser.test.ts` on `material-x/scroll-field-pause-1`. The pull request says `Refs #1387`, whose four older rows have a unit of their own.
5. **`proof-2` and `proof-3`** as the finding says. The repair removes neither comment.
6. **The texts:** the report, and the status of `RD-225`'s second amendment of 2027-01-01.

**Stop and return to the architect if** the `change` comes later than today on a page that isn't blocked, or a row that exists has to change for the repair.

**The recheck** reads the change since `62a2fba95`, the field's files in the three engines, the three rows with a mutation that makes one part of the two, and the reviewer's probe.

## A pause that begins late

The architect's ruling of 2027-01-01 on the question of the [report](report.md#a-pause-that-begins-late) at `829b13b3e`. It is added to the two rulings above, which stay as they were.

**The unit doesn't cover the case. It is a known limit of `repo:RD-225`,** whose [property 11](../decisions/RD-225.md) is amended for the third time on 2027-01-01. **The source and the rows stay as they are,** and the recheck can start.

### The reasons

- **The property was too wide, and not the code too short.** I wrote property 11 for a pause that covers the end of the 200ms, and each pause that I aimed began at a step or a scroll event.
- **What is given up ends like something that the field does anyway.** Two steps 150 to 200ms apart are at the edge of one movement. When the second comes some milliseconds later, they are two movements without any pause, each with its `change`. `RD-225` accepted that on 2026-12-25. A pause in the last 50ms gives the same result.
- **Two things have to meet for it:** steps that are 150 to 200ms apart, and a pause that begins in just those 50ms and outlasts them. Work that a page does in its own `input` listener begins at the step, and is covered. How often users meet it wasn't read.
- **It is no worse than `main`.** With a single timer, the same pauses were wrong in 36 of 36 runs, and the real wheel in 21 of 24.
- **The faults of #1272 and #1387 don't come back by it.** An older scroll that goes on after a key gives an event in each frame, and each one starts the 200ms again. So a pause during it begins early in the wait. That is by the code, and the runs with the aimed pause agree: 65 of 65 series of arrows were right, and 40 of 40 flings, of which 35 had the pause. In the traced runs of #1387, the steps were mostly 50 to 115ms apart.

### Why not the trial

[The trial](probes/late-pause.patch.txt) was right in each of its 96 runs, 60 of them with such a pause. It has three costs:

- **It can wait without an end.** It waits again each time that its timer is late. By the code, a page that is free for 30ms in every 290ms then gets no `change` and no way to the number until it calms down. A bound repairs that, with one more state.
- **The rows would depend on the machine again.** `holdMovement` stops `setTimeout` and not `performance.now()`. The [plan of #1387](https://github.com/ausginer/material-x/blob/material-x/scroll-field-pause-1/.plan/scroll-field-pause-1/scroll-field-pause-plan.md) moves that clock in parts, with a move of the finger between them. When more than 60ms of real time pass between two parts, the field would take its timer for late.
- **It is one more rule in the end of each movement,** which every other case of this field goes through, for a second `change` with a right number.

A reading of the trial with the rows and the suite would be owed too, and none was made.

### The implementer's list

1. **The description of #1379:** _One case is left_ no longer names a question. It says that the case is a known limit of `RD-225`.

Nothing else changes, so no row is owed. The comment of `REST_END_MS` is right as it is. The report keeps its question, which this section answers.

**The recheck** reads what the ruling above says, with property 11 as amended for the third time. A pause that begins 150 to 200ms after the last move is no finding.
