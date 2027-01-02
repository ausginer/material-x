# Recheck of the scroll field and what a page does during a movement (#1354)

**Verdict at `be4333b19`: the field is accepted, and its new rows aren't yet.** Each finding of the [feature proof](feature-proof-claude.md) is answered as the [ruling](../../scroll-field-moves-1/ruling.md) says, in the three engines, and I found no fault of the field. But `recheck-1` is open: rows of this unit fail at random on a busy machine while the field is right, and the merge queue runs them. Three small findings are beside it.

**Read at** `be4333b19338bf660c44abd81445683276ca7c40`, what changed since `6119a9f37`. _`main`_ below is `8259bc0b1`. **Contract:** #1271 r2, #1291 r2 and [`repo:RD-225`](../../decisions/RD-225.md), properties 6 and 11, with the ruling. The [report](../../scroll-field-moves-1/report.md) was read as a claim.

**Not covered:** a real phone, a finger in Firefox and WebKit, and the visual rows, which `verify` ran. There is no baselines proposal, and the unit changes no style.

## What is proven

| Property | Evidence |
| --- | --- |
| A movement goes on when `max`, `min`, `step` or `loop` changes | The unit's rows, and K1 fails 25 of them in Firefox and in WebKit, and 32 in Chromium. Parts `each`, `far`, `loop`, `pair`, `fling`, `start` and `drag` end as without the page, but for the readings below |
| `proof-1`: a notch right after a change at rest | 43 and 37 in 120 of 120 in Firefox and in WebKit. In Chromium the head is as `main`: 6 and 5 of 300 end short. K22 fails its four rows in each engine |
| `proof-2`: a fling in Chromium | 50 in 32 of 32, and 30 in 40 of 40 towards a start that changes |
| `proof-3`: a value far away | None in any series of `far` and `loop`, nor in 17 series of slow notches with `min` -1000 and 0 in turn |
| `proof-4`, `proof-5` | The function is gone, and so is the code of R1, R2 and R5. K6, which is R4, fails its row in Chromium |
| The list begins later during a movement | 8 quick notches end on the new first number in the three engines, and a fling does in Chromium. No frame was more than 2px away after that, and there is one `change`. A finger that goes 3 rows past it and comes back is followed at once, as at the start of a list |
| The ends of the list | Part `edges` gives what #1271 r2 asks for, in the three engines |
| #1291 | F1 and F4 fail their rows. The probe wasn't run again |

**Nothing that the proof accepted is lost.** The unit's affected files pass: 413 in Chromium, 388 in Firefox and 372 in WebKit ([output](checks/recheck-rows.txt)). This is the first whole run in the last two after the implementer changed five rows. `verify` passes on the head, in Chromium alone. The branch merges into `main` at `3afb54109` without a conflict.

## Findings

### recheck-1 (B): rows of this unit fail at random on a busy machine, and the field is right

**Current behavior.** The rows take it that less than 200ms pass between two steps of the test. When the browser pauses for longer, the field has rested, as property 11 says. It goes to its number and gives its `change`, and the row fails.

| Row | What was read |
| --- | --- |
| _should go on with a scroll when the page changes …_, 3 rows | 43 for 44, in 1 of 10 in Firefox with 12 busy processes on two processors. Mx Architect had one such failure |
| _should go on by the new steps when the page changes the step_ | A `change 41` too many, in 1 of 5 in WebKit with 4 busy processes |
| _should not move the scroll position when the page changes …_, 12 rows | No failure in my repeats. Mx Architect had it for `step` in 3 of 12 runs, at a load near 80 |
| _should go as far with a wheel as without the page …_, 3 rows | 45 for 47, in 1 of 5 in WebKit. One more in Chromium, beside a mutation that no wheel reaches |
| _should stay on its number near the end …_ | Once in Firefox, without a mutation, at a load between 30 and 80. The message wasn't kept |

**Why it is the rows, and not the field:**

- **The same scroll with one pause of 260ms,** on a machine at rest, can end on 45 for 44 or have a second `change`, by the step that the pause follows. It does so with the page's change, without it, and in Firefox on `main` too. Without the pause it is 44 with one `change`, in each run of the three engines. I didn't see 43 that way.
- **Another `step` after a pause of 220ms,** or with the pause after it, gives one scroll of the field in 24 of 24 runs, and none without the pause. The field has rested by then, and gives the rows their places anew.
- **The rows of the wheel compare two series,** and two series aren't always the same. In Chromium, 3 quick notches whose page does nothing ended on 45 or 43 for 47 in 14 of 240 on `main`, because the browser scrolled by one notch less.

**Why it is a problem.** The merge queue runs these rows in the three engines, and a failure there that no fault causes holds the queue. On a quiet machine all pass: 10 of 10 in Chromium, and 6 of 6 in Firefox and in WebKit. `main` has just repaired two rows of this kind, in #1350.

**Required property.** Each of these rows gives the same result when the browser pauses for longer than 200ms between two of its steps, or when it scrolls by less than the wheel asked. Each still fails with its mutation.

**Evidence.** [`recheck-rows.txt`](checks/recheck-rows.txt), and parts `stall`, `after-stall` and `quick` of the [probe](probes/recheck.ts).

One more row failed once, in 1 of 5 in Firefox with 4 busy processes: _should end a scroll on the number that the new list gives_ had its number 1px beside the middle. The row is older than the repair. Firefox gives parts of a pixel there, and the field leaves less than one. That this is the cause is inferred.

### recheck-2 (C): no row in Chromium or WebKit shows that a fast scroll past the new first number keeps its `change`

**Current behavior.** The field is right. But when the place that the scrolling has reached is no longer limited to the first number (R7), all 369 rows of the field pass in Chromium, and so do the unit's rows in WebKit. In Firefox one row fails.

**Why it is a problem.** With R7, 8 quick notches past a new first number lose their `change` in 6 of 15 runs in Chromium and in 9 of 10 in Firefox. That is the fault that #1271 is about.

**Required property.** #1271, property 3: each number that the field rests on has its `change`. A row shows it for a scroll that goes more than half a row past the first number in one step.

### recheck-3 (C): no row shows that a press outside the field does nothing at the end of the list

**Current behavior.** The field is right, in the three engines. The unit moved the limit for this press from `placeAt` into `move`. Without it (R9), all 369 rows pass in Chromium.

**Why it is a problem.** With R9, a press above a field on its first number gives an `input` and a `change` for a number that hasn't changed, in 3 of 3 runs at each end.

**Required property.** A press outside a field that is on its first or last number gives no event.

### recheck-4 (C): the comment of `reachedPlace` leaves out its limit

**Current behavior.** `useScrolling.ts:196` says _"The place that is nearest to the middle of the scroll container."_ When the list has lost numbers at its start and the scroll position is before them, the function gives a later place, the first one with a row.

**Why it is a problem.** The scroll listener depends on it, and tests by itself whether the position is before that place. `recheck-2` is what happens to somebody who takes the sentence as it stands. The `comments` agent found it, and I confirmed it in the code.

**Required property.** The comment says that the place always has a row.

## The coordinator's questions

- **The notch that ends one short in Chromium isn't this unit's.** With no act of the page, it was 2 of 240 on `main` and 0 of 240 on the head, read side by side. In each trace the browser scrolls for the first time about 500ms after the wheel's event. The field has stood still for 200ms by then, so it takes the notch for a scroll and goes to the nearest number.
- **Three quick notches** can end short too, by two numbers or more. On the head that was 3 of 120 without an act, 6 of 120 with `min` and 3 of 120 with `loop`, and on `main` 14 of 240 without one. The browser scrolls by 240px or 120px for 360px.
- **One notch at rest went from the position before the change,** and ended on 41 for 43, in 1 of 300. `RD-225` has that limit.
- **In WebKit at a load of up to 97,** 5 notches with `loop` set and removed in each `input` had more than one `change` in 13 of 80 series, and 4 ended on 52. Without the page that was 3 and 0. In 40 series at a load of 80 that fell to 45, 4 had more than one `change`, and so had 4 with `max` 19999 and 1000 in turn, and none without the page. A plain scroll container whose height changes as much goes as far as without that. At a lower load it didn't come again: 80 series, most of them at a load near 30, and 50 with 6 busy processes on two processors gave 53 to 55 with one `change` each, as without the page. I don't report it as a finding.

## Mutations

[Output](checks/recheck-mutations.txt). K are the implementer's, and R are mine.

- **In the three engines:** K1, K2, K3, K5, K7 to K11, K13, K16, K22 and K23, each of which fails a row in each engine, and R6 to R8 and R12. K9 passed once in Firefox at a load of about 100, and fails its row there on a quiet machine.
- **In Chromium alone:** F1, F4, K4, K6, K12, K14, K15, K17 to K21, which each fail a row, and R9 to R11 and R13.
- **Read from the record only:** F2 and F3, whose code the repair doesn't change.
- **Mine that no row catches:** R7 and R9, above. R6 lets the field go on with its own way after a listener wrote another number. It moves the number by 2px at most in Chromium and by none elsewhere. R13 lets a scroll go up to half a row past the first number before the field stops it. I didn't read its effect.

Two of the record's lists have a row that failed for the machine: a wheel and a fling with another `max` for K18, and a fling with another `max` for K12. Here K12 and K18 fail the one row that is about them.

## Comments and JSDoc

The `comments` agent read `useScrolling.ts` whole, lines 1 to 330 and 1379 to 2143 of `scroll-field-scrolling.browser.test.ts`, and `rows.ts`. Its one finding is `recheck-4`. The growth report, from `6119a9f37`:

```text
No JSDoc of an exported declaration or its member changed.
```

No condition is lost. What the comment of `relay` said is about code that is gone, and the reason to leave the scroll position alone is now in `show`. `RD-225`'s status sentence names #1354.
