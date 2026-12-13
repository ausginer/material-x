# The switch handle on spring motion — plan

**Status: decided as [`repo:RD-165`](../decisions/RD-165.md), with no question open. The work below is ready for an implementer, once #686's implementation is pushed (_Order_).** Written by the architect on 2026-12-12, on the coordinator's task for #523, on `material-x/spring-switch-1` from `material-x/spring-list-press-1` at `89ffa2891`. This is unit S3 of the [spring motion plan](../spring-motion-1/spring-motion-plan.md), the last unit of #520. Where `RD-165` and this plan differ, the decision governs. Size: medium. It changes `mx-switch`'s sheet, tokens and behaviour, `CheckableCore`, and the shared press module.

## Input

- **#523:** the switch's handle moves on the Material spring tokens. The spring motion plan left one question to this unit: whether the handle's place is a runtime value, for a selection toggled mid-flight.
- **#686's plan,** [`spring-list-press-plan.md`](../spring-list-press-1/spring-list-press-plan.md), section _Left for #523_, and [`repo:RD-164`](../decisions/RD-164.md). Its unit moves #698's press module into `packages/material-x/src/core/animations/press/`, where its runtime module registers `--_press` (`RD-164` property 8). Mx Implementer is implementing it in slot c.
- **[`repo:RD-156`](../decisions/RD-156.md),** the button family's press, and the owner's answer (a) to its question on touch.

## Order

**This unit stacks on #686** ([Stacks](../../.agents/docs/agent-workflow.md#stacks)). It needs the press module in `src/core/` and the shared registration of `--_press`, which #686's implementation delivers, and it changes that module.

- **The branch is `material-x/spring-switch-1`,** from `material-x/spring-list-press-1` at `89ffa2891`, which holds `RD-164` and #686's plan and no implementation yet. The implementer is **Mx Implementer B, in slot b.**
- **The implementation starts once #686's implementation is pushed** to `material-x/spring-list-press-1`: the implementer merges `origin/material-x/spring-list-press-1` into this branch first, and again whenever it moves. If #686 has merged by then, the implementer merges `origin/main` instead.
- **The pull request's base** is `material-x/spring-list-press-1` while #686 is open, and `main` after it merges. It says `Closes #523` and `Closes #520`, because it is #520's last unit. GitHub closes them when it merges into `main`.

## Readings

All at `89ffa2891`, which is `origin/main` at `f59553231` with #686's records.

- **The tokens,** from tproc's store: `md.comp.switch.unselected.handle.width` and `.height` 16px, `with-icon.handle.*` 24px, `selected.handle.*` 24px, `pressed.handle.*` 28px. No `md.comp.switch` token names a spring. `md.sys.motion.spring.fast.spatial.stiffness` and `.damping` are 800 and 0.6 in the expressive scheme.
- **[The compiled sheet](checks/switch-sheet.txt),** with `just debug`:
  - `:host` sets `--_rest-inline-size` and `--_rest-block-size` to the unselected size, and to the icon's size while `unselected-icon` has content. `:host(:state(checked))` sets the drawn size to the selected size. `:host(:active:not(:disabled))` and `:host(:state(pressed):not(:disabled))` set it to the pressed size, beside the pressed colours;
  - `.handle` transitions `inset-inline-start`, its place from `--_centre`, and `.handle::before` transitions `inline-size` and `block-size`, all on `--_handle-duration` and `--_handle-easing`, the table's `expressive.fast-spatial` row, 348 ms;
  - the handle is centred in `.handle`, whose size is the state layer's, so its size doesn't move its centre.
- **The switch's script:** `useCheckableBehavior` tracks `Space` held on the host: `keydown` sets `:state(pressed)`, and `keyup`, `blur` and disabling clear it. Its activator is a `<button>` with `tabindex="-1"` and `aria-hidden`, drawn over the host and its press target, and disabled with the switch. The host has the focus, so the activator never receives a key. `Enter` activates at its `keydown`.
- **The press module,** at `f59553231` still `src/button/press.ts`: `usePress(host, target, isDisabled, onChange?)` returns `{ end }`, and adds its keyboard source only when `target` is an `HTMLButtonElement`, listening on `target`.
- **The rows today:**
  - `tests/switch/switch-motion.browser.test.ts` reads the handle's transitions: three on a change of `checked`, place and two sizes, and two on a press, the sizes, each on the fast spatial duration. Under reduced motion, none;
  - `tests/switch/switch.spec.browser.test.ts`'s _motion contract_ reads `.handle`'s easing and duration;
  - `tests/switch/switch.browser.test.ts` reads `:state(pressed)` under `Space`, and that a switch disabled while `Space` is held is neither pressed nor draws a pressed handle;
  - `tests/reduced-motion.browser.test.ts`'s case `mx-switch` expects `inset-inline-start`.
- **The spring's extent:** `RD-164`'s [reading](../spring-list-press-1/checks/press-extent.txt). The press value stays between −0.104 and 1.105 over a press, its release at any time and a second press.

## The design

`RD-165` states it. In short:

- each switch has the shared press value, moved by the press module from a pointer on its activator, a touch after the ripple's delay, and `CheckableCore`'s `Space` hold (properties 2 and 3);
- the handle's inline and block size are `rest + (pressed − rest) × press`, and the pressed rules keep only their colours (property 4);
- the resting sizes are registered `<length>`s with the transitions the size has today, and the drawn size has none (property 5);
- the place stays a CSS transition of `checked` (property 6).

## Rows and witnesses

The rows name no engine. A row controls time by pausing the press value's `Animation` and setting its `currentTime`, and it never waits on the clock. A timer, such as the touch delay, is controlled rather than awaited. The oracle is `RD-106` point 1's closed form, written in the test with stiffness 800 and damping 0.6, and the token values that the spec rows resolve. A row reads the press value's animation from the host's `getAnimations()` after the call that made it. A row that reads the size reads the resting sizes' computed values at that moment and uses them in the mix. "The handle's size" is `.handle::before`'s `inline-size` and `block-size`.

| # | Property | Row | Witness |
| --- | --- | --- | --- |
| W-1 | `RD-165` 4: the end values | Unselected, unselected with an icon, and selected, each with a real pointer press held: at press values 0 and 1, seeked, the handle's size is the resting size and 28px. | The pressed size still keyed on `:active` and `:state(pressed)` fails at press value 0. |
| W-2 | `RD-165` 2 and 4: the course | A real pointer press. Seeked to 139 ms, the press value is 1.0948 within S1's sampling bound, and the handle's size is the mix at that value within 0.5px. At 50 and 250 ms too. Its centre doesn't move. | A linear press value, or the size's transition kept, fails. |
| W-3 | `RD-165` 3: a release mid-flight | Pressed, seeked to 100 ms, released: the new animation starts at 1.0111, moving at +4.988 per second within S1's bound. | A release by `set(0)`, by reversed playback, or by a restart at rest fails. |
| W-4 | `RD-165` 3: a pointer held off the switch | A real press moved off the switch keeps the press value going to 1. A release off the switch ends it. A press on the press target, 4px above the track, starts it. | A press that ends at `pointerleave` fails. |
| W-5 | `RD-165` 3: keys | `Space` held on the focused switch: the press value goes to 1, and to 0 at `keyup`, at a `blur` while held, and when the switch is disabled while held. The existing row on a switch disabled while `Space` is held passes. `Enter` presses nothing. | No keyboard source fails. The module's own source on the activator fails, because the activator never has the focus. |
| W-6 | `RD-165` 3: a touch | A touch held past the delay starts the press at the delay. A touch released before it starts and ends the press at once. A touch that the browser cancels during the delay presses nothing. | A touch press that starts at `pointerdown` fails. |
| W-7 | `RD-165` 3: disabled and disconnected | A pointer or `Space` on a disabled switch, by its own `disabled` and by a fieldset's, leaves the press value at 0. A switch disabled while a pointer presses it, by either, goes back to 0. A switch removed while pressed and connected again is at 0, with no running animation. | A press that ignores `disabled` fails. A press that ignores the fieldset fails its half. |
| W-8 | `RD-165` 3: forced colours | Under forced colours, a pointer press moves the press value. The row emulates forced colours, as #656's rows do. | A press source that stops under forced colours fails. |
| W-9 | `RD-165` 5 and 6: a press and a change of selection | A switch pressed and seeked to 100 ms, then `checked` set: the resting sizes' transitions and the place's transition are running, and the handle's size is the mix of the seeked resting size and the seeked press value within 0.5px. The handle's `inline-size` and `block-size` have no CSS transition. | The size's transition kept beside the press value fails. |
| W-10 | `RD-165` 2: the spring | The press value's animation lasts 348 ms, the reading for stiffness 800 and damping 0.6. A private stiffness given in the switch's sheet changes it to that stiffness's reading. | Another token for the spring fails. |
| W-11 | `RD-165` 6: the place | A change of `checked` moves the place by a CSS transition on the table's `expressive.fast-spatial` easing and duration, read from the table, and starts no animation of the press value. The existing _motion contract_ row passes. | A place moved by a `Spring` fails. |
| W-12 | `RD-165` 7: reduced motion | Under `prefers-reduced-motion: reduce`, stubbed as S1's R8 stubs it, a press sets the value to 1 at once and leaves no running animation. With the preference emulated, a change of `checked` runs no transition of the place or the resting sizes, #401's sequence included. | `Spring` ignoring the preference fails. A resting size's transition that the build doesn't multiply fails. |
| W-13 | `RD-165` 1 and 5: one registration, no press for the others | A node row reads the built package: each name that the switch's runtime module registers is the renamed name the sheet uses, and no name is registered by two modules. A browser row imports `mx-switch` alone in a fresh document, and with the button family and the list items, and neither throws. A press on `mx-checkbox` and on `mx-radio` starts no animation on its host. `private-properties.browser.test.ts` passes with no new exception. | A second registration fails the browser row. A press value given to `CheckableCore` for every control fails the checkbox's half. |
| W-14 | `RD-165` 3: the shared module | The button family's press rows, `tests/button/press*.test.ts`, and #686's list rows pass unchanged. | — |

**Existing rows whose expectations change, with the reason in the report:**

- `switch-motion.browser.test.ts`: a press runs no CSS transition of the handle, and W-2 and W-10 replace that row. A change of `checked` transitions the place and the resting sizes, on the elements where the implementer declares them. Under reduced motion, W-12 replaces the press row.
- Any row that reads the handle's `transition-property` on `.handle::before`.

**Witnesses for the implementer's report, in Chromium.** Each is the row's witness above, and the report names the rows that each fails. W-8 and W-12 emulate a media feature, so they run where #656's rule runs them.

## Work

1. **Merge #686's implementation** into this branch (_Order_).
2. **The shared press module** takes a keyboard source from its caller: a caller can hold and release it, and the press ends when the last source does. The source on a `<button>` target stays as it is, for the button family and the list items.
3. **`CheckableCore`** tells its caller when its `Space` hold starts and ends, the ends at `keyup`, `blur` and disabling included, and when the control is disabled. `mx-checkbox` and `mx-radio` take nothing from it, and their behaviour doesn't change.
4. **The switch's press.** `mx-switch` attaches the press module to its activator, with its disabled state, passes it `CheckableCore`'s `Space` hold, and ends the press when it is disabled. Its host sheet declares `--_press: 0`, and the private stiffness and damping from the system fast spatial tokens.
5. **The registrations** of the resting inline and block size, as `<length>`s that inherit, in a runtime module of the switch, with whole string literals for names that no other sheet of the package uses.
6. **The sheet.** The pressed rules keep their colours and lose the size. The pressed size is declared at rest. `.handle::before` draws each size as the mix, with no transition of `inline-size` or `block-size`. The resting sizes transition on the fast spatial row where they are declared. The place keeps its transition.
7. **The documentation:** the element's _Motion_ paragraph says that the handle grows with a press on Material's fast spatial spring and moves with the selection on its fast spatial motion, both at once under reduced motion. `custom-elements.json` is regenerated.
8. **The rows** of the table above.
9. **The report,** `report.md` in this directory: the witnesses and the rows they fail, the size readings, the existing rows whose expectations changed and why, and `verify`'s state on the head.
10. **`RD-165`'s status sentence,** once the pull request has its number.

## Size

No ceiling applies before the first publication (`repo:RD-24`). The report gives Brotli for `switch/switch`, `checkbox/checkbox`, `radio/radio`, `button/button`, `list/list-button-item` and `complete`, against the base on the same build, which is this branch after step 1, with the control rows `badge/badge`, `card/card` and `list/list`.

Expected growth: `switch/switch` gains `Spring` and its solver, the press module, the registrations and the mixes, about what a button row gained in #698, 1.4 kB. `complete` gains the switch's registrations and mixes. **The bound for this unit:** `switch/switch` grows by no more than 2500 B, `complete` by no more than 600 B, and `checkbox/checkbox`, `radio/radio`, `button/button` and `list/list-button-item` by no more than 100 B each. Beyond a bound, the implementer stops and reports each row's composition.

## Stopping conditions

The implementer stops and returns to the architect when:

- #686's implementation, once merged here, doesn't give the press module in `src/core/` with `--_press` registered there, as `RD-164` property 8 says;
- a visual baseline changes;
- a resting size's transition doesn't run, in an engine;
- the handle's centre moves during a press by more than 0.5px;
- `mx-checkbox` or `mx-radio` changes in any row;
- a store update gives `md.comp.switch` a spring token, or changes the system fast spatial spring;
- a row needs an engine condition, other than #656's rule for emulated media features;
- an existing row fails for a reason other than those this plan lists;
- a row grows beyond its bound.

## Not read

- **A real touch screen,** and a scroll that starts on a switch, in any engine. W-6 controls the delay's timer.
- **Safari** on macOS and iOS.
- **The compiled sheets of `mx-checkbox` and `mx-radio`,** which this unit doesn't change.

## The owner's questions

None. The handle's place follows `RD-107` point 3 and its _Rejected_, the touch delay follows the owner's answer to `RD-156`'s question, and the rest follows `RD-156` and `RD-164`.
