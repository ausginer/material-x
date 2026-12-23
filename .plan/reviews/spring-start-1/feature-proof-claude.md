# Feature proof: a spring shows the value that it starts from until its animation starts

- **Reviewed:** `d3fd5d19a7cd8f14112f0f01189cc1fc2507bfda`, on `core/spring-start-1` (#1016), from `be900149d`.
- **Contract:** #1008 r0. `repo:RD-106` point 5 was read beside it. The evidence is on `origin/repo/spring-start-1` (#1010).
- **Verdict: the behavior is accepted, subject to `verify`.** Both required properties hold in Chromium, Firefox and WebKit, and each mutation fails a row in every engine. Two findings, neither about behavior: `reviewer-1`, tier B, is one sentence of the JSDoc, and `reviewer-2`, tier C, is a decision that states the old fill. `verify`'s `chromium`, `firefox` and `webkit` jobs were still running at the time of this report.

## What was read

| Required property | Reading |
| --- | --- |
| 1, after `to` | Met. Before the animation's start, the value is the one that the call started from. |
| 1, after `set` | Met. The value is the set one, also when `set` replaces a spring that hasn't started, and under reduced motion. |
| 2, the value | Met. A retarget starts from the value shown. |
| 2, the velocity | Met, for an interrupted spring too: see below. |
| The defect itself | The architect's probe in Chromium: 13 of 480 starts have the wrong frame with main's class, and 0 of 560 with the head's ([readings](checks/spring-start.txt)). |

- **Affected files, unmutated.** `spring.browser.test.ts` passes locally in Chromium, Firefox and WebKit, 53 of 53 in each. In Chromium, material-x's press, button, button group, list, switch, `core/animations` and `reduced-motion` files, without the visual ones, give 2155 passed in 44 files. They read core's built output, which has the head's three changes.
- **From CI:** run [51321712269](https://github.com/ausginer/material-x/actions/runs/51321712269) on the head. `static`, `docs` and `measurements` passed. The pass of material-x's files in Firefox and WebKit is **pending** there, and nothing in this report replaces it.

## The coordinator's questions

The [edge readings](checks/edges.txt) put main's class and the head's side by side in the three engines ([probe](probes/edges.browser.test.ts.txt)). In every case below, "before the start" is a current time below 0.

- **An interrupted spring.** From 1 to 0, seeked to 60 ms, then to 1: that spring starts at 0.3412 with −12.48 per second. Replaced before its start, twice in a row, it hands on that value and velocity, and the next curve follows the closed form within the sampler's tolerance. Main's goes to 4·10¹⁴. A `velocity` that the caller gives, 0 included, still wins.
- **Another animation of the page.** Before the start, an older animation of the property no longer shows through: main shows its 0.5, the head the spring's 1. A newer one still covers the spring, and an additive one adds to it. This is `repo:RD-106` point 5's order, which main broke in that frame.
- **A style of the page.** A change of the element's normal style before the start doesn't show, as it doesn't during the motion. An `!important` style still wins. A CSS transition of the same property no longer shows before the start.
- **Reduced motion.** `to` goes through `set`, so its value shows at once and before the start. Main shows the style's own value before the start.
- **A second spring.** In the same task, or while the first hasn't started, it starts from the first one's value. In the second case main starts from the style's own value.
- **An unregistered custom property.** Before the start it has the start value. It still doesn't interpolate, as the JSDoc says.
- **Another type.** `opacity`, `flex-grow`, `line-height`, `scale`, `fill-opacity`, `z-index`, `order` and a registered `<integer>` take the pair of keyframes as they took the lone one, and gain the value before the start. A registered `<length>` refuses a number other than 0 with both classes. The class's precondition excludes it.
- **Unchanged:** the value held after the end, the number of animations left, a newer finished animation that replaces the spring's, an animation that the page cancels, a disconnected and reconnected element, and a retarget in the same task.

**No visual row is owed.** The change shows only while the current time is below 0, for a frame that a screenshot can't be timed to, and it changes no value at or after the start. The one kind of visual row that draws a spring's result, the pressed switch, draws the same values. No baselines proposal exists and the pull request has no `record-baselines` label, so the `baselines` pass wasn't launched. `verify`'s visual rows are pending with the rest.

## Mutations

All were run by this review in the three engines ([readings](checks/mutations.txt)), and none is read from the implementer's record. The failed rows are the same in each engine.

| Mutation | Failed rows, in each engine |
| --- | --- |
| M1, the fill `forwards` | 2: the value after `to`, the value after `set` |
| M2, a set value as a lone keyframe | 1: the value after `set` |
| M3, a time below 0 not read as 0 | 2: the retarget's value, the retarget's velocity |
| M4, the velocity dropped below 0 | 1: the retarget's velocity |
| M5, the fill `backwards` | 18: the held value |
| M6, main's `spring.ts` | 4: the unit's rows |

## Findings

### `reviewer-1` (tier B): the class's JSDoc gives the wrong value for a `set` before its animation starts

- **Finding:** the JSDoc of `Spring` says of a current time below 0 that _"the value is the one that the call started from"_. That is true of `to` and not of `set`.
- **Current behavior / contract:** after `set`, the value is the one that was set, as property 1 requires. The next sentences use _each call_ and _a later call_ for both methods, so _the call_ covers `set` too.
- **Why it is a problem:** a reader who sets a value over another one expects the replaced value in that frame. The behavior is the opposite, and it is the half of property 1 that needed its own repair.
- **Evidence:** _set over a pending one_ in [edges.txt](checks/edges.txt): `set(0.4)` over a spring that starts from 1 and hasn't started reads 0.4 before its own start, in each engine.
- **Required property:** what the JSDoc says of a current time below 0 is true after `to` and after `set`.
- **Route:** the implementer.

### `reviewer-2` (tier C): `repo:RD-106` point 5 still requires the fill that this unit removes

- **Finding:** point 5 says that a value has at most one live `Animation`, _"with `fill: 'forwards'`, which holds the value at rest"_. The head's fill is `both`, and #1008 says that no decision states its properties.
- **Why it is a problem:** the decision in force and the code disagree. A later unit that follows point 5 as written restores the defect. The unit's rows would then fail, so no consumer sees it.
- **Evidence:** `.plan/decisions/RD-106.md`, point 5, and M1 above.
- **Required property:** the decision in force and the class agree on what the animation shows before its start.
- **Route:** the architect. Whether this is a dated note or a new decision is his to rule.

## Not covered

- The real wrong frame in Firefox and WebKit. The issue lists it as not read, and the rows force the current time instead.
- The carousel's prototype with the repaired class.
- The bundle sizes in the description, apart from `measurements` passing in CI.
