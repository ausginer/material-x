# The button family's press on the runtime spring — plan

**Status: decided as [`repo:RD-156`](../decisions/RD-156.md). The owner answered the plan's question, [Q1](#the-owners-questions), on 2026-12-10 with (a). The work below is ready for an implementer, with no question open.** Written by the architect on 2026-12-10, on the coordinator's task for #522, on `material-x/spring-press-1` from `origin/main` at `f5b0ee879`. This is unit S2 of the [spring motion plan](../spring-motion-1/spring-motion-plan.md), and `RD-156` applies [`repo:RD-107`](../decisions/RD-107.md) points 3 and 4 to the button family. Where `RD-156` and this plan differ, the decision governs. Size: large. It changes material-x's button family, both button groups and the split button, in sheets, token modules and behaviour.

## Input

- **#522:** the press of `mx-button`, `mx-icon-button`, the split button and both button groups moves onto the runtime spring of `@ydinjs/core`, so a press released mid-flight keeps its position and velocity.
- **Unit S1,** #524 on `main`: `@ydinjs/core/utils/spring.js` with `Spring` and `springTransition`, and the derived table (`repo:RD-106`, `RD-107` points 1, 2 and 5). The spring motion plan's section _S2 and S3: what their plans decide_ holds the architect's recommendations for this plan. This plan follows them, except where a reading below changed one.
- **Reduced motion:** [`repo:RD-148`](../decisions/RD-148.md) on `main`, and [`repo:RD-153`](../decisions/RD-153.md), read on `material-x/doc-motion-1` at `7416d7088`, for #671.
- **Work in flight on the same files:** #684, for #675, and #671. The section [Work in flight](#work-in-flight) says how they fit.

## Readings

All at `f5b0ee879`, in slot h, with Playwright 1.65.0.

- **The tokens,** from tproc's store: `md.comp.button.<size>.pressed.container.corner-size.motion.spring.{stiffness,damping}`, the same for `md.comp.icon-button.<size>` and for the sets without a size, and `md.comp.button-group.standard.<size>.pressed.item.width.motion.spring.{stiffness,dampening}`. Each references `md.sys.motion.spring.fast.spatial.*` and resolves to stiffness 800 and damping 0.6. The split button and the connected group name no spring.
- **The compiled sheets,** with `just debug` of every module in `button/styles/*/` and `button-group/styles/*/`. These rules set a corner or a padding under `:active`:
  - `button/styles/default`: `--_container-shape: 8px`;
  - `button/styles/size` and `button/styles/icon`: `--_container-shape` 12px for `medium` and 16px for `large` and `xlarge`;
  - `button/styles/split`: `--_inner-corner-corner-size` per size on both parts, and the parts' outer `--_container-shape`, round or square;
  - `button-group/styles/connected`: `--_inner-corner-corner-size` per size, and `--_inner-corner` for a pressed or checked member;
  - `button-group/styles/standard`: `--_interaction-direction-leading` and `-trailing`, with the neighbours' `group-before-pressed` and `group-after-pressed` states, which `button-group.ts` sets on `pointerdown` and clears on `pointerup` and `pointercancel`.

  The other `:active` rules set colours, and the elevated button's `--_container-elevation`, which has no transition. `.host` transitions `border-radius`, `background-color`, `color` and `padding-inline`, and `.icon::slotted(*)` transitions `color`, all on `expressive.fast-spatial` through `--md-button-press-duration` and `--md-button-press-easing`. The split button's `.tail` declares a transition of `border-radius` on the part's host, whose `display` is `contents`, and `.arrow` one of `transform`, both on `standard.fast-spatial`.

- **The press's sources today.** The ripple, `core/animations/ripple/ripple.ts`, tracks a press: a primary pointer with its primary button, a touch after a delay of 150 ms, an end at `pointerleave` for a mouse, `click`, `pointercancel` or `contextmenu`, and nothing under forced colours. The shape follows `:active` instead. `split-button.spec.browser.test.ts`'s pressed rows hold a press off the part and read the pressed corners there.
- **[`press-channel.browser.test.ts`](probes/press-channel.browser.test.ts)** ([transcript](checks/press-channel.txt)), on a plain host with a shadow tree. The press value is a registered `<number>` that a Web Animation moves on the host, and the radius is drawn inside the shadow tree.
  - **P1, a transition of the radius beside the press value.** Seeking the press to 0.5 draws 10px where the mix gives 7px, in Chromium and WebKit, which start a transition of the radius at the change. Firefox draws 7px and starts none.
  - **P2, a change of selection under that transition, then a press.** In all three engines the radius stays at the transition's 20px whatever the press value is, 0, 0.5 or 1.
  - **P3 and P4, the transition on a registered `<length>` that holds the resting value, and none on the radius.** In all three engines the radius is the mix of the transition's value and the press value, in either order: 20, 12 and 4px in P3, and 9.5 and 15px in P4, as the formula gives.
  - **P5, the keys.** `Space` held makes a `<button>` `:active` in Chromium and WebKit and not in Firefox, and its shadow host is `:active` in none. `Enter` makes nothing `:active`, and neither key makes a link `:active`.
- **[`press-host.browser.test.ts`](probes/press-host.browser.test.ts)** ([transcript](checks/press-host.txt)), on `mx-button-group` and `mx-button`:
  - **Q1, a standard group under a real pointer press.** The pressed middle member is `:active`, its host computes `padding-inline-start: 18.4px`, and its `.host` keeps 16px. The three members' widths are the same pressed and at rest, in all three engines. The group sets `padding-inline` on the member's host, whose `display` is `contents`, so the group's interaction draws nothing. No row reads a width: `button-group.browser.test.ts` reads only the neighbours' states. `button-group/spec-consistency.md` marks the interaction as consistent.
  - **Q2, an animation on a `display: contents` host.** A registered `<number>` that a Web Animation moves on an `mx-button` host reaches its `.host`, paused and seeked and while it plays, in all three engines.
- **The build renames the private custom properties** of the sheets, and of every `.ts` module in a whole quoted string, from one list that the sheets give (`vite-custom-element-assets`, `css/css.ts` and `index.ts`'s production `transform`). `elevation.runtime.ts` registers `--_level` that way.
- **The spring** (S1's [readings](../spring-motion-1/checks/spring-readings.txt)): the fast spatial spring settles in 348 ms and peaks at 1.0948 at 139 ms. A press released at 100 ms is at 1.0111, moving at +4.988 per second. For a small `mx-button`, the corner is 20px at rest and 8px pressed, so it peaks at 6.86px, and on release it swings to 21.1px, which draws as the full shape.

## The design

`RD-156` states it. In short:

- each button has a press value on its host, 0 to 1, that `Spring` moves from the button's own press: a pointer, a touch after the ripple's delay, `Space` held (property 3);
- each corner and inline padding that a press changes is `rest + (pressed − rest) × press`, and every `:active` rule of a corner or a padding becomes a pressed value that applies at rest too (property 4);
- the resting values are registered `<length>`s, with the CSS transitions that the geometry has today. The geometry itself has none (property 6);
- in a standard group, the group's tokens give the member's spring, the neighbours narrow on springs started with the member's, and the padding reaches the `.host` (property 5);
- the colours take the fast effects row, and the two public timing properties go (properties 7 and 9).

## Rows and witnesses

The rows name no engine. A row controls time by pausing the press value's `Animation` and setting its `currentTime`, and it never waits on the clock. A timer, such as the touch delay, is controlled rather than awaited. The oracle is `RD-106` point 1's closed form, written in the test with stiffness 800 and damping 0.6, and the token values that the spec rows already resolve. A row reads the press value's animation from the host's `getAnimations()` after the call that made it, as `Spring`'s JSDoc says. A helper that awaits an animation's `finished` treats the rejection of a replaced one as settled (`RD-106`, dated 2026-12-09).

| # | Property | Row | Witness |
| --- | --- | --- | --- |
| S2-1 | `RD-156` 4: the end values | The existing pressed rows of `button.spec`, `split-button.spec` (the press held off the part included), `button-group.spec` (pressed and selected-and-pressed inner corners) and `button-group-rtl.spec` pass unchanged, each after the press settles. A new row per element of property 1, at each size, reads each corner at press values 0 and 1, seeked, against the tokens' resting and pressed values. | The pressed value of one rule left out: that rule's rows fail. |
| S2-2 | `RD-156` 2 and 4: the course | A real pointer press on an `mx-button` and an `mx-icon-button`. Seeked to 139 ms, the press value is 1.0948 within S1's sampling bound, and each corner is the mix at that value within 0.5px. At 50 and 250 ms too. | A linear press value, or a transition of `border-radius` kept beside it, fails. |
| S2-3 | `RD-156` 2: a release mid-flight | Pressed, seeked to 100 ms, released: the new animation starts at 1.0111, moving at +4.988 per second within S1's bound, and the corner is continuous across the release. | A release by `set(0)`, by reversed playback, or by a restart at rest fails. |
| S2-4 | `RD-156` 3: a pointer held off the button | A real press moved off the button keeps the press value going to 1. A release off the button ends it. | A press that ends at `pointerleave` fails. |
| S2-5 | `RD-156` 3: keys | `Space` held on a focused `mx-button`, `mx-icon-button`, `mx-switch-button` and a split button's part: the press value goes to 1, and to 0 at `keyup` and at a loss of focus while held. On `mx-link-button`, `Space` and `Enter` press nothing. On `mx-button`, `Enter` presses nothing. | No keyboard source fails. A source on `Enter` fails. |
| S2-6 | `RD-156` 3: a touch | A touch held past the delay starts the press at the delay. A touch released before it shows no change of shape. A touch that the browser cancels ends the press as a release does. These rows follow Q1's answer, (a). | A touch press that starts at `pointerdown` fails. |
| S2-7 | `RD-156` 3: disabled and disconnected | A pointer or `Space` on a disabled button leaves the press value at 0 (#167's rows still pass). A button disabled while pressed, by its own attribute, its group's and a fieldset's, goes back to 0. A button removed while pressed and connected again is at 0, with no running animation. | A press that ignores `disabled` fails. |
| S2-8 | `RD-156` 3: forced colours | Under forced colours, a pointer press moves the press value and the ripple draws nothing. The row emulates forced colours, as #656's rows do. | A press source that returns under forced colours, as the ripple's does, fails. |
| S2-9 | `RD-156` 6: a press and a change of selection | An `mx-switch-button` and a connected group's member, pressed and seeked to 100 ms, then their selection changed: the resting value's transition is running, and the corner is the mix of its seeked value and the seeked press value within 0.5px. The geometry has no CSS transition. The same for the split button's trailing part when it opens. | A transition of `border-radius` kept beside the press value fails. |
| S2-10 | `RD-156` 5: a standard group's width | A real press on each member of a group of three at one size, settled: the pressed member's inline padding is the space × 1.15 on each side that has a neighbour, the neighbours' facing paddings are the space × 0.85, and the other paddings are unchanged. Seeked from rest at 50, 139 and 250 ms, and after a release at 100 ms, the group's width is its resting width within 0.5px. The same with `Space`. `--md-button-group-interaction-width-multiplier` changes the factor. | The padding set on the member's host, as today, fails the settled row. Neighbours on states without a spring fail the width row. |
| S2-11 | `RD-156` 2: the group's spring | In a standard group, a private stiffness that the group's sheet gives changes the member's press duration to the reading for that stiffness. In a connected group, the button's own does. | A member that reads the button's token in a standard group fails. |
| S2-12 | `RD-156` 8: reduced motion | Under `prefers-reduced-motion: reduce`, stubbed as S1's R8 stubs it, a press sets the value to 1 at once and leaves no running animation. `reduced-motion.browser.test.ts` reads the resting values' transitions at `0s` and the colours' at their duration, with the preference. | `Spring` ignoring the preference fails, as in S1. A resting value's transition that the build doesn't multiply fails. |
| S2-13 | `RD-156` 7: colours | The colour transitions of `.host` and of the slotted icon take the table's `expressive.fast-effects` easing and duration, read from the table. | The spatial row fails. |
| S2-14 | `RD-156` 2 and 6: names | A node row reads the built package: each name that the runtime module registers is the renamed name that the sheets use for it. `private-properties.browser.test.ts` passes with no new exception. | A name written outside a whole string literal fails the node row. |
| S2-15 | `RD-156` 9: the public surface | `custom-elements.json` and the published types name no `--md-button-press-duration` or `--md-button-press-easing`. | — |

**Existing rows whose expectations change, with the reason in the report:**

- `reduced-motion.browser.test.ts`: the button's `border-radius` and `padding-inline` transitions become the resting values', and the `--md-button-press-duration` override row goes with the property. `RD-148` asks for one override row per element that has one, and the buttons then have none.
- Every row that reads the button's colour timing, which becomes the effects row.
- `button-group.browser.test.ts`'s rows that read the `group-before-pressed` and `group-after-pressed` states, if the states go. S2-10 replaces them.

**Witnesses for the implementer's report, in Chromium.** Each is the row's witness above, and the report names the rows that each fails. S2-8 and S2-12 emulate a media feature, so they run where #656's rule runs them.

## Work

1. **The press.** A material-x module that tracks a button's press as `RD-156` property 3 says, and moves the host's press value with `Spring`. `useButtonBehavior` attaches it, so every element of property 1 has it. It tells the member's group when a press starts and ends, through the receiver that `groupMembers` holds. Its touch delay is the ripple's constant, shared. The ripple's own state machine is unchanged.
2. **The registrations,** in a runtime module beside `elevation.runtime.ts`: the press value as a `<number>`, and the resting corner and padding values as `<length>`s, all inheriting, with whole string literals for names.
3. **The sheets and tokens.** The pressed values of the readings' rules become declarations that apply at rest, under the private names the implementer chooses, in the button's default, size, shape and icon token modules, the split button's, and both groups'. `.host` draws each corner and each inline padding as the mix, and its transition list holds the colours on the effects row and the resting values on the spatial row. `border-radius` and `padding-inline` have no transition. The private stiffness and damping come from the tokens of `RD-156` property 2. The split button's `.tail` transition is read: if it animates nothing, it goes. The chevron's stays.
4. **The standard group.** The member's `.host` draws the interaction's padding from private factors that the group's sheet gives, and `button-group.ts` moves each neighbour's press value with a `Spring` when a member's press starts and ends. Its own `pointerdown`, `pointerup` and `pointercancel` listeners go.
5. **The public surface:** `RD-156` property 9, with `custom-elements.json` regenerated. `button/spec-consistency.md` and `button-group/spec-consistency.md` describe the press as it is, and the group's document no longer marks an interaction that drew nothing as consistent.
6. **The rows** of the table above.
7. **The report,** in this directory: the witnesses and the rows they fail, the size readings, the existing rows whose expectations changed and why, and `verify`'s state on the head.
8. **`RD-156`'s status sentence,** once the pull request has its number. The pull request says `Closes #522` and `Refs #520`.

## Size

No ceiling applies before the first publication (`repo:RD-24`). The report gives Brotli for each row of the button family, both groups and `complete`, against the base on the same build, with control rows that the unit doesn't touch: `badge/badge`, `card/card` and `list/list`. S1's [size report](../spring-motion-1/checks/size-report.md) has the last readings: `button/button` 5520 B, `button/split-button` 8577 B, `complete` 41255 B.

Expected growth: `Spring` and its solver, about 1 kB, which no material-x runtime entry imports today; the press module; the registrations; the mixes; and the effects easing. **The bound for this unit:** no row grows by more than 3000 B. Beyond it, the implementer stops and reports each row's composition.

## Stopping conditions

The implementer stops and returns to the architect when:

- a visual baseline changes. The rows capture settled states, and their end values don't change;
- a pressed value can't be declared at rest, for a rule whose value depends on `:active` in a way the mix can't state;
- a resting value's transition doesn't run on `.host`, for a value that the host gives through inheritance, in an engine;
- the group's width moves by more than 0.5px during a press from rest;
- a store update makes the button's, the icon button's and the group's spring tokens differ;
- a row needs an engine condition, other than #656's rule for emulated media features;
- an existing row fails for a reason other than those this plan lists;
- a row grows by more than 3000 B;
- #684 or #671 lands with a change to a pressed value or a transition that this plan names, rather than only beside it.

## Work in flight

- **#684, for #675,** adds `--_press-layer-opacity` and a rule for the press wave's opacity to `button/styles/default/main.styles.css`, and a `press-layer.opacity` token to each colour set's module. The wave's opacity isn't a geometry and has no transition, so the two units change neighbouring lines and not the same values. Whichever lands second merges the other's lines. The wave keeps #684's opacity.
- **#671, `RD-153`,** moves the multiplier's rule to a document sheet and the indicators' own rules to style queries. This unit adds no reduced-motion rule and reads no `--_motion`. Its resting values' transitions are multiplied by the build under `RD-148` or `RD-153` alike, so the two land in either order. `RD-153` property 6's exception for `--_motion` in #624's check doesn't concern this unit's names, which the host declares.

## Left for S3, the switch handle (#523)

- **The press module** tracks any element's press, with `Space` held. The switch keys its handle's pressed size on `:active` and on `CheckableCore`'s `pressed` state. S3 decides whether the handle's size takes this module and a press value.
- **A typed resting value under a runtime value** is the pattern of `RD-156` property 6. S3 can use it if the handle's position stays a transition of the selection and its size moves with a press.
- **Whether the handle's position is a runtime value,** for a selection toggled mid-flight, stays S3's question, as the spring motion plan says. `md.comp.switch` names no spring, so the system fast spatial spring governs it (`RD-107` point 4).

**Outside #520's units:** `mx-list-button-item` and `mx-list-link-item` change their corners on `:active` with a transition, `--md-list-item-press-duration` and `-easing`. `RD-107` point 3 applies to that press too, and no unit of #520 covers it. This plan proposes it as a work item to the coordinator.

## Not read

- **A real touch screen,** and a scroll that starts on a button, in any engine. The touch rows control the delay's timer.
- **Safari** on macOS and iOS.
- **Each pressed value's mix in the compiled sheets.** The readings list the rules. The implementer reads each against S2-1.
- **The split button's `.tail` transition,** whether it animates anything.

## The owner's questions

**Q1: when does a touch start a press?** A touch is the case where the press and a scroll begin the same way, and the ripple waits 150 ms to tell them apart. `RD-156` property 3 states (a).

- **(a) After the ripple's touch delay of 150 ms, or at the release if that comes first, as the press wave starts.** A scroll that starts on a button doesn't change its shape, and the wave and the shape start together. A tap shorter than 150 ms shows the wave and no change of shape. A touch held longer is released mid-flight as a mouse press is.
- **(b) At `pointerdown`.** Every tap changes the shape and is released mid-flight. A scroll that starts on a button changes its shape until the browser cancels the pointer, tens of milliseconds later, and then the shape springs back.
- **(c) As (a), and a press that starts at the release lasts the ripple's minimum of 225 ms before it ends.** Every tap changes the shape. A short tap's release then isn't the user's release.
- **Recommendation: (a).** It keeps one press for the wave and the shape, and it changes no shape during a scroll. It costs the change of shape on short taps, which (c) adds back if the owner, on a device, finds short taps flat. (b) makes every scroll that starts on a button change its shape.

**Answered on 2026-12-10 by the owner, (a),** relayed by the coordinator, and recorded by the architect the same day. A touch starts the press after the ripple's delay of 150 ms, or at the release if that comes first, as `RD-156` property 3 and row S2-6 state. Nothing else in the plan changes.
