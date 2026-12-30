# The trial on `spring.ts`: where each fact went, and the witnesses

Written by the implementer on 2026-12-27, for the [plan](jsdoc-rule-plan.md) and [`repo:RD-260`](../decisions/RD-260.md) property 8. The base is `b0bb76cc5`. Only the JSDoc of `Spring`, its constructor, `animation`, `to`, `set` and `startTogether` changed.

## The facts

Each quotation is from the new JSDoc. A script compared each one with the file, with the line breaks taken out.

|  | Now at | The text, or why it went |
| --- | --- | --- |
| C1 | `Spring` | "The spring to the new target starts from the value's current position and velocity, so the motion doesn't jump." |
| C2 | `to`, `set` | "holds the value at `target` after the motion" And: "The element's own style of the property doesn't show, during the motion or after it, or while {@link Spring.set} holds a value, unless it is `!important`." `set` links to it: "{@link Spring.to} says when the element's own style of the property shows" |
| C3 | `animation` | "The next spring starts from the value and the velocity at its `currentTime`, so pausing or seeking it moves that start." |
| C4 | — | It went, as the plan says: nobody does anything differently for it, and `repo:RD-232` has it. |
| C5 | `animation` | "Each call replaces it, so read it after the call." |
| C6 | `animation` | "The next call cancels it, and its `finished` then rejects unless it has already resolved. Handle the rejection when you await `finished`. While the `Animation` is paused, `finished` doesn't resolve, even at the end of the motion. Play it again before you await `finished`." The owner asked for the last sentence on 2026-12-30, after his list, which kept the text on a paused `Animation` word for word. That text is unchanged, and the new sentence adds what the caller does. |
| C7 | — | It went, as the plan says: nobody does anything differently for it, and `repo:RD-106` point 5 has it. |
| C8 | `to`, `set` | "The value is above every animation of the property made before the latest call of `to` or `set`." `set` links to it: "and which animation of the property is on top" |
| C9 | `to`, `set` | "An animation of the property made after that call covers the value until the next call of either." `set` links to it, as in C8. |
| C10 | `startTogether` | "An animation that `callback` itself makes of a spring's property, such as with `element.animate()`, is below the spring's" |
| C11 | `@param property` | "The property's CSS name, such as `--press` or `opacity`." |
| C12 | `Spring` | "The property accepts every value that the spring passes through, overshoot included." |
| C13 | `Spring` | "The property's computed value is a `<number>`. It is a custom property registered with `syntax: '<number>'`, or a property such as `opacity`. A custom property that isn't registered doesn't interpolate." |
| C14 | `Spring` | "For a property with a limited range, move a registered custom property and clamp it where it is used, as `flex-grow: max(0, var(--grow))`." |
| C15 | — | It went, as the plan says: `CONTRIBUTING.md` §1.1 says it of every precondition. |
| C16 | `to` | "The stiffness and the damping are read from the element at each call, so a change of them takes effect at the next call." |
| C17 | `Spring` | "The element is connected when {@link Spring.to} is called, because `to` reads the stiffness and the damping from it." |
| C18 | `Spring` | "Under `prefers-reduced-motion: reduce`, the value moves to its target at once." |
| C19 | `to` | "That read makes the browser compute the style again when something changed it, as the start of another spring does. To move several springs, call `to` in {@link startTogether}, which avoids that." |
| C20 | `Spring` | "The element has a box, when its descendants inherit the value and draw it. A `display: contents` element has none. Firefox doesn't update such an animation at each frame: the descendants see the value only when something else updates the page's style, and when the animation finishes." |
| C21 | `@param stiffness`, `@param damping` | "The name of the element's custom property that holds the spring's stiffness, a finite number greater than 0." And: "The name of the element's custom property that holds the spring's damping ratio, a finite number greater than 0." |
| C22 | `animation` | "or `undefined` before the first call" |
| C23 | `animation` | "Unlike `getAnimations()`, it doesn't make the browser compute the style." |
| C24 | `animation` | "Use it to wait for the end of the motion, or to pause or seek it, and change nothing else of it." |
| C25 | `to`, `@param velocity` | "Starts a spring towards `target` from the value's current position" And: "The velocity to start with, in the value's units per second, such as a fling's. By default, the velocity the value has." |
| C26 | `set` | "Moves the value to `value` at once and holds it there, with no velocity." |
| C27 | `startTogether` | "so springs that start one after another make the browser compute it again for each" And: "so the browser computes the style at most once for all the springs that move in `callback`" |
| C28 | `startTogether` | "It calls `callback` once, at once" |
| C29 | `startTogether` | "covers every `to` and `set` of every `Spring` until `callback` returns, also in the functions that `callback` calls" |
| C30 | `startTogether` | "The springs start before `startTogether` returns, with the values, the velocities and the order that the calls have one after another." |
| C31 | `startTogether`, `animation` | "Until `callback` returns, each property keeps the value that it had before, and {@link Spring.animation} is still the replaced one." And: "In {@link startTogether}, it is replaced only when the callback has returned." |
| C32 | `startTogether` | "So the first call of a `Spring` doesn't see a value that another `Spring` gets in the same `callback`." |
| C33 | `@param callback` | "`callback` doesn't change the style between two calls of `to`. A change makes the browser compute the style again." |
| C34 | `startTogether` | "even when `callback` makes it after the call. To have it above, make it after `startTogether`." |
| C35 | `startTogether` | "A `startTogether` in `callback` joins this one, which starts all the springs. When the inner one returns, none has started." |
| C36 | `startTogether` | "When `callback` throws, the springs that it moved still start, and `startTogether` throws the error." |

## What the old text didn't say

| The new text | What shows it |
| --- | --- |
| In `startTogether`, a call after an `await` isn't covered, and its spring starts by itself (property 3). It is at `@param callback` | The third row of the examples' probe |
| The element's own style doesn't show, unless it is `!important` | The fifth row |
| `finished` rejects only when it hasn't resolved, and it doesn't resolve while the `Animation` is paused, even at the end of the motion. The old text had no condition | The fourth row, and the [probe of `finished`](probes/spring-finished.browser.test.ts.txt) |
| To start from another `Spring`'s value, `set` it before `to` | The sixth row, and `repo:RD-233` |
| To have an animation above the spring's, make it after `startTogether` | The seventh row |
| When an inner `startTogether` returns, none of the springs has started | The row _should start the springs of an inner startTogether with the outer one_ of `spring.browser.test.ts` |
| Nothing moves before the first call of `to` or `set` | The constructor makes a `KeyframeEffect` with no keyframes and no `Animation` |
| A CSS transition keeps the position at a new target, but not the velocity | No probe. A transition that is interrupted starts from the current value, and its easing starts again |

## The witnesses

- **Properties 3 and 4:** the [probe](probes/spring-examples.browser.test.ts.txt) has both examples, copied by a script from the JSDoc. It type-checks, and its 7 rows pass in Chromium ([output](checks/spring-examples.txt)). It ran as a file of `packages/core/tests/utils/` and isn't kept there.
- **Property 5:** the [hover](checks/spring-hover.txt) on the built `spring.d.ts` shows each of the six texts whole, with the code of both examples. The [probe](probes/hover.mjs.txt) now also reads each name after a `/*?*/` mark, as in [its input](probes/spring-hover.ts.txt), and gives the same reading as before on `forms.ts`. `just docs-api-build` ends without an error. Its 10 warnings are about other modules, and none names a declaration of `spring.ts`.
- **Property 6:** the [comparison](probes/same-program.mjs.txt) of the two versions without comments, types included, finds them equal, and finds a difference when one number is changed ([output](checks/spring-same-program.txt)).

## The repair of `reviewer-1`

[`reviewer-1`](../reviews/jsdoc-rule-1/feature-proof-claude.md) is accepted. On 2026-12-28 the JSDoc of `animation` changed, and nothing else in `spring.ts`. What decides is whether `finished` has resolved, and the text then said so, with `set` and a paused `Animation` named. The owner's list has since taken out the case of `set`.

- **The [probe](probes/spring-finished.browser.test.ts.txt)** reads `finished` when the next call, `to` or `set`, comes in each of 13 states. Its 27 rows pass in Chromium, with `spring.browser.test.ts` ([output](checks/spring-finished.txt)).
- **One reading is narrower than the review's table.** After `set`, `finished` resolves in a microtask in Chromium. So it rejects when the next call comes before the code yields, and not in the whole task: after an `await` in the same task, it has resolved. The text then said only that `finished` doesn't resolve during the call, which holds either way.
- **Properties 5 and 6** were read again on the new text, and their outputs are the ones linked above.

## The owner's list

On 2026-12-30 the JSDoc of `animation`, `to`, `set` and `startTogether` changed as [the list](jsdoc-rule-plan.md#the-owners-list) says, and nothing else in `spring.ts`. The tables above have the new sentences.

- **Witness 3:** the probe's row of the second example has the new one, copied by a script. No spring has an `Animation` inside the callback, each has one after it, and the three settle at 1, -0.5 and -0.5. The 7 rows pass in Chromium.
- **Witnesses 4 and 5** ran again, with the results that _The witnesses_ gives. The hover shows the text of `@param callback` whole. The program is also the same as at `0687e3a42`, before these changes.
- **The probe of `finished`** didn't run again, as the plan says.
- **The sentence on playing a paused `Animation` again** came after these, and only it changed in `spring.ts`. Witnesses 4 and 5 ran again with the same results. A scratch row in Chromium paused a spring in the middle of its motion and at its end. In both, `finished` was pending after 100 ms and resolved after `play()`. From the end, `play()` starts the motion again at a `currentTime` of 0.
