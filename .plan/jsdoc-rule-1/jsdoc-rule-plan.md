# How a JSDoc is built, and the trial on `spring.ts`

**Status: the rule is written. The trial is written and reviewed, the owner likes it, and [his list](#the-owners-list) is what is left of it.** Written by the architect on 2026-12-26 for [#1168](https://github.com/ausginer/material-x/issues/1168), on `repo/jsdoc-rule-1`, from `main` at `b0bb76cc5`. [`repo:RD-260`](../decisions/RD-260.md) has the decision, and [`documentation.md` §5.4](../../.agents/docs/documentation.md#54-how-a-jsdoc-is-built) has the rule. Amended on 2026-12-30 for the owner's answers, and corrected the same day on his word on the first change: the sentence on a paused `Animation` stays. Before, the first change dropped it with the case of `set`. No question is open.

This plan is for the second unit, the trial. The rule's own unit needed nothing more than the owner's word on the trial, which he gave on 2026-12-30.

## The owner's list

The owner read the trial at `470a1a884` on `core/spring-jsdoc-1` and likes the new JSDoc, with the changes below, which Mx Architect Explainer relayed on 2026-12-30. The implementer makes them on that branch. Where the list and the rest of this plan differ, the list wins.

1. **`animation`, the item on `finished`: say what the caller does, and not each case of the rejection.** The item says in one sentence after another when `finished` rejects, and in none what the caller does about it. Two sentences on the rejection are enough: the next call cancels the animation, and its `finished` rejects unless it has already resolved, so a caller who awaits it handles the rejection.
   - **The case of `set` goes:** _"`finished` never resolves during the call that made the `Animation`, so it can reject after {@link Spring.set} too, which has no motion."_ The condition is true of it, and the caller does the same in it.
   - **The sentence on a paused `Animation` stays, word for word,** after those two: _"While the `Animation` is paused, `finished` doesn't resolve, even at the end of the motion."_ It isn't a case of the rejection. It says when the promise doesn't settle at all, so a caller who pauses the `Animation` and awaits `finished` does something different: he plays it again first, or the await doesn't end. §5.4 gives such a case a sentence of its own.
2. **`to` and `set` say two things twice, almost word for word:** the element's own style doesn't show, and which animation is on top. Both stay in `to`, and `set` links to it. An editor shows `set`'s JSDoc alone, so it still says by itself what `set` does, and which facts the link leads to. What `to` says of the two is then true of a value that `set` holds as well.
3. **The example of `startTogether` shows several springs that are moved directly in the callback,** such as `pressed.to(1); left.to(-0.5); right.to(-0.5);`. It replaces the sketch with a press that calls a callback, which the owner had liked before.
4. **`startTogether`'s two conditions on `callback` go to `@param callback`.** This one isn't from the owner: it is the trial read against the rule as merged. §5.4 says that a condition on one parameter is in its `@param`, and both are conditions on `callback`: it moves the springs synchronously, and it doesn't change the style between two calls of `to`. Their words stay, and the list _The caller makes sure that_ goes, because nothing else is in it. An editor shows the text of a `@param` while the caller writes that argument. The review read property 1 as met, and the rule's text on this hasn't changed since.

**Someone does await a spring's `finished`.** The review of the trial says that nothing in the packages does. That was right at its revision. Since #1181, `packages/material-x/src/carousel/createRearrangement.ts` on `main` awaits it for two springs and handles the rejection. So the first change describes what a real caller does.

**What the changes owe:**

- The rows C2, C6, C8 and C9 of the implementer's list, `spring-trial.md` on that branch, have the new sentences. C33, and the row of property 3 under _What the old text didn't say_, name `@param callback`.
- Witness 3 for the new second example, and witnesses 4 and 5 for the file, run again. Witness 4 also shows the text of `@param callback` whole. The probe of `finished` doesn't run again: its rows already show the one condition that stays, in each case, and that the `finished` of an `Animation` paused at its end hasn't resolved.
- The reviewer rechecks `animation`, `to`, `set` and `startTogether` alone. The case that the first change drops isn't a lost condition, as long as the sentence that stays is true of it. The sentence on a paused `Animation` is there unchanged.

## The trial

The implementer rewrites the JSDoc of `Spring`, its constructor, `animation`, `to`, `set` and `startTogether` in `packages/core/src/utils/spring.ts`, and changes nothing else in the file. The code, the line comments and the JSDoc of the other declarations stay.

**The properties:**

1. **The new JSDoc follows §5.4.**
2. **No condition for the caller is lost.** Each fact that _stays_ in [the table](#the-facts-of-todays-text) is in the new text, at the place that the table names or at a better one. A fact that _may go_ can also stay, when the implementer finds a use for it.
3. **`startTogether` says that its callback is synchronous:** a call of `to` or `set` after an `await` isn't covered, and its spring starts by itself. The code has this today and the JSDoc doesn't say it. The type `() => void` accepts an `async` function, so the compiler doesn't state it.
4. **Each example is correct code.** It compiles, and it does what the text around it says, with the set-up that the text names.
5. **`new Spring(` shows a reader what it makes.** Today an editor shows only the parameters there ([reading](checks/hover.txt)).
6. **The program is the same.** Only comments change.

**What the owner saw and liked,** which the text starts from. It is a sketch and not the text.

- **For `Spring`:** the class moves a numeric CSS property as a spring, and a new target keeps the position and the velocity, so a press released early doesn't jump. Then come the example, `new Spring(el, '--press', '--stiffness', '--damping')` and `spring.to(1)`, and a list of three conditions: the number (C13), the overshoot with its clamp (C12, C14), and the connected element with a box (C17, C20). The last line is reduced motion (C18). What concerns the `Animation` and which animation is on top moves to `animation`, `to` and `set`.
- **For `startTogether`:** each `to` reads the computed style and then starts an animation, which makes the style out of date. So several springs in a row make the browser compute it again for each. The function puts all the reads first and all the starts after them, as `batch()` of a signals library does. The example moves several springs directly in the callback, as [the owner's list](#the-owners-list) says. Then come the few facts that a caller needs.

**What to watch:**

- An example that registers its property uses `CSS.registerProperty()`. The `@property` rule can't be in a JSDoc, because an editor cuts the text at the `@`.
- C27 says _at most_ once, and C33 is its limit. An example that writes a style between two calls contradicts its own text.
- The second example is a pressed button whose neighbors make room, as in material-x. The names and the private properties of material-x don't belong in the JSDoc of a published function.

## The facts of today's text

Read at `b0bb76cc5`. A fact stays when the reader can act on it: meet it, choose another call, or handle a result. _May go_ names where the record has the fact, as `documentation.md` §6 requires.

|  | Today at | The fact |  | Its place, or why it may go |
| --- | --- | --- | --- | --- |
| C1 | `Spring` | A new target starts from the current position and velocity, so an interrupted motion has no jump | Stays | `Spring`, first paragraph. It is why one needs the class |
| C2 | `Spring` | The value's one `Animation` holds the value at rest | Stays | `to`, and `set` links to it: the element's own style of the property doesn't show after the motion |
| C3 | `Spring` | `currentTime` is the state: pausing or seeking moves where the next spring starts | Stays | `animation` |
| C4 | `Spring` | Below a `currentTime` of 0, the value is the one that `to` started from, or that `set` was given | May go | Nobody does anything differently for it. [`RD-232`](../decisions/RD-232.md) has the reason for it |
| C5 | `Spring` | Each call replaces the `Animation`, so read it after the call | Stays | `animation` |
| C6 | `Spring` | A later call cancels the `Animation`, and its `finished` rejects. Today's text leaves out the condition: unless it has already resolved | Stays | `animation`: who awaits it handles the rejection |
| C7 | `Spring` | The class writes no attribute and no inline style | May go | Nobody does anything differently for it. [`RD-106`](../decisions/RD-106.md) point 5 has it, and a row tests it |
| C8 | `Spring` | The latest call is above every animation of the property made before it | Stays | `to`, and `set` links to it |
| C9 | `Spring` | An animation of the property made after the call covers the value until the next call | Stays | `to`, and `set` links to it |
| C10 | `Spring` | In `startTogether`, the value's animation is above those that the callback makes | Stays once | `startTogether`, where C34 says the same |
| C11 | `Spring`, constructor | The property is named as in CSS | Stays | `@param property` |
| C12 | `Spring` | The property accepts every value that the spring passes through, overshoot included | Stays | `Spring`, conditions |
| C13 | `Spring` | Its computed value is a `<number>`: a custom property registered with that syntax, or one such as `opacity`. An unregistered one doesn't interpolate | Stays | `Spring`, conditions |
| C14 | `Spring` | A property with a limited range is driven through a registered custom property that is clamped where it is used | Stays | `Spring`, with C12 |
| C15 | `Spring` | The class doesn't check this | May go | `CONTRIBUTING.md` §1.1 says it of every precondition, and `RD-106` point 5 of this one |
| C16 | `Spring` | The stiffness and the damping are read from the element at each `to` | Stays | `to`: a change of them takes effect at the next call |
| C17 | `Spring` | The element is connected when `to` is called | Stays | `Spring`, conditions, as in the owner's sketch |
| C18 | `Spring` | Under `prefers-reduced-motion: reduce`, the value moves to its target at once | Stays | `Spring`, last, as in the owner's sketch, or `to` |
| C19 | `Spring` | The read of `to` makes the browser compute the style again when something changed it, as another spring's start does, and `startTogether` avoids it | Stays | `to`, with a link |
| C20 | `Spring` | In Firefox, a value that descendants inherit and draw is moved on an element that has a box, or they don't see it at each frame | Stays | `Spring`, conditions. [`RD-168`](../decisions/RD-168.md) property 5 requires it |
| C21 | constructor | Both parameters are names of custom properties of the element. Each holds a finite number greater than 0, and the damping is a ratio | Stays | `@param stiffness` and `@param damping` |
| C22 | `animation` | It is `undefined` before the first call | Stays | `animation` |
| C23 | `animation` | Unlike `getAnimations()`, it doesn't make the browser compute the style | Stays | `animation` |
| C24 | `animation` | Await, pause or seek it, and change nothing else of it | Stays | `animation` |
| C25 | `to` | The spring starts from the current position. The velocity is in the value's units per second, and by default the one that the value has | Stays | `to` and `@param velocity` |
| C26 | `set` | It holds the value at once, with no velocity | Stays | `set` |
| C27 | `startTogether` | The browser computes the style at most once for all the springs, and otherwise again for each | Stays | `startTogether`, first paragraph. It is why one needs the function |
| C28 | `startTogether` | It calls the callback once, at once | Stays | `startTogether` |
| C29 | `startTogether` | It covers every `to` and `set` of every `Spring` until the callback returns, also in the functions that the callback calls | Stays | `startTogether` |
| C30 | `startTogether` | The springs start before it returns, with the values, the velocities and the order that the calls have one after another | Stays | `startTogether` |
| C31 | `startTogether` | Inside the callback each property keeps its value, and `animation` is still the replaced one | Stays | `startTogether` |
| C32 | `startTogether` | The first call of a `Spring` doesn't see a value that another `Spring` gets in the same callback | Stays | `startTogether`, with C31. [`RD-233`](../decisions/RD-233.md) says what the caller does instead |
| C33 | `startTogether` | A callback that changes the style between two calls of `to` costs another computation | Stays | `startTogether` |
| C34 | `startTogether` | An animation that the callback itself makes of a spring's property is below the spring's, even when it is made after the call | Stays | `startTogether`: who wants it on top makes it afterwards |
| C35 | `startTogether` | An inner `startTogether` joins the outer one, which starts all the springs | Stays | `startTogether`: after the inner one returns, nothing has started yet |
| C36 | `startTogether` | When the callback throws, the springs that it moved still start, and the error is thrown | Stays | `startTogether` |

## The witnesses

1. **Property 2, by the implementer:** a list beside this plan that gives, for each row of the table, the new sentence that has it, or the reason that it went.
2. **Property 2, by the reviewer, who doesn't start from the table.** The table can miss a fact, so the reviewer:
   - reads the old text with `git show b0bb76cc5:packages/core/src/utils/spring.ts` and lists its facts before opening the table or the new text;
   - compares that list with the table. A fact that the table misses, or a wrong verdict, is a finding on the plan;
   - finds each fact in the new text, with the same condition and the same certainty. _At most_, _until_ and _also_ are part of a fact;
   - asks of each fact that went: what would a caller do differently who knew it? An answer is a finding;
   - checks each sentence that is new, or says more than the old one, against the code or a row of `spring.browser.test.ts`.
3. **Properties 3 and 4:** both examples, copied word for word into a scratch test with only the set-up around them, type-check and run in Chromium. After the first, the property has its target when the animation has finished. After the second, every spring that the callback moved has a new `Animation`, and none had one inside the callback. An `async` callback that moves one spring before its `await` and one after it shows that the second starts by itself. The probe and its output are saved beside this plan, and no row is added.
4. **Property 5:** the [hover probe](probes/hover.mjs.txt) on the built `spring.d.ts` shows the text of `new Spring(`, `Spring`, `animation`, `to`, `set` and `startTogether` whole, with the code of each example. The probe reads only `new X(` today, so the implementer extends it. `just docs-api-build` in `packages/core` ends without an error, and without a warning about a link of these declarations.
5. **Property 6:** the file compiled without its comments is the same text at the base and at the head. The same comparison with one number changed in the code shows a difference, so that it can fail. No test run in the three engines is owed, because no code changes. A diff that changes some owes it.

The usual `fmt`, `lint` and `typecheck` apply. `lint` includes the check for American spelling, which reads core's sources.

## The order of work

1. **The trial has a branch of its own,** `core/spring-jsdoc-1`, from `repo/jsdoc-rule-1`. It is a stack: the trial needs the rule's text, and a change to project documentation has its own pull request.
2. **The implementer writes the trial** and pushes it, and opens no pull request.
3. **The reviewer checks it** on the branch.
4. **The owner looks at `spring.ts`.** Done on 2026-12-30.
5. **The rule's pull request opens first,** with §5.4 and `RD-260` amended, and the owner merges it.
6. **The implementer makes [the owner's list](#the-owners-list),** after the trial's branch has taken the amended rule by a merge, and the reviewer rechecks it. Then the trial's pull request opens. [Stacks](../../.agents/docs/agent-workflow.md#stacks) says how the branch follows the rule's.

The other packages follow as [`RD-260`](../decisions/RD-260.md) property 9 says.

## Left out

- **`springTransition`, `SpringParameters` and `SpringTransition`,** in the same file. The task names `Spring`, its members and `startTogether`.
- **The reference descriptions of the components,** and any change to `startTogether` itself.
- **The decision references in the JSDoc of `usePress`** and of other declarations. They go when `RD-260` property 9 reaches each.
