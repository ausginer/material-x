# Progress indicators — research

**Status: research, with no plan and no decision.** Written on 2026-11-30 by the architect explainer session, from a conversation with the owner, for the epic on the loading and progress indicators. Nothing here is a `D-*`. The record is on the branch `material-x/loading-indicator-1`, beside [the loading indicator's research](../loading-indicator-1/loading-indicator-research.md).

**Planned on 2026-11-30** in [the epic's plan](../loading-indicator-1/loading-indicator-plan.md), with `repo:RD-82` and `repo:RD-83`. Its [table](../loading-indicator-1/loading-indicator-plan.md#the-researchs-open-questions) says where each open question below is answered.

Labels used below: **observed** is read in a source or measured; **inferred** is reasoned from observations; **owner** is the owner's statement or preference in the conversation.

M3 calls the component _progress indicators_, with two kinds: **linear** and **circular**. Each is **determinate** or **indeterminate**. M3 Expressive adds a **wavy** shape, a gap between the active indicator and the track, and a **stop indicator** at the linear track's end.

## Sources

- **Jetpack Compose**, `androidx-main`, read 2026-11-30, in `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`:
  - `ProgressIndicator.kt` and `WavyProgressIndicator.kt`;
  - `internal/LinearWavyProgressModifiers.kt` (last commit acea2f5c1fbe, 2026-11-04), `internal/CircularWavyProgressModifiers.kt`, `internal/ShapeUtil.kt` and `internal/AccessibilityUtil.kt`;
  - the token files `CircularProgressIndicatorTokens`, `LinearProgressIndicatorTokens`, `ProgressIndicatorTokens`, `MeasurementTokens` and `MotionTokens`, each `// VERSION: 41.1.19`;
  - `compose/animation/animation-core/.../AnimationSpec.kt`, for what `keyframes { … using … }` means.
- **MDC-Android**, `master`, read 2026-11-30: `lib/java/com/google/android/material/progressindicator/`, its `res/values/` and `res/anim/`, the motion tokens, and `docs/components/ProgressIndicator.md`.
- **material-web**, `main`, read 2026-11-30: `progress/internal/`. It implements M3 without Expressive.
- **tproc's store:** `md.comp.progress-indicator`, `md.comp.progress-indicator.linear` and `md.comp.progress-indicator.circular`. The older `md.comp.linear-progress-indicator` and `md.comp.circular-progress-indicator` sets are deprecated whole.
- **M3's spec video** `m0qw0hzu-Progress-Indicator-G.mp4`, supplied by the owner: 1352×600, 6.183 s. It isn't in the repository. It shows a determinate pair (1) and an indeterminate pair (2), each a wavy linear and a wavy circular indicator. [`spec-video/sheet.png`](probes/spec-video/sheet.png) shows its first 2.4 s.

Two research sub-agents read Compose, MDC-Android and material-web. The numbers below that decide the prototype were checked in the fetched files by this session: Compose's linear durations and delays, the circular keyframes and their easing semantics, the wave amplitude's thresholds and wave speed; MDC-Android's amplitude thresholds, gap threshold, retreat timings and wave speed.

## Tokens

Observed in tproc's store ([`checks/tokens.ts`](probes/checks/tokens.ts)), in the rendered context:

| Token | Value |
| --- | --- |
| `progress-indicator.active-indicator.color`, `.stop-indicator.color` | `md.sys.color.primary` |
| `progress-indicator.track.color` | `md.sys.color.secondary-container` |
| every `.shape` | `md.sys.shape.corner.full` |
| `linear.height`, `.with-wave.height` | 4dp, 10dp |
| `linear.active-indicator.thickness`, `.track.thickness`, `.stop-indicator.size` | 4dp each |
| `linear.track-active-indicator-space` | `md.sys.measurement.space50`, 4dp |
| `linear.stop-indicator.trailing-space` | `md.sys.measurement.space0`, 0dp |
| `linear.active-indicator.wave.amplitude`, `.wavelength` | 3dp, 40dp |
| `linear.indeterminate.active-indicator.wave.wavelength` | 20dp |
| `circular.size`, `.with-wave.size` | 40dp, 48dp |
| `circular.active-indicator.thickness`, `.track.thickness` | 4dp each |
| `circular.track-active-indicator-space` | 4dp |
| `circular.active-indicator.wave.amplitude`, `.wavelength` | 1.6dp, 15dp |

The `thick` tokens are deprecated. No token carries a duration or an easing for these indicators. Compose never reads the two amplitude tokens: it derives the linear amplitude from the height and the stroke, and the circular one from a star's geometry (observed: GitHub code search finds them only in the token files).

## Compose

Observed, unless marked.

**Determinate.**

- Linear, 240×4dp by default, round caps. The track starts at `progress + min(progress, gap)`, where the gap counts the caps. So there is no gap at 0, and the track disappears near 1. The stop indicator is a 4dp dot at the track's end. The flat indicator never shrinks it; the wavy one shrinks it by the overlap when the progress reaches it.
- Circular, 40dp, from 12 o'clock. The gap's angle is `(gap + stroke) / (π × size)` of the circle, with the canvas size and not the arc's diameter. The track runs from `sweep + min(sweep, gap)` for `1 − sweep − 2 × min(sweep, gap)`. Circular has no stop indicator.
- Progress changes aren't animated unless the app animates them. `ProgressIndicatorDefaults.ProgressAnimationSpec` is a spring; the wavy one is a 500 ms tween.

**Indeterminate linear.** Two lines in a 1750 ms cycle with no pause. Each end holds at 0, moves to 1 on emphasized accelerate, `cubic-bezier(0.3, 0, 0.8, 0.15)`, and holds at 1:

| End         | Delay  | Duration |
| ----------- | ------ | -------- |
| line 1 head | 0 ms   | 1000 ms  |
| line 1 tail | 250 ms | 1000 ms  |
| line 2 head | 650 ms | 850 ms   |
| line 2 tail | 900 ms | 850 ms   |

The track is drawn in the gaps around the lines. The wavy indicator has no stop indicator while indeterminate.

**Indeterminate circular,** 6000 ms: a linear 1080° rotation, plus four steps of 90° at 0, 1.5, 3 and 4.5 s. The arc sweeps from 10% to 87% of the circle and back. In `keyframes`, `using` applies an easing to the interval that _starts_ at its keyframe. So, as Compose runs, the steps are 300 ms linear, while its comment says _"90 degrees in 500ms"_, and the growth is linear and the shrinking is on standard. The flat indicator's indeterminate track is transparent; the wavy one's is `secondary-container`.

**Waves.**

- The determinate amplitude is `0` at progress ≤ 0.1 or ≥ 0.95, and `1` between. A change takes 500 ms: standard, `cubic-bezier(0.2, 0, 0, 1)`, when it grows, and emphasized accelerate when it shrinks. The indeterminate amplitude is 1.
- The wave travels one wavelength per second, `waveSpeed = wavelength`.
- Linear: one quadratic Bézier per half wavelength, scaled in y by the amplitude. The peak is 3dp with the defaults (inferred).
- Circular: `N = max(5, round(2πr / wavelength))` waves, 9 for 48dp (inferred). The active indicator is a `Morph` from `RoundedPolygon.circle(N)` to `RoundedPolygon.star(N, innerRadius = 0.75, …)`, with the amplitude as the morph's progress.
- Indeterminate to determinate, the wavy indicators hand off with an animation instead of a jump.

**Accessibility.** `progressBarRangeInfo` with the progress in 0..1, or `Indeterminate`. Linear indicators add 10dp of vertical semantics bounds without changing their layout.

## MDC-Android

Where it differs from Compose (observed):

- **The wave doesn't travel** by default: `waveSpeed` is 0.
- **The amplitude ramp** is 0.1 to **0.9**, against Compose's 0.95. It is the same step with the same 500 ms easings.
- **Waves:** cubic Béziers with handles 0.48 of a half wavelength. The linear wavelength is adjusted so the track holds whole cycles. On the circle, the crests touch the ring and the troughs are 2 × amplitude inside it, with `max(3, floor(2πr / wavelength))` cycles, 9 for 48dp.
- **Caps sit inside the nominal span.** The gap ramps in over the first 1% of progress, and near 100% the circular arc grows to close the ring.
- **Indeterminate linear** defaults to `disjoint`: two segments in 1800 ms with four interpolators. `contiguous` is three segments in a 333 ms cycle.
- **Indeterminate circular:** Material3Expressive's style uses **`retreat`**, with the track visible. It is 6000 ms: a 1080° rotation plus four 90° spins of **500 ms on standard**, while the arc's end grows 10% to 87% on standard over 3 s and shrinks back over 3 s. Base M3 uses `advance`.
- **Animations off** (`ANIMATOR_DURATION_SCALE` 0): circular indeterminate draws the static `ic_mtrl_arrow_circle`, determinate jumps, and the wave's phase is 0.

## material-web

M3 without Expressive (observed): no gap, no stop indicator, square ends. Determinate is `scaleX` on a bar, or `stroke-dashoffset` on an SVG circle. Indeterminate is pure CSS: linear has two bars with translate and scale keyframes over 2 s; circular has two clipped half-circles and rotations over 1333 ms and 5332 ms. There is no `prefers-reduced-motion` rule. Its CSS shows the approach and isn't reused, because the expressive motion differs.

## The spec video, measured

Observed with [`spec-video/`](probes/spec-video/): per frame at 60 fps, the dark (active) runs of both linear indicators and the dark and light angle bins of both circles ([`measure.json`](probes/spec-video/measure.json)), and fits of the easing curves to the ends of the linear lines ([`fit.mjs`](probes/spec-video/fit.mjs)).

- **Indeterminate circular matches MDC-Android's `retreat` at its own speed.** The arc grows and shrinks with a period of ~6.1 s, between ~13% and ~75% of the circle. Its tail turns ≈1440° in 6167 ms. Spins show where retreat puts them: +93° in the first 233 ms against ~42° of steady rotation; ~+40° from 1000 to 1233 ms with no spin; +186° from 1500 to 2067 ms against 102° + 90°.
- **Indeterminate linear follows Compose's curve, not its timing.** Emphasized accelerate fits every end within 1.3–3.9% RMS, better than MDC-Android's interpolators. But:

  | End | Compose: start, duration | Video: start from the first head, duration |
  | --- | --- | --- |
  | line 1 head | 0, 1000 ms | 0, 865 ms |
  | line 1 tail | 250, 1000 ms | 375, 625 ms |
  | line 2 head | 650, 850 ms | 770, 600 ms |
  | line 2 tail | 900, 850 ms | 1050, 555 ms |

  And only the track shows for ~2.1 s after each cycle: the cycle is 3.5 s. The lines run 13–38% shorter than Compose's, then pause. Inferred: the video is a motion mock-up rather than a recording of an implementation.

- **Determinate** is driven by the demo's own progress: 0 to 1 in ~1.7 s, a hold, then a reset, in a ~3.15 s cycle. It shows no timing of the component.
- **Owner:** the linear timings in the video look strangely fast.
- **The video's wave doesn't follow the tokens** (observed with [`spec-video/wave.mjs`](probes/spec-video/wave.mjs)). Per column, it takes the dark run's centre and thickness. The same measure on the prototype, at 3.7px per dp ([`checks/wave-proto.mjs`](probes/checks/wave-proto.mjs)), gives a 4dp stroke and a crest-to-trough height of 5.9dp against the tokens' 6dp. Relative to the stroke:

  |  | Crest to trough | Wavelength |
  | --- | --- | --- |
  | Tokens, Compose and MDC-Android | 1.5 strokes (6dp) | 10 strokes (40dp); indeterminate 5 (20dp) |
  | Video, determinate (1.3 s) | 0.43 strokes (6.4 of 14.8px) | 3.65 strokes (54px) |
  | Video, indeterminate (1.3 s, 4.95 s) | 0.45 strokes (6.6px) | 2.1 strokes (31.6px) |

  With a 4dp stroke, the video's wave is ~15dp long (~8.5dp indeterminate) and ±0.9dp high. No source has those values.

- **Owner:** next to the video, the prototype's wave looks too long and too high.

## The owner's rulings, 2026-11-30

- **Indeterminate linear follows Compose's known timings,** not the spec video's, and the prototype's comment says why. No overlay is built for it.
- **The wave follows the tokens,** not the spec video: 40dp and 20dp long, 3dp high.
- **Where the sources differ, Compose is the base.** The owner's reason: Google's own products mix the implementations, so one has to be chosen. This answers open questions 1, 2, 4 and 8 below: the wave travels one wavelength per second; the wave flattens at progress ≤ 0.1 and ≥ 0.95; the plain circular indicator's indeterminate track is transparent and the wavy one's is visible; and the caps and the gap are Compose's. The prototype now draws the transparent track.
- **Circular indeterminate follows MDC-Android's retreat,** an exception to the Compose base, because retreat is what Compose's own comment describes and its code doesn't do. See open question 3.

## The prototype

Untracked in the main checkout at `packages/material-x/src/progress-indicator-proto/`, as the Storybook story _Prototypes/Progress indicators → Overview_. A snapshot is in [`probes/prototype/`](probes/prototype/). Chrome only. It renders the eight combinations at once and has controls for progress, a progress loop, width, zoom, the circular motion, rate, and pause with time.

- **`geometry.ts`** builds, at build time:
  - the linear wave as a cosine of 3px, one cubic per half wavelength with MDC-Android's handles;
  - the circular wave as a 360-point polygon, `r − 1.6 × (1 − cos Nθ)` with N = 9, and the plain ring with the same points, so CSS can interpolate `d` between them. This approximates Compose's `RoundedPolygon.star` morph and follows MDC-Android's crest placement.
- **`progress-indicator.css.ts`** gives the page only CSS. Registered custom properties carry the progress, the amplitude, the wave's phase, the four ends of the linear lines, and the circular sweep, rotation and step. Each is animated by keyframes or a transition:
  - linear: the indeterminate ends on Compose's keyframes. The wave's path moves by its phase and scales by its amplitude with a non-scaling stroke. Each line is clipped between its caps' centres, and each cap is a dot that CSS puts on the wave with `cos()`. The track is three pieces around the lines, a gap away. The stop indicator shrinks as the progress reaches it;
  - circular: SVG with `pathLength=100` and dash patterns of period 100, so a dash that the phase moves past the start wraps. The phase rotates the wave one way and moves the dash the other, so the arc stays and the waves travel. The amplitude change interpolates CSS `d`;
  - the amplitude: `data-flat` at progress ≤ 0.1 or ≥ 0.95, as Compose, with Compose's two easings;
  - circular indeterminate: MDC-Android's retreat by default (`motion: mdc`), or Compose as it runs (`motion: compose`). The indeterminate track is transparent on the plain indicator and visible on the wavy one, as Compose draws it.
- **Observed in headless Chromium 158** ([`checks/`](probes/checks/)): typed arithmetic, `px / px` inside `cos()`, works. Paused screenshots at progress 0.05, 0.4 and 0.97 render as intended, with no console errors. Two defects were found and fixed:
  - a zero-size `<svg>` isn't rendered;
  - a singular `scale` hides a non-scaling stroke, so the flat wave keeps a scale of 0.001.
- **Limits:**
  - CSS `d` is missing in WebKit, and typed arithmetic was checked only in Chromium;
  - a cap is centred on the wave, so the stroke's vertical cut can show past the cap where the wave is steep: by ~0.75px at the indeterminate wavelength of 20px (inferred);
  - no reduced-motion handling, no RTL, no indeterminate-to-determinate handoff, and progress changes aren't animated;
  - live playback wasn't checked by eye in this session.

## Open questions

1. **Wave speed** — answered by the Compose base: one wavelength per second. MDC-Android's wave stands still.
2. **The amplitude ramp's upper threshold** — answered by the Compose base: 0.95. MDC-Android's is 0.9.
3. **Circular indeterminate motion** — answered by the owner: MDC-Android's retreat, as an exception to the Compose base. Compose contradicts itself here. Its comment says _"An additional rotation that moves by 90 degrees in 500ms and then rest for 1 second"_ (`ProgressIndicator.kt` L639), but its constant is 300 ms and its keyframes make each step linear. Retreat is exactly what the comment describes: 500 ms on standard, then a 1 s rest. The spec video matches retreat too.
4. **The circular indeterminate track** — answered by the Compose base: transparent for the plain indicator, `secondary-container` for the wavy one. MDC-Android's Expressive style and the video show it on both.
5. **Reduced motion.** MDC-Android draws a static icon for circular indeterminate and jumps determinate. material-web has no rule.
6. **The circular wave without CSS `d`** for WebKit: SMIL, `clip-path: shape()`, or the wave always on and only scaled.
7. **Geometry fidelity:** port `RoundedPolygon.star` and `Morph`, shared with the loading indicator's open geometry question, or keep the cosine approximation.
8. **Caps and gaps** — answered by the Compose base: Compose's caps extend past the nominal span, and its gap is full from the first pixel. MDC-Android's caps sit inside the span, and its gap ramps in over 1%.
9. **Indeterminate to determinate** handoff, and whether progress changes are animated by default.
10. **Accessibility:** the role and values, and Compose's extra 10dp of semantics bounds for linear.
11. **Engines:** typed arithmetic and every other observation here are Chromium only.

## Probes

- [`probes/prototype/`](probes/prototype/): the prototype's three files. To run them, copy them to `packages/material-x/src/progress-indicator-proto/` and run `just docs-dev` in `packages/material-x`.
- [`probes/spec-video/`](probes/spec-video/): `vid.mjs` makes a contact sheet; `measure.mjs` measures each frame; `analyze.mjs` summarises the runs and arcs; `fit.mjs` fits the easing curves. Each takes the video's path; the video isn't in the repository.
- [`probes/checks/`](probes/checks/): `tokens.ts` lists the token sets; `typed.mjs` checks typed arithmetic and `cos()`; `shots.mjs` and `probe.mjs` screenshot and inspect the story.
