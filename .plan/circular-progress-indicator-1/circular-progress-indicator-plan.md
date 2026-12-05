# `mx-circular-progress-indicator` — plan

**Status: planned on 2026-12-01. The owner answered Q1 with (a) the same day. The implementation waits for #383's implementation, whose shared parts it reuses.** Written by the architect on the coordinator's task for #384, the third unit of the epic [#368](https://github.com/ausginer/material-x/issues/368), on `material-x/circular-progress-indicator-1`. The branch starts from `db8399899`, the head of #383's plan on `material-x/linear-progress-indicator-1`, because this plan reuses that plan's shared parts and cites `RD-87`, neither of which is on `main`. The element's decision is [`repo:RD-88`](../decisions/RD-88.md). The epic's rules are [`RD-82`](../decisions/RD-82.md), the role, name and reduced motion are [`RD-84`](../decisions/RD-84.md), and the linear indicator's decision is [`RD-87`](../decisions/RD-87.md). The labels `CP-…` are local to this plan.

**What this plan covers:** `mx-circular-progress-indicator`, determinate and indeterminate, flat and wavy. It is one unit, on this branch, far enough for an implementer once #383's implementation has merged.

## The answer in short

- **The surface is #383's:** `value`, `max` (default 1) and the boolean `wavy`, from the same trait. An indicator with no `value` is indeterminate (`CP-D1`).
- **The host is a square inline box,** 40dp, or 48dp with `wavy`. A page sets its size, and the drawing scales with the box, as the loading indicator's does (`CP-D1`).
- **The drawing is Compose's circle,** from 12 o'clock and clockwise, with round caps and a 4dp gap. The wave is 9 crests of 1.6dp that travel one wavelength per second. The amplitude appears between progress 0.1 and 0.95 (`CP-D3`).
- **Indeterminate is MDC-Android's `retreat`** (`RD-82` property 7): in 6000 ms, a linear 1080° rotation and four 90° spins of 500 ms on standard, while the arc's head runs from 10% to 87% of the circle and back on standard. The flat indicator draws no track while indeterminate, whatever the track's override and forced colours; the wavy one draws it (`CP-D3`).
- **The carrier was read in Chromium, Firefox and WebKit** ([probe](probes/carrier.txt)), as `RD-82` property 10 requires (`CP-D4`):
  - The arc and the track are dashes on SVG paths with `pathLength="100"`, whose lengths and offsets come from registered numbers. They wrap across the path's start in each engine.
  - Firefox drops a dash written as a unitless `calc()`, so the values are lengths.
  - WebKit has no CSS `d`. A change of the wave's amplitude is an SVG `<animate>` on the path's `d`, begun by the element's script when the flat state changes: the owner's answer (a) to Q1. It morphs and applies both easings in the three engines. Under reduced motion the element gives the change a 1 ms duration ([probe](probes/reduced.txt)).
- **A change of the value** follows Compose's recommendation for its circular indicators, the no-bounce spring at `StiffnessVeryLow`, in both shapes. This applies the owner's answer to #383's Q1, Compose's recommended specs (`CP-D3`).
- **Reduced motion** (`RD-84` property 4): the 90° spins stop. The rotation and the arc's growth stay. The value's change and the amplitude's take no time, and the wave doesn't travel. In WebKit, #401's limit applies to an indicator first drawn indeterminate (`CP-D5`).
- **Reused from #383:** the trait, the core, the common token package, the registered progress and phase, the value's spring, the two override names, forced colours, the #401 pattern, and the main-thread stance of Q5 (a).
- **Size: large.** It is one unit, as the issue says.

## Inputs

- #383's [plan](../linear-progress-indicator-1/linear-progress-indicator-plan.md) and `RD-87`; the epic's [plan](../loading-indicator-1/loading-indicator-plan.md); the [progress research](../progress-indicator-1/progress-indicator-research.md) and its [prototype](../progress-indicator-1/probes/prototype/), whose circular half this plan follows.
- `mx-loading-indicator`'s [report](../loading-indicator-1/loading-indicator-report.md) and its sources in `src/loading-indicator/`.
- `repo:RD-13`, `RD-20`, `RD-24`, `RD-71`, `RD-75`, `RD-79`, `RD-81`, `RD-82`, `RD-83`, `RD-84`, `RD-86`, `RD-87`; `CONTRIBUTING.md` Part I and Part II §4, §8 and §15.
- **Compose, `androidx-main`, read 2026-12-01,** in `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`: `ProgressIndicator.kt`, `WavyProgressIndicator.kt` and `internal/CircularWavyProgressModifiers.kt` (last commit `acea2f5c1fbe`, 2026-11-04).
- **MDC-Android, `master`, read 2026-12-01:** `progressindicator/CircularIndeterminateRetreatAnimatorDelegate.java` (last commit `4ec044797889`, 2024-11-21).

## Readings

- **The carrier probe** ([test](probes/carrier.browser.test.ts.txt), [reading](probes/carrier.txt)) ran in Playwright's Chromium, Firefox and WebKit on `db8399899`. The ring is the research's cosine, `22 − a × 1.6 × (1 − cos 9θ)` in a 48 box:
  - C1: CSS `d` is unsupported in WebKit. Chromium and Firefox interpolate it.
  - C2: an SVG `<animate>` on `d`, begun by `beginElement()` in a shadow root, morphs the ring into the wave in each engine and applies `keySplines`: at 250 of 500 ms, standard's value and emphasized accelerate's, not linear's. A shrink begun during a grow starts from the grow's current value. `pauseAnimations()` and `setCurrentTime()` seek it.
  - C3: dashes from registered numbers, with `pathLength="100"`, cover the expected angles across the path's start, on the ring and on the wave alike. A `<g>` rotated by a registered number turns them. A zero dash with round caps is hidden by an opacity of `clamp(0, s × 100000, 1)`.
  - C4: a dash value written as a unitless `calc()` is `none` in Firefox.
  - C5: a dash with `pathLength="100"` keeps its share of a path whose `d` the `<animate>` changed.
- **Compose:**
  - **Determinate:** the arc starts at 12 o'clock and runs clockwise. The track runs from `sweep + min(sweep, gap)` for `1 − sweep − 2 × min(sweep, gap)`. The flat indicator's gap is `(gap + stroke)` over `π × size`, the box's circumference. The wavy indicator's gap is `gap + stroke` of the track path's own length, the circle on the stroke's centre. Neither has a stop indicator.
  - **The wavy indicator** is 48dp. It recommends `ProgressIndicatorDefaults.ProgressAnimationSpec`, the spring, for a change of progress, as the flat circular indicators do. Only the wavy linear indicator recommends the 500 ms tween.
  - **The amplitude** is the same function as the linear one's, `WavyProgressIndicatorDefaults.indicatorAmplitude`, with the same two 500 ms changes.
  - **The wave** has `max(5, round(2πr / wavelength))` crests, with r on the stroke's centre: 9 for 48dp. It travels one wavelength per second, so a turn of the wave takes 9 s. The arc stays still while the wave turns against the progress's direction, counterclockwise (Compose rotates the drawn segment by `−offsetAngle`).
  - **Right to left:** neither circular indicator reads the layout direction. Only the linear ones mirror.
- **MDC-Android's `retreat`:** 6000 ms; `CONSTANT_ROTATION_DEGREES` 1080, linear; spins of 90° at 0, 1500, 3000 and 4500 ms, each 500 ms on the theme's standard easing; the arc's tail fixed at 0, and its head at `lerp(0.10, 0.87, grow − shrink)`, where grow runs from 0 to 3000 ms and shrink from 3000 to 6000 ms, both on standard.

## The unit

It implements `RD-88` and, for this element, `RD-84`.

### CP-D1 — The element and its surface

- **A host box** (`RD-81`, `RD-82` property 2). The host is an inline-block square: `circular.size`, 40dp, or `circular.with-wave.size`, 48dp, with `wavy`. A page sets `inline-size` and `block-size` to size it, keeping the box square, and the drawing, its stroke included, scales with the box. The host takes no focus and fires no event.
- **The surface is #383's trait** `ProgressIndicatorLike` (`RD-87` property 1): `value`, `max` with a default of 1, and `wavy`. The progress is `value / max`, clamped to 0..1. With no `value`, the indicator is indeterminate.
- **States:** #383's states for `wavy`, for the indeterminate form and for a flat wave in a determinate wavy indicator, set by #383's core.
- **The module structure.**
  - **`src/progress-indicator/circular-progress-indicator.ts`,** beside the linear indicator.
  - **Reused from #383 as they are:** the trait, `ProgressIndicatorCore.ts`, the common token package of `md.comp.progress-indicator`, and the registered progress and phase.
  - **Its own:** the token package of `md.comp.progress-indicator.circular` with its internal tokens, the styles, the geometry, and the numbers only it registers (`CP-D4`).
  - Nothing goes to `src/core/` (`RD-75`).
- **CSS custom properties:** `--md-progress-indicator-color` and `--md-progress-indicator-track-color` (`RD-87` property 9).
- **Parts:** none is public.

### CP-D2 — Accessibility

`RD-84` properties 1 to 3, through #383's core, as `LP-D2` applies them:

- **The role:** `progressbar` on the internals. Determinate: `ariaValueNow` is the `value`, `ariaValueMin` is `'0'` and `ariaValueMax` is the `max`. Indeterminate: all three are `null`.
- **No default name, no live region and no `aria-busy`.** The JSDoc and the page say how to name it, and the page shows the region's `aria-busy`.

### CP-D3 — The drawing and the motion

**The parts,** from `md.comp.progress-indicator` and `.circular`:

| Part | Size and colour |
| --- | --- |
| Active indicator | `active-indicator.thickness` 4dp, round caps, `active-indicator.color` |
| Track | `track.thickness` 4dp, round caps, `track.color` |
| Gap | `track-active-indicator-space` 4dp between the caps |
| Wave | `active-indicator.wave.amplitude` 1.6dp; `.wavelength` 15dp, so 9 crests on the 48dp circle |

**The circles.** Each is on the stroke's centre: radius 18dp in the 40dp box, and 22dp in the 48dp box. The wave is the research's cosine, `22 − a × 1.6 × (1 − cos 9θ)` dp, with `a` the amplitude: its crests touch the track's circle, and its troughs are 3.2dp inside it (`RD-82` property 10).

**Determinate.**

- **The arc** starts at 12 o'clock and runs clockwise for the progress. At progress 0 there is no arc.
- **The gap is the token's 4dp between the caps, in both shapes.** The track starts `gap + stroke` of arc length after the arc's end, along the track's circle, and ends the same before its start; at a small progress, the gap is no more than the arc's own length, as Compose's `min(sweep, gap)` keeps it. This is Compose's wavy rule. Compose's flat indicator divides by the box's circumference instead, which draws its gap 0.8dp narrower: the plan takes the rule that draws the token.
- **The wave's amplitude** is #383's flat state: full between progress 0.1 and 0.95, and 0 outside, set by the core from the target value. The change takes 500 ms, on standard when the wave grows and on emphasized accelerate when it shrinks, from `md.sys.motion` (Q1 for the carrier).
- **An indicator's first drawing takes no time:** a wavy indicator created at progress 0.5 draws its full wave in its first frame. A change after that animates.
- **The wave travels** one wavelength per second while its amplitude isn't 0. The wave turns counterclockwise, 40° per second, and the arc stays where the progress puts it. The travel stops when the flat state begins, and the phase stays where it is, as `LP-D3` decides for the linear wave.

**The value's change** (`RD-88` property 6). A change of the progress is a transition of #383's registered progress, with #383's spring for both shapes: the `linear()` easing over 1.3 s that #383 generates from `ProgressIndicatorDefaults.ProgressAnimationSpec`. Compose recommends that spec for both circular indicators. A first `value` starts from 0, as #383's does.

**Indeterminate,** MDC-Android's `retreat` (`RD-82` property 7) in a 6000 ms cycle:

| Motion | Timing |
| --- | --- |
| Rotation | 1080°, linear over the cycle |
| Spins | 90° at 0, 1500, 3000 and 4500 ms, each 500 ms on `md.sys.motion.easing.standard` |
| The arc's tail | fixed at the rotated 12 o'clock |
| The arc's head | from 10% to 87% of the circle over 0 to 3000 ms, and back over 3000 to 6000 ms, each on standard |

- **The track** isn't drawn on the flat indicator, so neither the track's override nor forced colours draws one there ([ruling](#ruling-on-the-flat-indeterminate-track)). On the wavy one it is drawn in the rest of the circle, a gap from each end of the arc, as in the determinate form (`RD-82` property 4, `RD-88` properties 3 and 5).
- **The wavy indeterminate wave** has its full amplitude and travels, as the determinate wave does, inside the rotating arc.

**Right to left.** The drawing doesn't mirror: the circle runs clockwise in both directions, as Compose's and MDC-Android's do (`RD-88` property 3).

**The internal tokens,** appended to the circular token package as `SPECIAL_FILLED_TOKENS` is, each with a comment that names its source:

- `retreat`'s 6000 ms, its 1080°, its four spins of 90° over 500 ms, and the head's 10% and 87%, naming MDC-Android's constants;
- the wave's travel of one wavelength per second, naming Compose's `waveSpeed`, unless #383 already holds it in the common package.

The amplitude's durations and easings, and the value's spring, are #383's.

### CP-D4 — The carrier

`RD-88` property 4, as read in the [probe](probes/carrier.txt):

- **The circles are SVG paths with `pathLength="100"`.** The arc and the track are dashes:
  - **The arc:** a dash of `sweep × 100px` with `stroke-dashoffset` at its start. Lengths, not unitless numbers (C4).
  - **The track:** a dash from the arc's end plus the gap to the arc's start minus the gap.
  - **A zero-length dash** is hidden by its opacity, as the prototype does, because a round cap draws a dot.
  - **The 12 o'clock start** is a rotation of the drawing by −90°.
- **The numbers that move are registered with `CSS.registerProperty` at import** (`RD-87` property 5):
  - #383's progress, the arc's length while determinate, and #383's phase, the wave's travel;
  - this element's own: the arc's head while indeterminate, and any number that feeds more than one property, in a runtime module that only this element imports, with names that start with `--_progress-indicator-`.
  - A rotation that feeds only `rotate` is animated directly, and isn't registered.
  - If #383's runtime module registers numbers that only the linear indicator uses, this unit moves them to a module of the linear indicator's, so neither element registers what it doesn't draw.
- **The wave's travel** turns the wave's path by `−phase × 40°` and moves its dash forward by `phase × 100 / 9`, so the arc stays and the crests turn: C3 reads both. With the phase in wavelengths, 0 to 1 each second, the drawing at a whole second equals the drawing at 0, because the wave has 9-fold symmetry. The implementer adapts the scale to #383's phase.
- **The wave and the ring are two paths with the same commands,** generated at build time from the cosine: the ring at amplitude 0 and the wave at 1. The drawn centre line is within 0.05dp of the cosine.
  - **A dash on either path ends where the same path cut at that share of its length ends,** in each engine at each size. So the commands are straight lines: to walk a dash and to measure `pathLength`, an engine flattens a curve at a tolerance of its own in device pixels, and it measures a line exactly ([ruling](#ruling-on-cp-d4-the-paths-are-lines)). Among lines, the implementer chooses the commands by bytes.
  - They reach the shadow tree by the mechanism that #383's implementation adopts for its wave path. If that mechanism can't carry attribute values, such as an `<animate>`'s `to`, the implementer returns.
- **The change of amplitude is Q1's carrier,** under the owner's answer (a):
  - The wavy active path has two `<animate>` elements on `d`, each 500 ms with `fill="freeze"`, one `to` the wave on standard's `keySplines` and one `to` the ring on emphasized accelerate's. The splines and durations are generated from the tokens at build time.
  - The element begins the one that matches the new flat state when the state changes. It doesn't run each frame.
  - A change during a change starts from the current shape (C2).
  - Under reduced motion, and on the first drawing, the change takes no time. The element sets the matching `<animate>`'s `dur` to 1 ms, begins it, and sets 500 ms back for the next change. The [probe](probes/reduced.txt) read the end state at once in the three engines, over a running change of the other direction too.
  - **Not `beginElementAt(-0.5)`.** An animation begun in the past isn't at its end in Firefox. In every engine it also stays under a running animation of the other direction, because SMIL ranks an animation by its begin time.
  - The element reads `prefers-reduced-motion` with `matchMedia` at the change. `matchMedia` follows the setting in the three engines, and in WebKit after #401's sequence, where the adopted sheet's `@media` doesn't. A change already running when the setting turns on finishes its 500 ms.
- **Off the layout** (`RD-87` property 6): the moving parts change only `rotate`, dash properties and `opacity`, and the path's `d` under the `<animate>`.

#### Ruling on CP-D4: the paths are lines

**Ruled 2026-12-02 by the architect,** on the coordinator's task, on the departure that the remediation of #430's feature proof reports for proof-4. The ring and the wave became 126 lines each, 14 per crest, in place of 27 cubics, at `c599893e7`. Read at `a5e80330e`: the [report](circular-progress-indicator-report.md)'s remediation section, the [readings](checks/remediation-readings.txt) and the [probe](probes/proof-4-dash-ends.browser.test.ts.txt).

- **The lines stand.** proof-4 is the wavy arc's end and its gap differing by engine. On the cubics, a dash of a third of the path ended where the path cut at a third doesn't: in Firefox and WebKit past it, by 1.75° at 40px down to 0.25° at 480px, and in Chromium short of it, by 0.75° at 96px and 0.5° at 480px. On the lines, the dash and the cut path end at the same ray in each engine at each of the four sizes, and the review's gap probe reads the same arc and track in the three engines at 48 and 480px.
- **"Cubics" was a guess about bytes, not a property.** The 0.05dp bounds the shape and says nothing about where a dash ends, so a path within it could still draw a different arc in each engine. `CP-D4` now states the property that the cubics fail and the lines meet, and leaves the choice by bytes to the commands that meet it.
- **The cost is accepted.** 14 points per crest are the fewest within 0.05dp after rounding to 0.01: 0.0486dp, which `circular-template.node.test.ts` checks below 0.05. The template is 922 B in Brotli against the cubics' 910 B, and the element's entry stays under its 5 KB stop.
- **The witnesses** are the spec rows that read the wavy arc's two caps at progress 0.5 against their geometry, at the tokenized size and at 480px. The remediation's mutation that puts back the 27 cubics fails rows on the arc's ends in each engine: at 480px in Chromium, and at the tokenized size in Firefox and WebKit ([runs](checks/remediation-mutations.md)).
- **`RD-88` property 4 doesn't change.** It requires two paths with the same commands, generated at build time, which the lines are.
- **Not read:** Safari on macOS and iOS, and device pixel ratios other than the runner's.

**What CP-D4 said before this ruling:** _"The implementer chooses the commands by bytes, cubics rather than the probe's 360 points."_

### CP-D5 — Reduced motion

`RD-84` property 4, classified for this element (`RD-88` property 7):

- **The indeterminate rotation and the arc's growth and shrink stay.** They are the indeterminate motion, as the linear indicator's lines are, and the only sign of activity.
- **The 90° spins stop.** Like the loading indicator's quarter turn, a spin is a fast jolt on top of the rotation, and the rotation shows activity without it. The arc's tail then turns 1080° per 6000 ms.
- **A change of the value and of the amplitude takes no time, and the wave doesn't travel.** A wavy indeterminate wave stands still in its rotating arc.

**#401.** The CSS half of this rule is an `@media` rule in an adopted sheet, so it has #401's limit in WebKit, **for an indicator first drawn indeterminate** ([ruling](#ruling-on-cp-d5-the-limit-is-the-indicator-first-drawn-indeterminate)). In Playwright's WebKit, a shadow tree that has an inline style on one of its elements when it is first drawn takes the change for all its elements, and #383's core sets `--_progress-indicator-progress` on `.indicator` while the indicator is determinate ([reading](probes/r401.txt)).

| First drawn | After #401's sequence, in WebKit |
| --- | --- |
| Determinate | Takes the change. No effect is stale, also after its value is removed. |
| Indeterminate | Keeps the spins and the wavy wave's travel. Given a value later, it keeps the travel and the value's transition. The amplitude's change takes no time, because the element reads `matchMedia` (`CP-D4`). |

The rotation and the arc's growth and shrink run under both settings, so they show no difference.

- **The component page** carries the sentence that `loading-indicator.mdx` carries, narrowed to this limit: in Safari, if an indicator was shown earlier on the page and none is on it when the setting changes, the indicators added afterwards without a value keep the motion from before the change, also once they are given one. The `accessibility.md` entry says the same.
- **One row builds #401's sequence for this element:** a wavy indeterminate indicator drawn and removed, then reduced motion turned on, then a new wavy indeterminate indicator. Paused at 500 ms, its tail is at the rotation alone, and its wave doesn't move between 0 and 250 ms. Then, given a value of 0.5, it has no running CSS animation or transition. It is a WebKit expected-fail whose title names #401.
- **The determinate wave's row is a plain row** in the three engines, whose title doesn't name #401: a wavy determinate indicator drawn and removed, then reduced motion turned on, then a new wavy determinate indicator at 0.5 with no running CSS animation. It is `RD-84` property 4's witness for this element after a change, and no expected failure.
- **Before the unit's review, the architect amends #401's property 3** to name this page's sentence and the expected-fail row, so that #401's repair removes them too. The coordinator asks for the amendment when the pull request opens.

#### Ruling on CP-D5: the limit is the indicator first drawn indeterminate

**Ruled 2026-12-01 by the architect,** on the coordinator's task after `LP-D5`'s ruling for #383, at `ac9bc933c`, in which the linear indicator's determinate expected-fail row passed in WebKit. This element isn't built, so the shape of its tree is read on a stand-in in `CP-D4`'s shape, and the change of mode on #383's core through the linear indicator ([reading](probes/r401.txt), probes [`r401-stand-in`](probes/r401-stand-in.browser.test.ts.txt) and [`r401-mode-change`](probes/r401-mode-change.browser.test.ts.txt)).

- **The inline style counts for the whole tree.** In the stand-in, an inline custom property on `.indicator`, on a sibling `div` or on an SVG path makes WebKit apply the change to the rules on `:host`, `.indicator`, the sibling, a `<g>` and a path alike. So the spins, wherever the implementer animates them, follow the same rule as the wave's travel.
- **It counts only inside the tree, and only at the first drawing.** An inline style on the host, as a page that sizes the indicator writes one, leaves the stale result. So does one set after the first drawing, as the core sets the progress when an indeterminate indicator gets a value: the linear indicator then runs `phase` and the progress's transition under reduced motion in WebKit, where Chromium runs neither. A tree first drawn with the style keeps taking the change after the core removes it.
- **So the limit is the indicator first drawn indeterminate,** with the expected-fail row on that sequence, and the determinate row a plain row, as `LP-D5` rules for the linear indicator.
- **The amplitude's change escapes the limit** because the element reads `matchMedia` (Q1 (a)). That matters only for an indicator first drawn indeterminate and given a value later, because one first drawn determinate takes the sheet's change anyway. `CP-T6`'s row after #401's sequence builds that case, where a duration read from the sheet would fail in WebKit.
- **Not adopted: an inline style set to avoid the limit,** such as the core setting the progress while indeterminate too. In the probes it would remove the limit for this element. Its cause in WebKit wasn't read, and whether it repairs #401 is #401's to decide, for every component #401 names.
- **Beyond this plan:** `LP-D5` and #401 r3 say that only an indeterminate linear indicator keeps the stale result. By `r401-mode-change`, a linear indicator first drawn indeterminate and given a value later keeps it too. That correction is `LP-D5`'s and #401's. This ruling reports it to the coordinator and doesn't change them.
- **Not read:** WebKit's code, Safari on macOS and iOS, and the built element.

**What CP-D5 said before this ruling:** _"**#401.** The CSS half of this rule is an `@media` rule in an adopted sheet, so it has #401's limit in WebKit."_; _"The component page carries the sentence that `loading-indicator.mdx` carries, with *indicator* meaning this element."_; _"One row builds #401's sequence for this element: an indicator drawn and removed, then reduced motion turned on, then a new wavy determinate indicator whose wave must not travel. It is a WebKit expected-fail whose title names #401."_; _"**Before the unit's review, the architect amends #401's property 3** to name this page's sentence and this row, so that #401's repair removes them too."_

### CP-D6 — Forced colours

`RD-87` property 8, applied by `RD-88` property 5:

- The active indicator draws in `CanvasText`, and the track in `GrayText`, in both shapes.
- `mx-loading-indicator`'s pattern applies: one colour rule per part, which the forced-colours rule overrides.
- Playwright doesn't emulate forced colours in WebKit, so those rows run in Chromium and Firefox and say why in WebKit.

### CP-D7 — Main-thread cost

- **What it is:** each frame of an indeterminate indicator, or of a travelling wave, recomputes style for registered numbers and repaints the dashed strokes.
- **The owner's Q5 (a) on the loading indicator** applies, as `LP-D7` applies it: up to 2 ms per frame in headless Chromium is accepted.
- **The measurement:** the implementer measures one wavy indeterminate indicator with the loading indicator's [probe](../loading-indicator-1/probes/checks/main-thread.mjs) and reports it.
- **At rest,** a determinate indicator whose wave is flat, and every flat determinate indicator, run no CSS animation and no active `<animate>` (`RD-87` property 6).

#### Ruling on the flat indeterminate track

**Ruled 2026-12-02 by the architect,** on the coordinator's task after the review of #431's baselines at `ab6b19d12` ([review](reviews/baselines-431-claude.md), [readings](checks/baselines-431-readings.txt)), which left to the architect whether the track's override draws a track on a flat indeterminate indicator.

- **The contract is "draws no track".** A flat indicator without `value` draws no track, and neither `--md-progress-indicator-track-color` nor forced colours draws one there. `RD-88` properties 3 and 5 say so, and `RD-82` property 4 is reworded from _transparent_. The reason is `RD-88`'s: the override is inherited and recolours every track below it, and Compose's caller passes a `trackColor` to one indicator.
- **#431's baseline is right as it is.** Rows 5 to 7 draw no flat track, as the contract requires.
- **The code doesn't change.** `main.styles.css`'s `display: none` on the flat indeterminate track is the contract.
- **The implementer's changes, for `baselines-431-1`:**
  - **`circular-progress-indicator.mdx`:**
    - _Anatomy_ says that a flat indicator without `value` draws no track.
    - _Theming_ says that the track's override changes nothing on that indicator.
    - _Forced colors_ draws the track in `GrayText` where a track is drawn.
    - The deltas say that Compose's flat indeterminate track is transparent by default and a caller can colour it, and that the override draws none there.
  - **The JSDoc's `@cssprop --md-progress-indicator-track-color`** says that a flat indicator without `value` draws no track.
  - **`CP-T11`** gains the override's case and the forced-colours case, with its witness.

**What the plan said before this ruling:** _The answer in short_ said _"The flat indicator's track is transparent while indeterminate; the wavy one's is drawn (`CP-D3`)."_. `CP-D3` said _"**The track** is transparent on the flat indicator. On the wavy one it is drawn in the rest of the circle, a gap from each end of the arc, as in the determinate form (`RD-82` property 4)."_. `CP-T11` said _"**CP-T11, the indeterminate track:** the flat indicator draws no track while indeterminate, and the wavy one draws it a gap from each end of the arc. **Witness:** a transparent track on both fails the wavy assertion."_

### Stopping boundary

The implementer stops and returns to the architect if, in an engine of the floor:

- #383's trait, core or runtime module needs a change to its public surface to serve this element;
- the `<animate>` doesn't run, or ignores its splines, in the element's shadow tree, or a change with a 1 ms duration doesn't reach its end state at once;
- the drawing needs a property that changes layout each frame, a script that runs each frame, or a feature outside Baseline;
- the main-thread cost is over 2 ms per frame (`CP-D7`);
- `progress-indicator/circular-progress-indicator` is over 5 KB in Brotli.

### Tests by layer

The rows name no engine. CI runs each in Chromium, Firefox and WebKit. Each witness removes the mechanism, and its row fails. **The animations have no end state,** so each row that reads the drawing pauses the shadow root's CSS animations and sets their `currentTime`, and pauses the SVG's `<animate>` timeline with `pauseAnimations()` and `setCurrentTime()`. **The rows that read angles and radii draw the indicator at 480px,** ten times its wavy size, which the scaling of `CP-D1` allows, and read the stroke along rays from the centre, as the probe does.

- **`progress-indicator/circular-progress-indicator.browser.test.ts`**
  - **CP-T1, the surface:** the states follow `value`, `max` and `wavy` both ways. The host is 40px square, or 48px with `wavy`. **Witness:** a box that ignores `wavy` fails.
  - **CP-T2, indeterminate timing:** paused at 0, 250, 500, 1500, 3000 and 4500 ms, the arc's tail and head are at `retreat`'s angles: the tail at the rotation plus the spins on standard, the head at the tail plus the head's share on standard. Tolerance: 2°. **Witness:** spins of 300 ms linear, Compose's as it runs, fail; a head on `linear` fails.
  - **CP-T3, the wave:** a wavy determinate indicator at 0.5, paused, has its crests on the 22dp circle and its troughs 3.2dp inside, at 9 angles each, within 0.1dp. At 0.05 and 0.97 it is a circle. After 1000 ms the drawing equals the drawing at 0 ms. After 250 ms the crests have turned 10° counterclockwise and the arc's ends haven't moved, within 1°. **Witness:** a travel of 2000 ms fails the 250 ms assertion; a travel without the dash's shift moves the arc's ends.
  - **CP-T4, the amplitude's change:** paused halfway through the change after the progress crosses 0.1 upwards, the troughs are at standard's value at 0.5 of 3.2dp. After it crosses 0.95, they are at emphasized accelerate's. A crossing back, 250 ms into a grow, starts from the grow's current troughs. **Witness:** one easing for both changes fails one assertion; an animation with a `from` fails the crossing back.
  - **CP-T5, rest and the first drawing:** a flat determinate indicator, and a wavy one at 0.05 or 0.97 after its change, have no running CSS animation and no active `<animate>`. A wavy indicator created at 0.5 has its full troughs in its first frame. **Witness:** the travel left running fails the first; a grow begun on the first drawing fails the second.
  - **CP-T6, reduced motion:** under an emulated `prefers-reduced-motion: reduce`, the amplitude's change and the value's change take no time, and the wave doesn't move between 0 and 250 ms. Indeterminate, the tail is at the rotation alone, 1080° per 6000 ms, and the head at CP-T2's share. After #401's sequence, a wavy indicator first drawn indeterminate and then given a value of 0.97 has a flat wave at once, read with the value's change finished, in every engine, because the element reads `matchMedia` and not the sheet. **Witness:** without the media rule, the travel assertion fails; with the spins kept, the tail at 500 ms is 90° off; with the amplitude's change left at 500 ms under reduced motion, the change's assertions fail; with the amplitude's duration read from the sheet, the row after #401's sequence fails in WebKit, the one engine whose sheet keeps the stale result.
  - **CP-T7, #401:** `CP-D5`'s two rows: the indeterminate one, a WebKit expected-fail whose title names #401, and the determinate one, a plain row.
  - **CP-T8, right to left:** under `dir="rtl"`, a determinate arc at 0.25 covers 12 to 3 o'clock. **Witness:** a mirroring rule fails it.
  - **CP-T9, focus:** no tab stop, and `focus()` doesn't focus it.
  - **CP-T10, the value's change:** from 0 to 1, paused 200 ms into the change, the arc's head is at the spring's 0.413 of the circle, 149°, in both shapes. Tolerance: 2°. **Witness:** #383's 500 ms linear spec in the wavy shape fails; an `ease` transition fails both.
  - **CP-T11, the indeterminate track:** the flat indicator draws no track while indeterminate, also with `--md-progress-indicator-track-color` set and under forced colours, and the wavy one draws it a gap from each end of the arc. The forced-colours case runs in Chromium and Firefox, as `CP-D6`'s rows do. **Witness:** a transparent track on both fails the wavy assertion, and a flat track drawn in the override's colour, as a Compose caller's `trackColor` draws it, fails the override's.
- **`progress-indicator/circular-progress-indicator-a11y.browser.test.ts`:** as #383's.
  - In the three engines, through the internals: the role, and the three values determinate and none indeterminate.
  - In Chromium's tree, by CDP: one `progressbar` node, named by `aria-label` and by `aria-labelledby`, with no node between.
  - **Witness:** a value left set after `value` is removed fails.
- **`progress-indicator/circular-progress-indicator.spec.browser.test.ts`,** a visual contract through the bridge (`test-visual-contract`):
  - **Sizes:** the host's size in each shape against `circular.size` and `.with-wave.size`.
  - **Colours:** the active and track colours against their tokens, each override in both shapes, and forced colours (`CP-D6`).
  - **Observed independently, by pixels:** at progress 0.5, the arc's and the track's thickness and the gap between the caps against their tokens, along the circle, within the anti-aliasing tolerance that the loading indicator's rows use. With the wave, the crest-to-trough depth against twice the amplitude token, and the crest count against the wavelength token's 9.
  - **Rows named by hand,** such as `retreat`'s timings, state their source, review date and reason (`RD-86`).
- **`progress-indicator/circular-progress-indicator.visual.browser.test.ts`:**
  - **Frames:** flat and wavy, at progress 0, 0.05, 0.5 and 1, and indeterminate at three paused times.
  - **Constraints:** no `.mx-test-fixture`, and `screenshotOptions: { animations: 'allow' }`, for the loading indicator's reasons.
  - **Baselines:** the owner records them (`RD-13`).
- **`axe.browser.test.ts`:** unnamed, named, determinate and indeterminate.
- **Node:** `package-entries` with the new entry, and `traits-baseline`'s snapshot.

### Size

No limit applies before the first release (`RD-24`). The implementer reports Brotli for `progress-indicator/circular-progress-indicator` and `complete`, by composition (`CONTRIBUTING.md` §15).

- **Expected, unmeasured:** 2.5 to 4 KB for the entry, with #383's trait, core and runtime module. The two paths' numbers don't repeat as the linear wave's do, so they cost most of a kilobyte (inferred).
- **Over 5 KB** returns to the architect with what takes the bytes.

### What the unit delivers

On this branch, after it merges `main` with #383's implementation, one pull request with this plan, `Closes #384`:

- `packages/material-x/src/progress-indicator/`: the element, its styles, its token package and internal tokens, its geometry, its runtime module, the JSDoc, `circular-progress-indicator.mdx` and `circular-progress-indicator.stories.tsx`;
- `files.json`, `react.ts`, `package.json`'s `files`, and the visual-contract registry;
- the tests above;
- the element's entries in `.agents/docs/architecture.md`'s host box category, in `.agents/docs/accessibility.md`, and in `packages/material-x/README.md`'s component list, as #407 adds the loading indicator's for #385;
- `RD-88`'s and `RD-84`'s status sentences.

**Docs and Storybook.**

- **The JSDoc** gives the three attributes, the states, the two custom properties, the name, the box and its scaling, and reduced motion.
- **The component page** gives the usage with a name, determinate and indeterminate, `wavy`, the region's `aria-busy`, reduced motion with #401's sentence, and when to use the loading indicator or the linear indicator instead.
- **The stories:** a playground, the forms side by side, a progress loop, and the element in a loading region.

**The prototype's files aren't copied as they are.** Its CSS `d`, its unitless dashes and its `motion: compose` switch are research tools.

### What this unit depends on from #383's implementation

The implementation starts once #383's implementation has merged, and this branch merges `main` then. It uses, as #383 delivers them:

- the folder `src/progress-indicator/`, the trait `progress-indicator-like.ts`, and `ProgressIndicatorCore.ts` with the role, the values, the states, the flat threshold and the progress passed to CSS;
- the common token package of `md.comp.progress-indicator`, the amplitude's durations and easings, and the value's spring as a `linear()` with its duration;
- `progress-indicator.runtime.ts`, with the progress and the phase registered;
- the mechanism that puts a build-time path in the shadow tree;
- the pattern for reduced motion, forced colours, #401's sentence and row, and the test helpers that read a paused drawing.

The plan names what it needs, not how #383 builds it. Where #383's implementation differs from its plan, this unit follows the implementation, and returns only on the stopping boundary's first item.

### Out of scope

- **Compose's handoff** from indeterminate to determinate (`RD-87`'s _Not adopted_): the arc starts from 0.
- **A static icon under reduced motion,** as MDC-Android draws when animations are off (`RD-84`'s _Not adopted_).
- **A port of `RoundedPolygon.star` and `Morph`** for Compose's star (`RD-82` property 10).

### Not measured

- The cost of a running indicator, which `CP-D7` measures.
- The bytes of the two paths, which the implementer reports.
- Safari, and a real change of the system setting.
- A screen reader.

## Questions for the owner

### Q1 — How does the wave's amplitude change in WebKit?

**Asked 2026-12-01 by the architect.**

- **The problem.** The circular wave's amplitude isn't a scale: the troughs move toward the centre while the crests stay. Compose morphs the path. CSS can morph a path only through the `d` property, and WebKit doesn't have it (probe C1). `RD-82` property 10 forbids CSS `d` without a fallback in each engine.
- **The amplitude changes** when a determinate wavy indicator's progress crosses 0.1 or 0.95. Each change takes 500 ms.

- **(a) An SVG `<animate>` on the path's `d`, begun by the element. Recommended.**
  - **What it does:** two `<animate>` elements on the wavy path, one per direction, with the token's splines. The element begins one when the flat state changes, and reads `prefers-reduced-motion` then.
  - **Why:** the same morph in the three engines (probe C2), with Compose's easings, and no script in any frame. `RD-83` rejected SMIL for the loading indicator because its curve overshoots and SMIL ignores the media query. Neither reason holds here: both easings stay within 0..1, and the element reads the media query itself.
  - **Cost:** about 0.1 KB (inferred), and the first SMIL in the package, with its own pausing in tests.
- **(b) CSS `d` in Chromium and Firefox, and a jump in WebKit.** The wave appears and flattens at once in Safari. It needs a second path or a script for WebKit anyway, and one row that only WebKit shows.
- **(c) A jump in every engine.** The wave appears and flattens at once. It is the smallest, and Compose's 500 ms changes are lost.

**Not offered:** a cross-fade of the ring and the wave, which shows two strokes at once halfway, and a scale of the wave, which moves the crests too.

**Answered 2026-12-01 by the owner: (a),** relayed by the coordinator: _"384 Q1: (a)"_. He added that SVG had been considered and dropped before, for problems that included WebKit. That was the loading indicator's carrier, which [`RD-83`](../decisions/RD-83.md) set aside for three reasons. None of them holds for this change:

- **CSS `d` isn't in WebKit** (WebKit bug 234227). That was the WebKit problem, and this change doesn't use CSS `d`. The carrier probe's C2 read the `<animate>` on `d` morphing the path in WebKit, as in Chromium and Firefox.
- **`keySplines` take control points in [0, 1] only.** The loading indicator's `expressive.slow-spatial`, `cubic-bezier(0.39, 1.29, 0.35, 0.98)`, overshoots. This change uses `md.sys.motion.easing.standard`, `0.2 0 0 1`, and `.emphasized.accelerate`, `0.3 0 0.8 0.15`, read in tproc's `md.sys.motion` set. Both fit, and C2 read both applied in the three engines.
- **SMIL doesn't follow `prefers-reduced-motion`.** Here the element begins every change, and reads `matchMedia` at that moment. Under reduced motion it gives the change a 1 ms duration. The [reduced-motion probe](probes/reduced.txt) read both in the three engines.

`RD-88` property 4 records the answer.

## Record entries

- **[`repo:RD-88`](../decisions/RD-88.md)** — this element's surface, box, drawing, carrier, colours and reduced motion: `CP-D1` to `CP-D6`.
- **[`repo:RD-82`](../decisions/RD-82.md), [`repo:RD-84`](../decisions/RD-84.md)** and **[`repo:RD-87`](../decisions/RD-87.md)** apply as written.

The number came from `.scripts/next-id.sh` on 2026-12-01.

## Revisions

- **2026-12-01** — written, with `RD-88`, and the carrier probe in three engines.
- **2026-12-01** — _What the unit delivers_ gained the element's entries in `architecture.md`, `accessibility.md` and the README, so that #385 closes with the loading indicator's.
- **2026-12-01** — the owner answered Q1 with (a). The reduced-motion probe chose the 1 ms duration over a begin in the past, and `RD-88` property 4 records the carrier.
- **2026-12-02** — `CP-D4`: the ring and the wave are lines, because a dash on either path must end where the path cut at that share ends in each engine. The remediation of #430's proof-4 read it ([ruling](#ruling-on-cp-d4-the-paths-are-lines)).
- **2026-12-01, the ruling on `CP-D5`.** `CP-D5`'s #401 paragraph is narrowed to an indicator first drawn indeterminate, with two rows, and the [ruling](#ruling-on-cp-d5-the-limit-is-the-indicator-first-drawn-indeterminate) quotes what it said. `CP-T6`'s row after #401's sequence builds the change of mode; it said _"An amplitude's change begun after #401's sequence takes no time either, in every engine, because the element reads `matchMedia` and not the sheet."_ `CP-T7` said _"`CP-D5`'s row, a WebKit expected-fail whose title names #401."_
- **2026-12-02, the ruling on the flat indeterminate track** ([ruling](#ruling-on-the-flat-indeterminate-track)), with `RD-88` amended and `RD-82` property 4 reworded. The ruling quotes what the plan said.

## Acceptance of #430, 2026-12-02

**Accepted by the architect at `34b84fc99`,** the head of #430, against #384 and against `RD-88` with its two amendments, `RD-84` and `RD-82` as they apply to this element, read at that commit. The coordinator asked for it, in slot c. #384 has no `tier:` label, so it isn't a finding, and no _Accepted for closure_ comment is due ([findings.md](../../.agents/docs/findings.md#closing)). #430 says `Closes #384`.

**What it rests on:**

- **#384's condition holds.** `mx-circular-progress-indicator` draws determinate and indeterminate progress, flat and wavy. `verify` run 46959243641 passed at `34b84fc99`, with every job. In Chromium, Firefox and WebKit, the behaviour file passed 51 rows, the accessibility file 7 and the spec file 32. WebKit skips the forced-colours rows, for `CP-D6`'s reason. #401's row is an expected failure there. The CDP rows of the accessibility file run in Chromium alone. The visual row passed in Chromium against #431's baseline, merged at `d6d7e1a4d`.
- **The [feature proof](reviews/feature-proof-claude.md) at `1ad731451`** found proof-1 to proof-4. proof-3 was the architect's, and #401 r5 carries it. The [recheck](reviews/feature-proof-recheck-claude.md) at `e41bc1ae9` finds proof-1, proof-2 and proof-4 repaired, and `CP-D4` as [ruled](#ruling-on-cp-d4-the-paths-are-lines) holding in the three engines. It found nothing new.
- **The [review of #431's baselines](reviews/baselines-431-claude.md)** left `baselines-431-1` to the architect. The [ruling](#ruling-on-the-flat-indeterminate-track) at `1b1371ed8` amended `RD-88` and reworded `RD-82` property 4. The [recheck](reviews/baselines-431-recheck-claude.md) at `18088fa09` finds it repaired, with its witness in the three engines, and no new finding. `34b84fc99` adds only that recheck's three record files.
- **No stop condition of the plan was met.** The entry is 3247 B in Brotli, under 5 KB. `CP-D7` reads 1.33 to 1.82 ms per frame, under 2 ms. #383's trait and core keep their public surface. The runtime module is split, and no exported name changes.
- **Read by the architect at `34b84fc99`:**
  - `files.json`, `package.json`'s exports and `react.ts` list the element.
  - The template has the two `<animate>` elements of `RD-88` property 4.
  - `main.styles.css` hides the flat indeterminate track.
  - The JSDoc's `@cssprop --md-progress-indicator-track-color` says a flat indicator without `value` draws no track.
  - The page has #401's Safari sentence, and the behaviour file has #401's WebKit expected-fail row, as #401 r5 property 3 requires.
- **The status sentences.** `RD-88` names #430 for the decision and for its amendment of 2026-12-02. `RD-84` names #430 for this element. `RD-82`'s sentence named no unit, so this commit adds #392 and #410 with their merges, and #430 ([documentation.md §6](../../.agents/docs/documentation.md#a-decisions-status)).

**`main` before the merge.** The branch is six commits behind `origin/main` at `5a6afab2d`. `main`'s ruleset requires `verify` on an up-to-date branch, so the branch takes `main` before the merge. `git merge-tree` merges the two without a conflict, and the merged README lists the element once, in #416's order. Two of those commits change what `verify` runs on #430:

- #415 (`RD-89`) counts antialiased pixels in the visual comparator. The circular baseline was recorded at `ada53d2ba` with antialiased pixels excluded.
- #440 typechecks the packages with `tsrs`.

The acceptance holds across that update when the update brings only `main`'s commits and `verify` passes on it. If the circular visual row fails under `RD-89`, recording its baseline again is the owner's (`RD-13`) and changes no property here. A change to the element after `34b84fc99` needs a new acceptance.

**Open, beyond the unit:** #401, tier A, which carries this element's expected-fail row and its two Safari sentences. Not read by any record of the unit: Safari on macOS and iOS, device pixel ratios other than the runner's, and a screen reader. No new finding.

**Next:** the coordinator brings `main` into the branch and reads `verify` on it. Then the owner merges #430.
