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

## Recheck of the owner's list, at `86c31c30b`

- **Reviewed:** `86c31c30b` on `core/spring-jsdoc-1`, 2026-12-30, against `origin/main` at `d579b9368` (merge base `450461449`). `spring.ts` on `main` is the one of `b0bb76cc5`.
- **Scope:** the JSDoc of `animation`, `to`, `set` and `startTogether`, against [the owner's list](../../jsdoc-rule-1/jsdoc-rule-plan.md#the-owners-list), `repo:RD-260` and `documentation.md` §§5.1 and 5.4. The JSDoc of `Spring` and its constructor is the same as at the last review.
- **Verdict: accepted, with no finding.** `reviewer-1` is closed. `verify` was still running on this head, in its jobs `chromium` and `site-chromium`, and nothing merges before it passes.

### The list

| Change | Reading |
| --- | --- |
| 1, `finished` | Met. The two sentences on the rejection say what the caller does, the case of `set` is gone, and the sentence on a paused `Animation` is there word for word. |
| 2, `to` and `set` | Met. Both facts are in `to`, and are true of a value that `set` holds. `set` says by itself what it does, and names the two facts that its link leads to. |
| 3, the example | Met. It moves three springs directly in the callback, and the text before it names the set-up. |
| 4, `@param callback` | Met. Both conditions are there in their words, and the list that had them is gone. |

- **`reviewer-1` is closed.** The text now has the one condition that decides, whether `finished` has resolved. It is true of each row of that finding's table, `set` and a paused `Animation` included. The finding also said that nothing in the packages awaits a spring's `finished`. That is no longer so: `createRearrangement.ts` of the carousel does, and handles the rejection.
- **No condition is lost.** Facts 42 to 62 of the [list from the old text](checks/old-facts.txt), and those of `Spring` that moved to these members, are each in the new text. That list was made before the first review read any new text, and wasn't made again.

### What ran

The [output](checks/recheck-owners-list.txt) has the readings.

- **The three engines, one at a time:** the implementer's probe of the examples and `spring.browser.test.ts` pass in Chromium, Firefox and WebKit. One row skips in Firefox and one in WebKit, as before. Other sessions' tests ran on the machine at the same time. Both examples are in the probe word for word, by a script.
- **The program is the same** as at `b0bb76cc5` and as at the last review. The comparison finds a difference when one number changes.
- **The hover** on the built `spring.d.ts` is the saved output exactly, with the text of `@param callback` whole. TypeDoc ends with 0 errors and 10 warnings, and none names a declaration of `spring.ts`.
- **The 40 quotations** in the table of `spring-trial.md` are all in the file, by a script.
- **`typecheck` of core,** with the probe in it, and `fmt-check` and `lint` on `spring.ts` pass.
- **Mutations:** none is owed or repeated, and none is read from the implementer's record, because no code changes.
- **Baselines:** nothing that is drawn changes, so there is no proposal.

### The `comments` agent

It read `packages/core/src/utils/spring.ts`, whole at the head and its changed parts at the merge base, and the rules. It found no lost condition and no false claim. The lines of its growth report, which a second run gave again:

```
packages/core/src/utils/spring.ts | Spring | 399 -> 251 words (-148) | growths in a row on main before it: 4, from 162 words
packages/core/src/utils/spring.ts | Spring.to | 41 -> 179 words (+138) | no growth on main before it
packages/core/src/utils/spring.ts | startTogether | 206 -> 330 words (+124) | no growth on main before it
packages/core/src/utils/spring.ts | Spring.animation | 45 -> 131 words (+86) | no growth on main before it
packages/core/src/utils/spring.ts | Spring.set | 13 -> 50 words (+37) | no growth on main before it
packages/core/src/utils/spring.ts | Spring.constructor | 57 -> 93 words (+36) | no growth on main before it
```

It reported three sentences that name no action for the reader. None is a finding of this review:

| Sentence | Why it isn't a finding |
| --- | --- |
| `to`: the element's own style doesn't show, "during the motion or after it, or while `set` holds a value, unless it is `!important`" | The owner's list keeps it in `to` and has it cover `set`. It is one sentence for all the cases, as §5.4 asks. It tells a caller that writing the style doesn't move the value, and what does override it. |
| `animation`: "While the `Animation` is paused, `finished` doesn't resolve, even at the end of the motion." | The owner's list keeps it word for word. The agent is right that the action, to play the `Animation` again before the await, is in the plan and not in the text. That is the owner's to change. |
| `startTogether`: "When the inner one returns, none has started." | It is needed. The text above it says that the springs start before `startTogether` returns, which an inner call doesn't do. A caller that reads `animation` right after its own `startTogether`, as `createRearrangement.ts` does, gets the replaced one, or `undefined`, when an outer call is running. The row _should start the springs of an inner startTogether with the outer one_ shows it. |

### Not covered

- The JSDoc of `Spring` and its constructor wasn't judged again, beyond the agent's reading.
- The probe of `finished` and this review's own probe didn't run again. The code is the same, and their readings stand.

## Recheck of the sentence on a paused `Animation`, at `b51bcfaa5`

- **Reviewed:** `b51bcfaa5` on `core/spring-jsdoc-1`, 2026-12-30, against `f496f8758`.
- **Scope:** one new sentence in the JSDoc of `animation`, _"Play it again before you await `finished`."_, which the owner asked for, and the lines on it in `spring-trial.md` and `spring-hover.txt`.
- **Verdict: accepted, with no finding.** `verify` passes on this head.

**The sentence is true in the three engines** ([readings](checks/recheck-play-again.txt), [probe](probes/paused.browser.test.ts.txt)). While the `Animation` is paused, `finished` is still pending after 100 ms. After `play()` it resolves:

| Paused | What `play()` does to the value |
| --- | --- |
| In the middle of the motion | It goes on from there |
| At the end, by a seek or after it finished | It goes back to the start and moves to the target a second time |
| After `set` | It stays |

- **For the owner, and no finding: from the end, the motion is seen twice.** The sentence before the new one names that case, _"even at the end of the motion"_, and the JSDoc doesn't say that playing it again there repeats the motion. The implementer's record says so. The advice still gives what it promises, one action that is right for all the cases, and a pause at the end is rare.
- **It is at its place.** It follows the fact that it answers, at the member where the case arises, and gives the action that the last recheck found missing from the text.
- **No condition is lost.** The change adds the sentence and removes nothing.
- **The `comments` agent** read `packages/core/src/utils/spring.ts`, whole at the head, and the rules. It has no finding. It named the repeated motion as something that it couldn't check, and the probe above answers it. The line of its growth report:

  ```
  packages/core/src/utils/spring.ts | Spring.animation | 131 -> 138 words (+7) | no growth on main before it
  ```

- **What ran:** the probe and `spring.browser.test.ts` pass in Chromium, Firefox and WebKit, one at a time. One row skips in Firefox and one in WebKit, as before. Other sessions' tests ran on the machine at the same time. `fmt-check` and `lint` on `spring.ts` and `git diff --check` pass.
- **Mutations and baselines:** none is owed, because only a comment changes.
- **Not covered:** the rest of the JSDoc wasn't judged again. The hover probe and the comparison of the program didn't run again. The saved hover differs from the last one by this sentence only, and so does `spring.ts`.
