# Loading and progress indicators — plan

**Status: planned on 2026-11-30; the owner answered its five questions on 2026-12-01, and unit 1 is implemented by #392.** Written by an architect on the coordinator's task for the epic [#368](https://github.com/ausginer/material-x/issues/368), on `material-x/loading-indicator-1` after it merged `origin/main` at `f343b7ba7`. The epic's split and the owner's rulings of 2026-11-30 are [`repo:RD-82`](../decisions/RD-82.md). The loading indicator's drawing and motion are [`repo:RD-83`](../decisions/RD-83.md). Both were decided on this branch. The owner's answers to Q1 and Q3 are [`repo:RD-84`](../decisions/RD-84.md), for the three elements. On 2026-12-01 he also overruled `LI-D3`'s omission of the scale pulse, and `RD-83` is amended for it and for Q2. The labels `IN-…` and `LI-…` are local to this plan.

**What this plan covers:** the epic's split into M3's components and their units ([The epic](#the-epic)), and the first unit, `mx-loading-indicator`, far enough for an implementer ([Unit 1](#unit-1-mx-loading-indicator)). Each progress indicator unit has its own plan, which starts from `RD-82` and the [progress indicators' research](../progress-indicator-1/progress-indicator-research.md).

## The answer in short

- **Three elements, named as M3 names the components** (`IN-D1`): `mx-loading-indicator`, `mx-linear-progress-indicator` and `mx-circular-progress-indicator`. Each is a host box. Each is one unit with its own branch and pull request.
- **The owner's rulings of 2026-11-30 are the epic's rules** (`IN-D2`): Compose is the base where the sources differ, linear indeterminate has Compose's timings, the wave has the tokens' sizes, and circular indeterminate is MDC-Android's `retreat`.
- **Both token blockers are gone.** The store has `md.comp.loading-indicator` and the three current `md.comp.progress-indicator*` sets since #340 (`repo:RD-69`), which also settled the `goog.ref.brand-color.*` references that #335 was about. No unit waits on tproc.
- **The loading indicator is the research's `clip-path` prototype, made production code** (`LI-D2`, `LI-D3`): seven shapes as `polygon()` keyframes generated at build time from radial samples, a tick of 4666 ms / 7 on `expressive.fast-spatial`'s curve, the spec video's scale pulse, and 4666 ms as an internal token. No `Morph` port and no script. _(The pulse was added on 2026-12-01, on the owner's word.)_
- **No shared geometry module.** With no `Morph` port, the loading indicator's shapes and the circular wave share no code worth a module. Each component's geometry is build-time code beside its styles (`LI-D2`).
- **The owner answered (a) to the four questions** on 2026-12-01: under reduced motion only the motion that shows activity stays; each indicator is a `progressbar` that the consumer names (`RD-84`); there is no determinate loading indicator (`RD-83`); and the order is loading, linear, circular.

## Inputs

The two researches with their probes and the owner's rulings: [loading indicator](loading-indicator-research.md), [progress indicators](../progress-indicator-1/progress-indicator-research.md). `repo:RD-13`, `RD-20`, `RD-24`, `RD-69`, `RD-71`, `RD-75`, `RD-79`, `RD-81`; `architecture.md` §Components and §Core runtime; `CONTRIBUTING.md` Part I (_Language and platform_, _CSS_) and Part II §4 and §15; `test-architecture.md` §Engines in development and in review; `attribute-vs-state-styling.md` §Public Attributes. In material-x: `divider/`, a host box with tokens and no behavior; `text-field/styles/default/tokens.ts`, whose `SPECIAL_FILLED_TOKENS` is the owner's precedent for an internal token; `tests/browser.ts`'s `settleAnimations`, which skips infinite animations. The token sets `md.comp.loading-indicator`, `md.comp.progress-indicator`, `.linear` and `.circular`, read through the store's reader on 2026-11-30.

## The epic

### IN-D1 — Three elements, named by M3

| Element | M3's component | Forms | Token sets |
| --- | --- | --- | --- |
| `mx-loading-indicator` | Loading indicator | indeterminate; uncontained and contained | `md.comp.loading-indicator` |
| `mx-linear-progress-indicator` | Linear progress indicator | determinate and indeterminate; flat and wavy | `md.comp.progress-indicator`, `md.comp.progress-indicator.linear` |
| `mx-circular-progress-indicator` | Circular progress indicator | determinate and indeterminate; flat and wavy | `md.comp.progress-indicator`, `md.comp.progress-indicator.circular` |

- **Linear and circular are two elements, not one element with a `circular` attribute.** They have different anatomies, different token sets, different sizes and different motion. One element would carry both drawings in every page that uses one. M3 lists them as two types, and Compose and material-web have one component each.
- **Each is a host box** (`RD-81`). No native element has the behavior: `<progress>` can't hold the parts, and its `progressbar` semantics come from the internals' role as well. The host is the box and carries the role.
- **The deprecated sets stay out:** `md.comp.linear-progress-indicator`, `md.comp.circular-progress-indicator`, every `thick` token, and `md.comp.loading-indicator.container.color`.
- **Boolean and enumerated attributes follow `RD-71`.** The loading indicator's `contained` and a progress indicator's wavy shape are each one condition, on or off, so each is one boolean. A progress indicator's determinate and indeterminate forms are read from whether it has a value, as a native `<progress>` does. The progress units' plans decide that surface.

### IN-D2 — The owner's rulings are the epic's rules

Recorded in `RD-82` from the researches' sections _The owner's rulings, 2026-11-30_:

1. **Where the sources differ, Compose is the base.** So the wave travels one wavelength per second, the wave flattens at progress ≤ 0.1 and ≥ 0.95, the flat circular indicator's indeterminate track is transparent and the wavy one's is visible, and the caps and the gap are Compose's.
2. **Linear indeterminate has Compose's timings,** not the spec video's.
3. **The wave has the tokens' sizes:** 40dp and 20dp long, 3dp high on the linear indicator; 15dp and 1.6dp on the circular one.
4. **Circular indeterminate is MDC-Android's `retreat`,** an exception to 1.
5. **The loading indicator's tick is 4666 ms / 7,** on `expressive.fast-spatial`'s or `expressive.slow-spatial`'s curve; 4666 ms is an internal token, as `SPECIAL_FILLED_TOKENS` is. Its fidelity work has stopped. `LI-D3` chooses the curve.

**What each progress unit's plan owes**, because the researches leave it open and this plan doesn't decide it:

- **No CSS `d`, and no typed arithmetic, without a Baseline check.** CSS `d` isn't in WebKit (bug 234227), so it isn't Baseline, and `RD-20` property 2 allows it only with a fallback in each engine. The progress prototype's `px / px` inside `cos()` was read only in Chromium. Each plan reads, in the three engines, the carrier it chooses for the wave and its amplitude change. The circular wave's candidates are the research's: `clip-path` on an HTML element, as the loading indicator has it, SMIL, or a wave that is always drawn and only scaled.
- **The geometry stays an approximation.** The circular wave is the research's cosine star, `r − A(1 − cos Nθ)`, and not a port of `RoundedPolygon.star` and `Morph`, for the reason in `LI-D2`.
- **Determinate's surface:** the attribute for the value, its range, the handoff from indeterminate to determinate, and whether a change of value is animated by default (the progress research's open question 9).
- **Reduced motion and accessibility** follow the owner's answers to Q1 and Q3, which name each component.

### IN-D3 — Units

1. **`mx-loading-indicator`,** on this branch: [Unit 1](#unit-1-mx-loading-indicator).
2. **`mx-linear-progress-indicator`,** determinate and indeterminate, flat and wavy, with the stop indicator. A plan comes first.
3. **`mx-circular-progress-indicator`,** determinate and indeterminate, flat and wavy. A plan comes first, with the WebKit carrier probe of `IN-D2`. If no carrier holds in WebKit, that plan can split the wavy shape into a unit of its own.
4. **A documentation unit after each merge,** or one for several, with its own pull request: `architecture.md`'s list of host boxes, `accessibility.md`'s section, and the README's list ([one pull request per unit](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit)).

**Each progress indicator unit is one unit with both forms and both shapes,** because the wavy shape is an attribute of the same element and its gap, caps and track are the flat shape's. A progress unit's plan may split it if its probes show a risk that only one shape carries.

**Sharing between the two progress indicators** is the progress plans' to decide: a shared core class, the common set's token package, and the amplitude ramp. What isn't universal goes in material-x's `src/core/` when a second user exists (`RD-75`).

**The order is the owner's** (Q4). This plan recommends 1, 2, 3.

## Unit 1: `mx-loading-indicator`

It implements `RD-83` and, for this element, `RD-84`. The owner's answers of 2026-12-01 are in each section, and the unit is ready for an implementer as written.

### LI-D1 — The element and its surface

- **A host box** (`IN-D1`). The host is the 48 × 48 container, the shadow tree holds the parts that draw the shape, and the host has no `.host` and no part `impl`. It takes no focus and fires no event.
- **One attribute: `contained`,** a boolean. Absent, the shape is drawn in `active-indicator.color` on no container. Present, the container is drawn in `contained.container.color` with `container.shape`, and the shape in `contained.active-indicator.color`. It sets `:state(contained)`, by `useAttributes` and `switchState` as `mx-divider` does.
- **CSS custom properties:** `--md-loading-indicator-color` and `--md-loading-indicator-container-color`, each overriding its token, as `mx-divider`'s two do. Size has no property: a page sets the element's `inline-size` and `block-size`, which beat `:host`, and the drawing scales with the box. The JSDoc says the box should be square.
- **No determinate form** (Q2 (a), `RD-83` property 1). A wait whose progress is known uses a progress indicator. Compose's `LoadingIndicator(progress)`, a shape that grows from a circle into SoftBurst, isn't the circular progress indicator, which is an arc that sweeps around a track.
- **Parts:** none is public. The drawing's elements are the implementer's.

**Not adopted:** an `mx-loading-indicator` that sizes itself from an attribute, such as `size="small"`. M3 gives one size, and a page's CSS on the element already sizes it.

### LI-D2 — The drawing

**Decision.** The shape is an element whose `clip-path` is a `polygon()` of 120 points, and its keyframes are the seven shapes. A build-time module generates them from Compose's `MaterialShapes.kt`, as the [prototype](probes/clip-path/geometry.ts) does: the same vertices, roundings, repetitions and transforms, corners rounded by circular arcs, each shape sampled as radii at 120 fixed angles around its centre, scaled by `calculateScaleFactor` so that no shape leaves the square at any rotation, and then by 38/48 for `active-indicator.size` in the container. Coordinates are percentages of the box, with one decimal place.

**Why:**

- **`polygon()` interpolates in every engine,** and a `cubic-bezier()` easing applies to it as written (the research's _Carriers considered_). It is Baseline, so `RD-20` needs no fallback.
- **The owner accepted the prototype's match,** a mean IoU of 0.96 on rest frames, and closed the fidelity work.
- **120 points at one decimal place** is the prototype's measured geometry, about 2.2 KB in Brotli for the seven shapes and the closing keyframe ([`checks/size.ts`](probes/checks/size.ts)).

**No `Morph` port** (the research's open question 5). `androidx.graphics.shapes`' `RoundedPolygon`, its cubics and `Morph`'s feature matching would make `clip-path: shape()` possible, with real curves in fewer bytes. Chrome's table lists `shape()` in Chrome 135, Safari 18.4 and Firefox 148 ([Chrome for Developers](https://developer.chrome.com/blog/css-shape)). Its gain is about 1 KB of Brotli at most (inferred from the table above, not measured), for a port of a geometry library that runs only at build time, after the owner has closed the fidelity work. A later unit can make it, and the element's surface doesn't change.

**Where the geometry lives** (open question 6): `packages/material-x/src/loading-indicator/styles/default/`, beside the `.css.ts` that imports it. It runs only at build time, and no entry exports it.

- **Not `@ydinjs/core`.** `RD-75` puts universal utilities in core. With no port, what this unit writes isn't `RoundedPolygon`: it is Material's seven shapes and a radial sampler that holds only for shapes that are star-shaped around their centre. As a core export it would be a public promise (`CONTRIBUTING.md` §4) for a simplification.
- **Not material-x's `src/core/`.** It has one user. The circular wave is a cosine star and needs neither the shapes nor the rounded corners. If a second user needs them, they move to `src/core/` then.

**Licence.** `MaterialShapes.kt` is Apache-2.0, as material-x is. The geometry module keeps a comment that names its source file in androidx and the copyright of _The Android Open Source Project_ under the Apache License 2.0, as section 4 of the licence asks of a derived work.

### LI-D3 — Motion

**Decision.** Four motions, each a CSS animation that repeats forever, with no script:

| Motion | Period | Timing |
| --- | --- | --- |
| Rotation, 360° clockwise | the rotation token, 4666 ms | linear |
| Turn, a further 90° per tick | 4 ticks | `expressive.fast-spatial`'s curve, per tick |
| Morph to the next shape | 7 ticks, one rotation | `expressive.fast-spatial`'s curve, per tick |
| Scale pulse | 1 tick | the spec video's measurement, as one `linear()` |

- **The tick is the rotation token divided by 7,** 666.6 ms, written as a division in the stylesheet so that there is one value. The shapes go SoftBurst, Cookie9Sided, Pentagon, Pill, Sunny, Cookie4Sided, Oval and back to SoftBurst.
- **The rotation and the turn add.** Whether they are two nested elements or one element with `animation-composition: add` is the implementer's, by bytes. `animation-composition` is Baseline 2023.
- **The internal tokens:** the loading indicator's token package appends `'rotation.duration': '4666ms'`, `'morph.easing': motionEffects['expressive.fast-spatial']` and `'pulse.scale': '1.04'` with `.append('default', …)`, as `SPECIAL_FILLED_TOKENS` does. Each has a comment that names its source: Compose's `GlobalRotationDurationMillis` and the spec video, which closes seven shapes in one rotation, for the duration; `RD-83` for the curve; the research's measurement of the spec video for the pulse. They render as private custom properties, with no public override. The token names are the implementer's, within the set's style.

**Why fast-spatial's curve.** The owner accepted either. fast-spatial's spring has Compose's damping ratio, 0.6, so its curve over the tick overshoots as Compose's spring does: a peak of 1.092 against 1.091, about 8° past each 90° turn, and an RMS error of 0.044 against 0.073 for slow-spatial's ([`checks/curve-fit.mjs`](probes/checks/curve-fit.mjs)). The overlay doesn't separate them: mean mismatch 3.09% against 2.93%. So the curve that keeps both implementations' bounce is chosen.

**The scale pulse** (the research's open questions 1 and 3; `RD-83` property 7). _Corrected 2026-12-01 on the owner's word: this paragraph said there was no pulse ([Revisions](#revisions))._ The owner: _"the pulse is mandatory, it's in the video, I added it on purpose."_ It is the prototype's, which matches the [measured table](loading-indicator-research.md#the-spec-video-measured) within 0.2 percentage points in Chromium:

- **The keyframes** go from `scale: 1` to `scale` at the `pulse.scale` token, 1.04. The first keyframe's timing function is one `linear()` that maps the time in the tick to the share of the peak, so the scale is 1 + share × 0.04.
- **The `linear()` is generated at build time,** as [`loading-indicator.css.ts`](probes/clip-path/loading-indicator.css.ts)'s `PULSE_EASING` does: a Catmull-Rom curve through the points below, sampled four times per segment, with each time as a percentage of the tick. The points are a constant of the generator, with a comment that names the research's table.

  | ms into the 666.7 ms tick | 0 | 44 | 77 | 110 | 177 | 211 | 244 | 277 | 327 | 377 | 411 | 610 | 644 | 666.7 |
  | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
  | share of the peak | 0 | 0.46 | 0.97 | 1 | 0.78 | 0.59 | 0.23 | −0.05 | −0.17 | −0.07 | 0 | 0 | −0.11 | 0 |

- **Its period is the tick,** and it starts with the turn and the morph. It is the shape's `scale`, about the shape's centre, so it composes with the rotation and the turn, which are `rotate`. A contained indicator's container doesn't pulse.
- **The curve stays fast-spatial's.** The owner, 2026-12-01: _"the curves don't differ much overall; the timing is what matters, and we settled that with the 4666 token."_

**The morph's overshoot.** With an easing above 1, Chromium extrapolates `clip-path` past the last keyframe, so the shape overshoots too. Firefox and WebKit weren't read. The unit reads them (`LI-T3` below). If an engine clamps, the shape stops at its target while the turn still overshoots. That difference isn't a stop: the implementer reports it, and the component page doesn't need to state it.

**Hidden elements.** An element that isn't rendered runs no animation: the platform stops CSS animations under `display: none`. Nothing else is owed.

### LI-D4 — Tokens

`md.comp.loading-indicator` without `container.color`, which is deprecated, and with `LI-D3`'s three appended tokens. Every value the drawing uses is a token or derived from one: the container's 48 × 48 and full shape, the 38dp active size as its ratio to the container, and the three colours. No literal is owed besides the internal tokens.

### LI-D5 — Accessibility (Q3)

Q3 (a), answered on 2026-12-01 and recorded as `RD-84` properties 1 to 3:

- **The host's internals set the role `progressbar`,** and no value: an indeterminate progress bar has none.
- **No default name.** The consumer names it with `aria-label` or `aria-labelledby` on the host, which a host box takes directly. The JSDoc and the component page say so. _(Amended 2026-12-01 with `RD-84` property 2: they don't say that axe reports an unnamed one, because axe doesn't.)_
- **No live region and no `aria-busy`:** the region that is loading is the consumer's, and so is its `aria-busy`. The component page shows that.

### LI-D6 — Reduced motion (Q1)

Q1 (a), answered on 2026-12-01 and recorded as `RD-84` property 4: under `prefers-reduced-motion: reduce`, the turn, the morph and the pulse stop, and the rotation stays. The shape rests as SoftBurst at scale 1 and turns at 360° per 4666 ms, linear. **The pulse is decorative:** it is a bounce on top of the morph, and the rotation alone says _still working_.

### Stopping boundary

The implementer stops and returns to the architect if, in an engine of the floor:

- `polygon()` keyframes with a `cubic-bezier()` timing function don't interpolate point by point between the shapes;
- the shape leaves the 38dp circle at a rest frame, which would mean the scale factor doesn't hold;
- a property here needs a script, or a CSS feature outside Baseline;
- `loading-indicator/loading-indicator` measures over 5 KB in Brotli ([Size](#size)).

### Tests by layer

The rows name no engine. CI runs each in Chromium, Firefox and WebKit. Each witness removes the mechanism, and its row fails. **Infinite animations have no end state,** and `settleAnimations` skips them, so each row and each visual fixture that reads the drawing pauses the shadow root's animations and sets their `currentTime`.

- **`loading-indicator/loading-indicator.browser.test.ts`**
  - **LI-T1, the shapes and the ticks:** with the animations paused at _k_ ticks, the shape's `clip-path` is shape _k_'s polygon from the generator, for _k_ from 0 to 7, and the 7th is the 0th. **Witness:** a tick of 650 ms, the prototype's default, fails it at _k_ ≥ 1.
  - **LI-T2, the rotation:** at _k_ ticks, the shape has turned 360 × _k_ / 7 + 90 × _k_ degrees from where it was at time 0, and after 28 ticks every animation is where it started. **Witness:** a rotation that isn't linear fails it.
  - **LI-T3, the curve:** at fast-spatial's peak, about 251/650 of a tick, the turn is past its 90° by more than 5°. The row also reports whether the shape at that time is past its target, which is the extrapolation of `LI-D3`, and doesn't fail on it. **Witness:** a `linear` or `ease` timing function fails the turn's assertion.
  - **LI-T4, `contained`:** `:state(contained)` follows the attribute, both ways.
  - **LI-T5, reduced motion** (`RD-84` property 4): under an emulated `prefers-reduced-motion: reduce`, the shape is SoftBurst at scale 1 at every time, and the rotation is unchanged. **Witness:** without the media rule, the shape changes.
  - **LI-T6, focus:** no tab stop, and `focus()` doesn't focus it.
  - **LI-T7, the pulse:** paused at 110 ms into a tick, the shape's computed `scale` is 1.04 within 0.005; at 327 ms it is below 1; from 411 ms to 600 ms it is 1 within 0.002. **Witness:** without the pulse animation, the 110 ms assertion fails; with a `linear` timing function, the 327 ms one does.
- **`loading-indicator/loading-indicator-a11y.browser.test.ts`,** per Q3, in Chromium's tree by CDP, as `list-roles.browser.test.ts` does, and in the three engines through the internals: one `progressbar` node with no value, named by a host `aria-label` and by `aria-labelledby`, with no `generic` between it and its parent. **Witness:** a `role` set on a shadow element instead of the internals fails it.
- **`loading-indicator/loading-indicator.spec.browser.test.ts`,** a visual contract through the bridge (`test-visual-contract`): the host's size is the container tokens'; uncontained, the shape's colour is `active-indicator.color` and there is no container colour; contained, the container's colour and full shape and the shape's colour are the contained tokens'. **The active size,** observed independently: at seven rest frames, taken between 411 ms and 600 ms into each tick where the pulse rests, no pixel of the shape's colour is further than 19px plus the anti-aliasing tolerance from the centre of the 48px box; at seven mid-tick frames, none is outside the 48px box. **Witness:** the shapes without `calculateScaleFactor` fail the rest frames. The three internal tokens are rows with their provenance.
- **`loading-indicator/loading-indicator.visual.browser.test.ts`:** the seven rest shapes, uncontained and contained, at paused times. The owner records the baselines (`RD-13`).
- **Node:** `package-entries` with the new entry, and the runtime-shape snapshot of `traits-baseline`.

### Size

No limit applies before the first release (`RD-24`). The implementer reports Brotli for `loading-indicator/loading-indicator` and `complete`, by composition (`CONTRIBUTING.md` §15).

- **Expected, unmeasured:** about 3.3 KB for the entry, of which about 2.2 KB is the shapes' keyframes and about 0.3 KB the pulse's `linear()` (inferred from its 53 stops).
- **Over 5 KB** returns to the architect with what takes the bytes ([Stopping boundary](#stopping-boundary)).

### What the unit delivers

On this branch, one pull request with this plan, `Closes` the unit's issue:

- `packages/material-x/src/loading-indicator/`: the element, its trait module if it has one (`RD-79`), its styles, tokens and geometry, its JSDoc, `loading-indicator.mdx` and `loading-indicator.stories.tsx`;
- `files.json` (`loading-indicator/loading-indicator`), `react.ts`, `package.json`'s `files`;
- the tests above;
- this plan's and the decisions' status sentences.

**Docs and Storybook.** The JSDoc gives the attribute, the state, the two custom properties, the name, the square box and reduced motion. The component page gives the usage with a name, `contained`, the region's `aria-busy`, sizes, reduced motion, and when to use a progress indicator instead, as MDC-Android's documentation says: a wait over five seconds, or a process whose progress is known. The stories are a playground with `contained`, the two forms side by side, sizes, and the element in a loading region.

**The prototype's files aren't copied as they are.** Its switches for the tick, the curve, the pulse and reduced motion, its determinate form and its `Overlay` story are research tools. The pulse itself is kept, always on. The probes stay in this record.

### Out of scope

- **A determinate loading indicator** (Q2 (a)).
- **The loading indicator inside a button,** or as a pull-to-refresh: a later composition with its own plan.
- **`shape()` and a `Morph` port** (`LI-D2`).

### Not measured

- **The cost of a running indicator.** One element repaints a 48px box each frame while its `clip-path` animates. The implementer records one Chromium performance trace of five seconds with one indicator and reports the main thread's time per frame. It decides nothing unless it is over 1 ms. _It was, and the owner accepted it: Q5 (a)._
- **Firefox and WebKit,** for the extrapolation of `LI-D3` and the live-playback phase difference that the research saw only in Chromium. The rows read the first. The second was between two carriers, and only one is left.
- **A screen reader.** The trees are read, not heard.

## The research's open questions

| Research | Question | Where it is answered |
| --- | --- | --- |
| Loading 1, 3 | The pulse and its form | `LI-D3`: the owner's pulse, the prototype's points |
| Loading 4, progress 5 | Reduced motion | Q1 (a), `RD-84` |
| Loading 5, progress 7 | Geometry fidelity | `LI-D2`, `IN-D2`: no port |
| Loading 6 | Where the geometry lives | `LI-D2` |
| Loading 7 | Tokens | the store has them, `RD-69` |
| Loading 8 | Determinate loading indicator | Q2 (a), `RD-83` |
| Loading 9, progress 11 | Engines | the rows; each progress plan |
| Progress 6 | Circular wave without CSS `d` | the circular unit's plan (`IN-D2`) |
| Progress 9 | Handoff and animated value | the progress units' plans |
| Progress 10 | Accessibility | Q3 (a), `RD-84` |

## Questions for the owner

**Answered 2026-12-01 by the owner, all five (a),** relayed by the coordinator. The questions are closed. Q5 was asked after the unit's measurement and answered the same day. Q1 and Q3 are `RD-84`, and Q2 is `RD-83` property 1. Q4's answer is the queue's order. On Q2 the owner asked whether the determinate form meant the circular progress indicator, and answered _"if so, (a)"_. It didn't: Compose's determinate `LoadingIndicator(progress)` is a loading indicator whose shape grows from a circle into SoftBurst, and the circular progress indicator is a separate component, an arc that sweeps around a track. (a) is the answer either way.

### Q1 — What does reduced motion change?

The principle this plan recommends: **motion that says _still working_ stays, and motion that only decorates stops.** Under `prefers-reduced-motion: reduce`:

- **(a) Recommended.**
  - Loading indicator: the turn and the morph stop, and the steady rotation stays (`LI-D6`). The shape is SoftBurst, turning slowly.
  - Progress indicators: a change of value and of the wave's amplitude take no time, and the wave stands still. Indeterminate motion stays, because it is the only sign of activity.
- **(b) Every motion stops.** The loading indicator is a still SoftBurst, as MDC-Android draws a still icon when the system turns animations off, and indeterminate progress indicators are still. A still indicator looks like a page that has stopped.
- **(c) Nothing changes.** The indicators move as they do without the preference. No source reduces a loading or progress indicator's motion short of turning animations off.

### Q2 — Does the loading indicator have a determinate form?

Only Compose has one: the progress turns a circle into SoftBurst and rotates it by up to −180°. MDC-Android's documentation says to use a progress indicator when progress is known.

- **(a) No, recommended.** A determinate wait is a progress indicator's. The surface stays one attribute, and a later unit can add a value without changing it.
- **(b) Yes, in unit 1:** a `value` from 0 to 1 whose presence makes it determinate, two paused animations driven by it, and `ariaValueNow`. About 0.4 KB more (inferred from the prototype's two keyframe sets).
- **(c) Yes, as a later unit** after the progress indicators, with their value's surface.

### Q3 — How is an indicator announced?

For the three elements:

- **(a) Recommended.** The host is a `progressbar` through its internals. Indeterminate has no value, and determinate has its value. It has no default name: the consumer names it with `aria-label` or `aria-labelledby`, as the component page shows, and the loading region's `aria-busy` is the consumer's.
- **(b) The same, with a default name** such as _Loading_. It is English, so a page in another language has to override it, and the library would ship text.
- **(c) Decorative by default,** as `mx-divider` is: no role until the consumer sets `role="progressbar"`. A page that forgets announces nothing, and Compose and MDC-Android always expose progress.

### Q4 — In what order?

- **(a) Loading indicator, linear, circular. Recommended.** The loading indicator is fully decided and uses only Baseline features. The linear indicator's carriers are simpler than the circular one's. The circular indicator's wave in WebKit is the epic's largest unknown, and it goes last.
- **(b) Linear, circular, loading indicator.** The progress indicators are the commoner components. Each needs a plan first, so the first implementation starts later.
- **(c) Loading indicator, circular, linear.** The circular indicator is the loading indicator's closer neighbour on a page, and its WebKit question is answered sooner.

### Q5 — Is a running indicator's main-thread cost accepted?

**Asked 2026-12-01 by the architect,** after the unit's measurement, which _Not measured_ above made a decision once it was over 1 ms. In headless Chromium, one running indicator costs 0.8 to 1.3 ms of main-thread time per frame over a control page, mostly `PrePaint` and `UpdateLayoutTree`, because `clip-path` and its interpolation run on the main thread ([report](loading-indicator-report.md#not-measured-now-measured), [reading](probes/checks/main-thread.txt)). `CONTRIBUTING.md` §0 puts a runtime cost to the owner's review.

- **(a) Accept it. Recommended.** The cost is that of the morph the owner chose, build-time `polygon()` keyframes animated on `clip-path`, and every way off the main thread changes how the indicator looks. A page usually shows one indicator at a time. The figure is one engine's, headless.
- **(b) Keep the drawing, and stop its animations while the indicator can't be seen,** such as off-screen. A unit first measures whether engines already skip an unseen indicator's frames. Stopping them needs a script, which `RD-83` property 6 rules out, so it amends `RD-83`.
- **(c) Redraw it on compositor-only properties:** the seven shapes drawn ahead and cross-faded on `opacity`, with the rotation on `transform`. No main-thread work per frame, but the shapes fade into one another instead of morphing. It needs a new plan and the owner's look again.

**Answered 2026-12-01 by the owner: (a),** relayed by the coordinator. In his words, translated: _"some day I'll try it on a real site and see whether it lags, or we'll wait for an issue from users."_ The cost is accepted, and the unit doesn't change. Nothing is opened for it now: a later trial on a real site, or a user's issue, reopens it with (b) and (c) as its options. No decision number records it, because nothing changes; this answer is its record.

## Record entries

- **[`repo:RD-82`](../decisions/RD-82.md)** — the epic: `IN-D1` to `IN-D3` and the owner's rulings.
- **[`repo:RD-83`](../decisions/RD-83.md)** — the loading indicator: `LI-D1` to `LI-D4`, with no determinate form. Amended on 2026-12-01, before merge, for the pulse and Q2 (a).
- **[`repo:RD-84`](../decisions/RD-84.md)** — Q1 (a) and Q3 (a) for the three elements, which `LI-D5` and `LI-D6` implement in unit 1.

Each number came from `.scripts/next-id.sh`: `RD-82` and `RD-83` on 2026-11-30, `RD-84` on 2026-12-01. Q4's answer is the queue's order, which the record doesn't hold. Q5's answer changes nothing and is recorded under Q5.

## Proposed queue items

For the coordinator, under the epic #368. Each title and description is a proposal in [`work-queue.md`](../../.agents/docs/work-queue.md)'s form.

1. **`repo:RD-83 — material-x: mx-loading-indicator`.** _material-x has no loading indicator. When done, `mx-loading-indicator` shows M3 Expressive's seven-shape loop, uncontained and contained, with its tests, component page and stories. Size: medium._ The owner's answers are recorded, so it is ready for an implementer.
2. **`material-x: mx-linear-progress-indicator`.** _material-x has no linear progress indicator. When done, `mx-linear-progress-indicator` shows determinate and indeterminate progress, flat and wavy, with the stop indicator. Size: large._
3. **`material-x: mx-circular-progress-indicator`.** _material-x has no circular progress indicator. When done, `mx-circular-progress-indicator` shows determinate and indeterminate progress, flat and wavy, in every supported browser. Size: large._
4. **A documentation item,** after the first merge: _`architecture.md`, `accessibility.md` and the README don't list the new indicators. When done, each lists the merged ones. Size: small._ `Record: none yet.`

Items 2 and 3 have no address of their own yet: `RD-82` is the epic's, and `work-queue.md` allows one open issue per address. Each has `Record: none yet. The unit that takes it plans it in .plan/.`, and its plan mints its own decision under `RD-82`.

## Revisions

- **2026-11-30** — written, with `RD-82` and `RD-83`.
- **2026-12-01** — the owner's answers, all (a): `RD-84` for Q1 and Q3, and `RD-83` amended for Q2. On his word the scale pulse is required: `LI-D3` gained the pulse and its table, `LI-D4` a third internal token, `LI-D6` the pulse's stop, the tests `LI-T7`, and the spec row's rest frames the pulse's rest. Until then `LI-D3` said: _"**No scale pulse** (the research's open questions 1 and 3). No implementation has it, it was measured on one tick only, and the owner closed the fidelity work. It would add a fourth animation and a `linear()` easing of about 50 stops. If the owner wants it after seeing the element, it is an addition to the stylesheet alone."_
- **2026-12-01, after #392's feature proof,** by the architect, on the coordinator's relay:
  - **The WebKit reduced-motion staleness** (the proof's proof-2) is the package's, not this unit's: it is #401, and `RD-84`'s status says that property 4 doesn't hold in WebKit for that sequence. The unit owns no repair.
  - **`RD-84` property 2** is amended before merge: the pages don't say that axe reports an unnamed indicator, because axe doesn't.
  - **The main-thread cost** is Q5, for the owner.
  - **`LI-T3`:** each engine extrapolates the morph, at a mean progress of 1.092, so `LI-D3`'s branch _"if an engine clamps"_ doesn't arise. The report records the reading, and nothing in the plan or the decisions changes.
- **2026-12-01, the owner's answer to Q5 and #401,** by the architect, on the coordinator's relay:
  - **Q5 (a):** the main-thread cost is accepted, and the plan's questions are closed.
  - **#392 carries the loading-indicator half of #401's P3,** on the owner's decision: `loading-indicator.mdx` gets the Safari sentence, and the scenario-B row is a WebKit expected-fail that names #401. The implementer makes both, and the pull request says `Refs #401`.
  - **`LI-D5`** no longer says that axe reports an unnamed indicator, as `RD-84` property 2 was amended to say.
- **2026-12-01, the recheck's recheck-2,** by the architect, on the coordinator's relay: #401's stale result needs an indicator drawn earlier on the page, and none connected at the change. With no indicator drawn since load, WebKit applies the change. #401 is amended to revision 1 to state that condition, and so are `RD-84`'s status and the component page's Safari sentence.
