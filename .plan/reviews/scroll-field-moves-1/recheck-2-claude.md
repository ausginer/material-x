# Recheck of the repaired rows of the scroll field's changed list (#1354)

**Verdict at `5af64a08e`: the unit is accepted.** `recheck-1` to `recheck-4` of the [recheck](recheck-claude.md) are answered. The repaired rows passed in every run on a busy machine, in the three engines, and each fails with a mutation. One small finding is new, `recheck-5`: in WebKit, the rows of the wheel no longer notice that the page's change stops the wheel. Other rows do.

**Read at** `5af64a08e14aabdcc08058a125e78ad790ce2288`, what changed since `4c6250083`. **Contract:** #1271 r2, [`repo:RD-225`](../../decisions/RD-225.md), properties 6 and 11, and the findings of the recheck. The [report](../../scroll-field-moves-1/report.md) was read as a claim.

**The field is what was accepted.** In the sources, the diff from `4c6250083` has one comment of `useScrolling.ts` and nothing else. The rest is rows, the fixture and records.

**Not covered:** a real phone, a finger in Firefox and WebKit, and the visual rows, which `verify` ran. There is no baselines proposal, and the unit changes no style.

## The findings of the recheck

| Finding | Reading |
| --- | --- |
| `recheck-1`, rows that fail at random | Repaired. See the next section |
| `recheck-2`, a fast scroll past the new first number | Its row fails with R7 in the three engines |
| `recheck-3`, a press outside the field on its end | Its two rows fail with R9 in the three engines |
| `recheck-4`, the comment of `reachedPlace` | It now says that the place always has a row |

## Whether the rows hold on a busy machine

They do. Other sessions kept the machine at a load of 31 to 81 on its 12 processors. [Output](checks/recheck-2-rows.txt).

| The unit's rows, not mutated | Firefox | WebKit | Chromium |
| --- | --- | --- | --- |
| On two processors | 5 of 5 runs | 2 of 2 | 2 of 2 |
| With a page that is blocked for 260ms in every 600ms | 3 of 3 | 3 of 3 | 1 of 1 |
| In the runs of the whole files and before the mutations | 2 of 2 | 2 of 2 | 3 of 3 |

- **The failure on CI in run 53186365491 is `recheck-1`.** It is _should go on with a scroll when the page changes the highest number_, 45 for 44 in Firefox. That run's head is `62a2fba95` of `material-x/scroll-field-keys-1`, which doesn't have the repair.
- **The old row of the wheel failed again here,** not mutated, in 1 of 3 in WebKit at a load near 59: 47 for 48. Two series aren't always the same, as the recheck said.

**`verify` passes on the head,** in Chromium alone. The affected files, whole, gave 372 of 372 in Chromium. Firefox had 344 passed and 3 failed, and WebKit 329 passed and 2 failed, all in rows that the unit doesn't change:

| Row, on `main` since #1205 | Engine, load | Read |
| --- | --- | --- |
| _should follow a smooth scroll that comes during the field's own way_ | Firefox, 43 to 57 | 13 for 0, with 2 `change` events |
| _should go on at once after a last step of 10 pixels …_ | Firefox, the same run | The field went to 41 before the last step |
| _should follow a turn back in the middle of its way_ | Firefox, the same run | 51 for 48, 65 events for 64 |
| _should round 40 quick notches once_ | WebKit, near 57 | 134 for 133 |
| _should leave the scrolling alone when a page writes the value back_ | WebKit, the same run | 2 for more than 2 |
| _should follow it back from a number that the page keeps_ | Chromium, near 31, in 1 of 3 | 35 for 34 |

The third and the fourth are in the implementer's report. I didn't read the cause of any. The merge queue runs them in the three engines.

## Whether the rows still test what they say

**`holdMovement` doesn't hide the field's fault.** It keeps the movement from ending between two steps. The field's own code still decides whether a changed list moves it, and K5, which makes the field forget that it hasn't stood still, fails 21 rows in Firefox and in WebKit and 24 in Chromium. The end of the movement is still tested, because `rest` lets the field's own timer run out.

**What it does hide is covered elsewhere.** With it, the field doesn't get the browser's `scrollend` before `rest`, so the rows of the wheel and of the fling end by the timer. The rows with a finger, and the one with the next notch, still have the browser's `scrollend` in a changed list.

### recheck-5 (C): in WebKit, the rows of the wheel pass when the page's change stops the wheel

**Current behavior.** The field is right: 3 notches from 40 end on 47 in each of 27 series with a changed list, in the three engines. But _should go as far with a wheel as the browser when the page changes the …_ compares the field's number with the place where the field last began its own way. When the field itself stops the browser, that place is short too, and the row passes.

| Mutation: a changed list … | Where WebKit ends, for 47 | The 3 rows now | The 3 rows at `4c6250083` | Other rows of the unit |
| --- | --- | --- | --- | --- |
| W1, sends the field to its number at once | 43 to 45 in 9 of 9 | Pass, twice | 3 fail | 14 fail |
| W2, stops the scrolling where it is | 43 to 45 in 9 of 9 | Pass, twice | 3 fail | 13 fail |
| W6, does W1 from the third number on | 44 or 45 in 9 of 9 | 1 of 6 fails | 3 fail | None |

W4, which moves the place that the wheel asked for one row back at each change, fails no row either, and WebKit ended on 44 in 1 of 9 with it. Firefox and Chromium go on to 46 or 47 with all four, so there is little to notice there. The limit of 41 in the row doesn't help, because the field is past 41 when it stops.

**Why it is a problem.** A wheel that the page's change stops is what #1271 is about, and the row's name says that it tests this. A fault that begins only later in the movement, as W6 does, can come back in WebKit with all rows passing.

**Why it doesn't hold the unit.** The rows _should not move the scroll position when the page changes …_ fail as soon as the field scrolls at a changed list, and that is how W1 and W2 would come back.

**Required property.** In WebKit, a row fails when the field ends the wheel's scrolling before the place that the browser would have reached.

**Evidence.** [`recheck-2-mutations.txt`](checks/recheck-2-mutations.txt).

## Mutations

[Output](checks/recheck-2-mutations.txt). K and F are the implementer's. R are the recheck's, and W are mine.

- **Repeated in the three engines:** K1 to K3, K5 to K23, R7 to R9, R11 and R12. Each fails a row in each engine.
- **In Chromium alone,** because only it takes a dispatched touch: F1 to F4 and K4. Each fails its row.
- **Read from the record:** none.
- **No row catches R6, R10 and R13,** in any engine:
  - R6 is as the recheck found it: it moves the number by 2px at most.
  - R10 takes away the limit at the last place. The recheck's one failure with it was the machine's. By the code, that limit matters only in a list of more than 20000 numbers, or one that repeats, after a movement of about 10000 numbers without a rest.
  - R13, whose effect the recheck didn't read, lets a scroll stay up to half a row past the new first number until the rest: 13px after a step that ends there. At rest the number and the events are the same.
- **K9 fails both of its rows here,** in each engine. In the implementer's record, _should go on with its own way from before the number that the list now begins at_ passed with it in Chromium. That row waits for two frames, and a late scroll event can come after them. The row for `recheck-2` fails with K9 each time.
- **K21 and the row that ends a wheel on 38:** it fails in Firefox and Chromium and passes in WebKit, where 11 other rows fail. A wheel that gives an `input` for 39 and another for 38 owes its `change` again after the page's change. That this is the cause is inferred.

## Comments and JSDoc

The `comments` agent read `useScrolling.ts` and `scroll-field.fixtures.ts` whole, and lines 1 to 88 and 1049 to 2420 of `scroll-field-scrolling.browser.test.ts`, with the whole diff. The growth report, from `4c6250083`:

```text
No JSDoc of an exported declaration or its member changed.
```

No condition is lost. The agent had one finding, which I don't report as mine: the second sentence of `reachedPlace`, _"So it can be after the scroll position, when the list lost rows at its start during a movement"_, names nothing that the reader does. It is true, and `recheck-4` asked for what it says. Somebody who uses the place learns from it that the scroll position can be before that place, which the scroll listener has to test by itself.
