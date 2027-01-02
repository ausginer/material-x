# Feature proof of quick keys that turn back in the scroll field (#1379)

**Verdict at `62a2fba95`: not accepted yet, because of `proof-1`.** The repair holds in Firefox on a busy machine, and nothing else that the field does has changed. But when the page pauses for more than 200ms while the older scroll is beyond the key's number, the field takes the pause for a rest and drops the key's number. In Firefox this is new with the unit. The property's own sign for a rest allows it, so it goes to the architect first. Two small findings are beside it.

**Read at** `62a2fba95a16d87092927dc08edab8d651c8a07a`, against #1354's `4c6250083`, which is _the base_ below. In `packages/`, the unit changes `useScrolling.ts` and `scroll-field-scrolling.browser.test.ts` alone. **Contract:** #1272 r2, [`repo:RD-225`](../../decisions/RD-225.md) property 6 as amended, and the [ruling](../../scroll-field-keys-1/ruling.md). The [report](../../scroll-field-keys-1/report.md) was read as a claim.

**Not covered:** a real phone, a screen reader's adjustment, a pen, the merge of #1354's last repair, and the visual rows, which `verify` ran in Chromium. There is no baselines proposal, and the unit changes no style.

## The coordinator's questions

- **Does the repair hold in Firefox on a busy machine?** Yes, except in `proof-1`. At a load of 41 to 49 on 12 cores, every run of the contract's probes is right. With pauses of 260ms at random times, 80 of 80 series of arrows are right, and 27 of 30 on the base.
- **Do the new rows hold through a pause of more than 200ms?** Yes. All 11 rows passed with such pauses in each row: 16 times in Firefox, and 4 times each in WebKit and Chromium. They hold because the scrolling that they stand in for is in the key's own task. So none of them can show `proof-1`.
- **Has anything else changed?** No, by the code and by the rows. `olderSign` leaves 0 only in a key, a press or an adjustment that comes while the field still moves. At 0, each changed line does what the base's did. So a wheel, a fling, a drag, a loop and a changing list without such an act are as before, and so is a key at rest.
- **Did #1379 cause the failure in `verify`?** No. _should go on with a scroll when the page changes the highest number_ gave 45 for 44 in Firefox. The row sends no key and no press, so the new code does nothing in it. One pause of 260ms in that row's scroll gives 43, 44 or 45 on the head and on the base alike, and it gave 45 once without an added pause. It is `recheck-1` of [#1354's recheck](../scroll-field-moves-1/recheck-claude.md).

## What is proven

| Property | Evidence |
| --- | --- |
| Quick arrows that turn back end on the sum, with one `input` and one `change` each (#1272, 1) | The contract's probe in Firefox: 40 of 40, and 11 of 20 on the base in the same session |
| One PageUp after many ArrowDown | 40 of 40, and 8 of 20 on the base |
| A key that turns a wheel's glide back | 120 of 120 in three series, and 53 of 60 on the base. ArrowDown, which doesn't turn back, is 40 of 40, and 19 of 20 |
| A scroll that the engine doesn't tell of wins | 20 of 20, and the two rows that rest at 50 and at 50.25 |
| A press on a number in a wheel's glide, which the report didn't read | 65 of 65 in Firefox, 30 of 30 in WebKit, 16 of 16 in Chromium |
| A key that turns a finger's fling back, which the report didn't read | 56 of 56 in Chromium without a pause, and 4 of 20 on the base |
| Home, End, PageUp over the end of a loop, and a page that changes `max` in each `input` | 20 of 20 each in Firefox |

[Readings](checks/readings.txt), and the [probe](probes/real-keys.ts) of the last three lines.

**The field's files** without a mutation, the visual one left out: 354 pass in Firefox and 338 in WebKit. In Chromium 378 pass and one fails: _should go as far with a fling as a scroll container without snapping_, 1046 for 1045. It sends no key, and alone it fails in 1 of 15 on the head and on the base alike. `verify` ([run 53186365491](https://github.com/ausginer/material-x/actions/runs/53186365491)) passes in Chromium and WebKit, and fails in Firefox in the one row above. So nothing can be accepted on this head.

## Findings

### proof-1 (A): a pause of the page while the older scroll is beyond the key's number drops that number

**Current behavior.** After a key that turns back, the position goes on the old way. When the page's main thread then stops for more than 200ms, the field's timer runs before the next `scroll` event. `end` finds the position beyond the number without a turn, takes the scroll for the user's, and chooses the number there.

| One pause of 260ms after the first event on the old way | The head | The base |
| --- | --- | --- |
| Firefox, 20 ArrowDown and 12 ArrowUp, due 48 | 7 of 65 wrong: 49 to 53 at the end | 0 of 60 wrong |
| Firefox, 20 ArrowDown and PageUp, due 50 | 0 of 65 wrong | 2 of 20 wrong |
| WebKit, the same two | 0 of 19 wrong | not read |
| Chromium, a fling that ArrowUp or PageUp turns back | 45 of 47 wrong, by up to 12 numbers | 12 of 13 wrong |

- **In Firefox it is new in this case.** On the base, `end` puts the key's number in the middle after such a pause.
- **In Chromium it is as before.** There the browser often ends its scroll in the pause, beyond the number. In one run it went on after the pause, and the field gave 12 further events.
- **It needs the pause at that moment.** With pauses at random times it didn't come in Firefox, in 160 series.

**Why it is a problem.** #1272 asks that each key ends on its number _"however busy the machine is"_. The value is wrong for good, with a `change` for it. The row of #1272 sends these same keys, so it can still fail at random in the merge queue's Firefox, more rarely than before.

**Required property.** #1272, property 1: the series ends on the number that its presses add up to, also when the browser draws its frames late. A row shows it with a pause between the older scroll's event and its turn.

**On the plan, for the architect.** Property 6 lets a scroll win that _"has come to rest beyond the chosen number"_, and property 11 makes 200ms without an event a rest. After a pause, that sign is the same for the user's scroll and for an older one. The comment in `end`, _"The older scroll turns round before it ends"_, isn't true in Chromium's runs. So either the property says how the two are told apart, or the pause is a known limit and #1272's words change.

### proof-2 (C): the comment in `go` gives a reason that the code doesn't have

**Current behavior.** `useScrolling.ts:487` says _"`place` below ends the movement"_, as the reason to read `isMoving` before it. `place` clears the timer and leaves `rest` set, so `isMoving` is still true after it. With the line moved below `place`, all 11 rows pass in the three engines (R1).

**Why it is a problem.** The next person keeps an order that does nothing, or believes that no older scroll is left after `place`.

**Required property.** The comment says what is so, or isn't there. The `comments` agent found it, and I confirmed it in the code and by R1.

### proof-3 (C): the comment of `olderSign` leaves out that it can be the new scroll's direction

**Current behavior.** `useScrolling.ts:146` calls it _"the direction of an older scroll"_, and 0 when _"no scroll went on"_. The first move after the key sets it, whichever scroll made it. When the older one doesn't go on, as with quick keys one way, it is the direction of the field's own new scroll, and it stays so to the end.

**Why it is a problem.** For that whole way, a scroll that the engine doesn't tell of and that goes past the number the same way is followed only at its rest. Property 6 allows that, and the comment hides it from who changes `nearest` or `end`.

**Required property.** The comment is true of each value that the variable can have. The `comments` agent found it, and I confirmed it in the code.

## Mutations

[Output](checks/mutations.txt).

- **Repeated in the three engines:** M1 to M9, each of which fails a row in each engine.
- **Read from the implementer's Chromium record only:** M10 and M11.
- **Mine:** R1, which no row catches and which changes nothing, as `proof-2` says.

## Comments

The `comments` agent read `useScrolling.ts` and `rows.ts` whole, and lines 1 to 330 and 2251 to 2500 of `scroll-field-scrolling.browser.test.ts`, from `863362209` to the head, which is the unit's source without the merges. Its growth report: _"No JSDoc of an exported declaration or its member changed."_ The JSDoc of `travel` keeps its one sentence and gets a `@param`, so no condition is lost. Two more remarks on that `@param` aren't findings: that it names Firefox, and that the wheel's own last step isn't told apart in it.

## Limits

- **The pause is made by the page,** in a listener after the field's own. How often a runner pauses at that moment wasn't read.
- **Two of my scripts once ran at the same time** and changed the source under each other. I threw those readings away and ran each again alone.
- **The merge of #1354's last repair** isn't on this head, and gets its recheck.
