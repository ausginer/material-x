# Feature proof: the JSDoc of `Spring` and `startTogether` says what each is for, and loses no condition

- **Reviewed:** `b320d1252`, on `core/spring-jsdoc-1`, against `0952bc004` on `repo/jsdoc-rule-1`. The old text is `packages/core/src/utils/spring.ts` at `b0bb76cc5`.
- **Contract:** [`repo:RD-260`](../../decisions/RD-260.md), [`documentation.md` §5.4](../../../.agents/docs/documentation.md#54-how-a-jsdoc-is-built), and the [plan](../../jsdoc-rule-1/jsdoc-rule-plan.md)'s six properties and its witnesses. The implementer's list is [`spring-trial.md`](../../jsdoc-rule-1/spring-trial.md).
- **Verdict: accepted, with one finding.** The six properties are met, and no condition for the caller is lost. `reviewer-1`, tier B and small, is about when `finished` rejects. It doesn't have to be repaired before the owner looks at the file.

## What was read

| Property | Reading |
| --- | --- |
| 1, §5.4 | Met. `Spring` and `startTogether` say first what each is for and when one needs it, then have the example, then the conditions. The constructor has a sentence of its own and links to the class. Neither example has an `@`. |
| 2, no condition lost | Met. The section below has the comparison. |
| 3, the synchronous callback | Met. The implementer's row on an `async` callback passes in the three engines. |
| 4, the examples | Met. Both are in the probe word for word, by a script. The probe type-checks and passes in the three engines. |
| 5, the hover | Met. The hover probe, run again on the built `spring.d.ts`, gives the saved output exactly. TypeDoc ends with 0 errors and 10 warnings, and none names a declaration of `spring.ts`. |
| 6, the same program | Met. The comparison, run again, finds the two versions equal without comments, and different when one number changes. |

- **The three engines** ([readings](checks/three-engines.txt)): `spring.browser.test.ts`, the implementer's probe and this review's [probe](probes/review.browser.test.ts.txt) pass in Chromium, Firefox and WebKit. One row skips in Firefox and one in WebKit. The plan owes no such run, because no code changes. It was made for the new sentences.
- **`lint` and `fmt-check`** on `spring.ts`, `typecheck` of core, the check for American spelling and `git diff --check` pass.
- **Mutations:** none is owed or repeated, because no code changes. The comparison of property 6 has its own.
- **Baselines:** the unit changes nothing that is drawn, so there is no proposal to inspect.
- **Not covered:** the JSDoc that the plan leaves out, `springTransition`, `SpringParameters` and `SpringTransition`, which didn't change. The wording of the rule itself is the owner's to judge.

## The old text's facts

The [list](checks/old-facts.txt) was made from the old text before the plan's table or the new text was opened. It has 62 entries. 12 are about declarations that the trial leaves out.

- **The table misses none of the other 50.** No verdict of _stays_ or _may go_ is wrong.
- **Each fact that stays is in the new text** with its condition and its certainty, _at most_, _until_ and _also_ included. Every quotation in the implementer's list is in the file, by a script.
- **The three that went,** C4, C7 and C15, change nothing that a caller does. What a caller could meet of C7 is now said directly: the element's own style of the property doesn't show.

## The sentences that say more than the old text

| Sentence | Reading |
| --- | --- |
| A CSS transition keeps the position, but not the velocity | True in the three engines. This is the sentence that had no probe. A transition interrupted at its middle starts from the same value, within 0.001. Its speed falls from more than 1 per second to less than 0.2, although the new target is further on. A `Spring` interrupted the same way keeps at least 0.8 of its speed over the next 10 ms (T1, T2). |
| `finished` rejects, "unless the motion has ended" | True for a motion that runs or has finished, and more right than the old text, which had no condition. Not exact in two cases: `reviewer-1`. |
| The element's own style doesn't show, unless it is `!important` | True in the three engines, for `to` during the motion and for `set` (T4). The implementer's probe reads it after the motion. |
| The next spring starts from the value at `currentTime`, and in `startTogether` the `Animation` is replaced only at the end | True in the three engines (T5). |
| To start from another `Spring`'s value, `set` it before `to` | True in the three engines (T5), and as `repo:RD-233` says. |
| To have an animation above the spring's, make it after `startTogether` | True in the three engines, by the implementer's probe. |
| When the inner `startTogether` returns, none of the springs has started | True, by the row _should start the springs of an inner startTogether with the outer one_. |
| Nothing moves until the first call | True, by the code: the constructor makes no `Animation`. |

## Findings

### `reviewer-1` (tier B, small): `finished` also rejects in two cases where a reader takes the motion as ended

- **Finding:** the JSDoc of `animation` says _"The next call cancels it. Its `finished` then rejects, unless the motion has ended."_ What decides is whether `finished` has resolved, and not whether the value still moves.
- **Current behavior:** the same in the three engines (T3).

  | Before the next call                              | `finished`     |
  | ------------------------------------------------- | -------------- |
  | The spring moves                                  | Rejects        |
  | The motion has finished, or `finish()` was called | Stays resolved |
  | `set` was called earlier, in another task         | Stays resolved |
  | `set` was called in the same task                 | Rejects        |
  | The `Animation` is paused at its end              | Rejects        |

- **Why it is a problem:** the getter also gives the `Animation` of `set`, which has no motion. A caller who awaits its `finished` can read the sentence as a promise that it doesn't reject, and leave the rejection unhandled. The old text said that it rejects, without a condition, which was too wide but safe. The case is rare, and nothing in the packages awaits a spring's `finished`.
- **Evidence:** T3 in the [probe](probes/review.browser.test.ts.txt) and the [readings](checks/three-engines.txt).
- **Required property:** what the JSDoc says about when `finished` rejects holds for each `Animation` that the getter gives, that of `set` and a paused one included.
- **Route:** the implementer.

## Observation on the plan

- **C6 repeats the old text's error.** The table says that a later call cancels the `Animation` and its `finished` rejects, with no condition. The implementer found that a finished motion's doesn't reject. The verdict _stays_ is right, and the row's wording isn't. Nothing depends on it after the trial.
