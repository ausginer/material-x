# Feature proof: springs that start together read the style once

- **Reviewed:** `03d07e52d5116a8e6646a46891fdee330c4d7b48`, on `core/springs-together-1` (#1034). The unit's own diff is `00d5fd7ac..7051f05ba`, and `03d07e52d` adds only records to it. The local runs were made at `7051f05ba`, whose source and tests are the same.
- **Contract:** #1030 r0 and `repo:RD-233`, with its note of 2026-12-23 on what a covered call reads. `repo:RD-106` point 5 was read beside them.
- **Verdict: accepted at `03d07e52d`.** Every required property holds in Chromium, Firefox and WebKit, as far as each engine can show it, and `verify` passes on that head. Two findings, neither about behavior: `reviewer-1`, tier B, is one sentence of the JSDoc, and `reviewer-2`, tier C, is a witness that is missing.

## What was read

| Required property | Reading |
| --- | --- |
| RD-233 point 1, the scope | Met. It covers calls in functions that `callback` calls, and `startTogether` returns nothing. |
| Point 2, one read of the style | Met. The row's limit is 5 for 40 springs. A press in a group costs what a button alone costs: see below. |
| Point 3, the same result | Met, within what the note says. 400 random sequences of calls, and 60 under reduced motion, give equal values, order and number of animations, and an equal next call, in the three engines. No row holds the last sentence: `reviewer-2`. |
| Point 4, inside `callback` | Met. |
| Point 5, a nested call | Met, also when the inner one throws and `callback` catches it: nothing starts before the outer one ends. |
| Point 6, an error | Met. The springs start, the error reaches the caller, and a later call starts at once. |
| Point 7, `animation` | Met. The replaced one is idle, and its `finished` rejects. |
| #1030, a press and its end | Met in Chromium's count, for the button, both button groups, the switch and the list item. |

- **The count in components.** In each of `pointerdown`, `pointerup`, `keydown`, `keyup` and a change of `disabled`, the middle button of a group has as many style updates as a button alone, which has one spring ([readings](checks/readings.txt), [probe](probes/components.browser.test.ts.txt)). A `pointerdown` has 3, of which the finding gives 2 to the ripple.
- **The note in RD-233 holds.** What it says of a covered call follows from the class, which reads the style when the call is made. Its claim that no component has the case was checked in the source: `usePress` and `useGroupMember` make the only springs of `packages/*/src`, each of the three properties has one on its element, the sheets set each to 0, and no spring moves a stiffness or a damping. Its probe wasn't repeated.
- **Affected files, unmutated, in Chromium.** `spring.browser.test.ts`: 68 of 68. In material-x, 16 files of the button groups, the press, the split button, the list item, the switch, `press-target` and `reduced-motion`: 941 passed, 11 skipped. They read core's built output, which has the unit's class.
- **From CI:** run [51356231522](https://github.com/ausginer/material-x/actions/runs/51356231522), a full run on `03d07e52d`, passed. Its `firefox` job has 12066 passed and its `webkit` job 11851, with no failure, and `spring.browser.test.ts` and the press files are among them. The rows of `button-group-press-styles.browser.test.ts` are skipped there, because only Chromium gives their count.
- **No baselines proposal exists,** the pull request has no `record-baselines` label, and the unit changes no value that a visual row draws at rest. The `baselines` pass wasn't launched.

## Mutations

The [readings](checks/mutations.txt) list the failed rows of each.

| Mutation | Engines | Result |
| --- | --- | --- |
| S1, `startTogether` only calls the callback | three | fails 3 rows in Chromium, and 2 in Firefox and WebKit, where the count's row doesn't run |
| S2, a spring keeps its first place | three | fails 1 row |
| S3, a waiting spring reads its replaced animation | three | fails 4 rows |
| S4, no `finally` | three | fails 1 row |
| S5, an inner call starts its own springs | three | fails 1 row |
| S6, the state changes only at the start | three | fails 4 rows |
| S7, `animation` is undefined | three | fails 3 rows |
| S8, the scope never ends | three | fails 11 rows |
| R1, every covered call makes an `Animation` | three | **survives in each**: `reviewer-2` |
| R2, the error is swallowed | three | fails 1 row |
| R3, a covered call loses the velocity of the one before it | three | fails 2 rows |
| P1 to P3, `usePress` without the scope at the start, the end and the disconnection | Chromium | each fails its row |

- P1 to P3 ran in Chromium alone, because no other engine gives the count that their rows read.
- Read from the implementer's record and not repeated: _the calls start at once inside, then again_.

## Findings

### `reviewer-1` (tier B): the JSDoc says that a later animation covers a call, and inside `startTogether` it doesn't

- **Finding:** the JSDoc of `Spring` says _"An animation of the property made after the call covers it until the next call."_ An animation that `callback` makes after a covered call is below the spring.
- **Current behavior / contract:** the covered springs start after `callback` has returned, as RD-233 point 2 requires, so the behavior is the decided one. RD-233 also leaves `repo:RD-106` point 5 as it is only for a call outside the function. The JSDoc of `Spring` has no such limit. The JSDoc of `startTogether` promises the order _"that the calls have one after another"_, and says nothing of an animation that isn't a `Spring`'s.
- **Why it is a problem:** a caller who wraps working code in `startTogether` sees another value, and the documentation says that he won't. RD-233 rejected the start in a microtask partly for this order.
- **Evidence:** `set(0.9)` and then `element.animate()` with the value 0.5 shows 0.5 one after another and 0.9 in `startTogether`, in the three engines ([readings](checks/readings.txt), [probe](probes/sequences.browser.test.ts.txt)).
- **Required property:** what the JSDoc says of an animation made after a call is true inside `startTogether` too.
- **Reach:** no component makes such an animation inside `usePress`'s scope.
- **Route:** the implementer.

### `reviewer-2` (tier C): no row holds that a `Spring` makes one `Animation` for all its covered calls

- **Finding:** RD-233 point 3 ends with _"Only the last covered call of a `Spring` makes an `Animation`."_ The class does that, and no row fails when it doesn't.
- **Why it is a problem:** the values and the number of live animations stay the same, because each start cancels the one before it. So a regression would only add work, and no row would show it.
- **Evidence:** R1 passes every row in the three engines. A probe row that counts the constructions of `Animation` reads 1 at the head, and fails with R1 in each engine.
- **Required property:** a witness fails when a covered call other than the last makes an `Animation`.
- **Route:** the implementer.

## Not covered

- How often Firefox and WebKit compute the style. They give no count here.
- The sizes in the record, apart from `static` and `measurements` passing in CI.
- The carousel's prototype with the class.
- #1016's own change, which has its own proof, and the commits of `main` that the merge of `repo/springs-together-1` brought.

## Recheck at `2ceb32232`

- **Reviewed:** `2ceb3223259050746e7dc74c93a87da7a381df28`, from `2da11a52b`. It changes the JSDoc of `Spring` and of `startTogether`, one row and the implementer's mutation record. No code of the class changes.
- **Verdict: accepted at `2ceb32232`, subject to `verify`.** Both findings are repaired, and there is no new one. `verify` on this head was pending at the time of this recheck.

| Finding | Reading |
| --- | --- |
| `reviewer-1` | Repaired. Both comments say that the spring is above an animation that `callback` makes, also when `callback` makes it after the call. That is what the three engines do: after `set`, after `to` and after a nested `startTogether`. The sentence for a call outside `startTogether` still holds, and so does an animation made after `startTogether` has returned, which covers the spring ([probe](probes/order.browser.test.ts.txt)). |
| `reviewer-2` | Repaired. The new row, _should make one animation for all the calls of a spring_, passes in the three engines. R1, which survived before, now fails that row alone in each, with 3 constructions of `Animation` in place of 1. |

- **Run locally in the three engines:** `spring.browser.test.ts` unmutated, 69 of 69 in Chromium, and 68 with the count's row skipped in Firefox and WebKit; R1; and the probe, 8 of 8 in each ([readings](checks/recheck.txt)).
- **Not repeated:** the other mutations and material-x's files, because no code that they read has changed.
