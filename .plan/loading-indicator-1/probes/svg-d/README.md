# Probe: an SVG `d` carrier and Compose's spring, Chrome only

The first visual prototype of M3 Expressive's loading indicator, set aside on 2026-11-27 in favour of an HTML element with `clip-path`. It ran as the Storybook story _Prototypes/Loading indicator_ from `packages/material-x/src/loading-indicator-proto/`. To run it again, copy the three source files back there. The story's imports are relative, apart from tproc's motion effects.

## What it holds

- `geometry.ts` builds Compose's seven indeterminate shapes and the determinate pair from `MaterialShapes.kt`'s vertices, roundings, repetitions and transforms. It doesn't port `androidx.graphics.shapes.Morph`: each shape is sampled as a radius at 240 fixed angles around its center, so any two shapes interpolate point by point. Corners are circular arcs with no smoothing.
- `motion.ts` turns Compose's `LoadingIndicator.kt` timing into `linear()` easings. It holds the spring (damping ratio 0.6, stiffness 200, visibility threshold 0.1), its duration estimate (~298 ms), and a cubic-bezier evaluator for tproc's motion effects. Its modes:
  - `compose`, what Compose draws;
  - `settled`, the spring over the whole tick;
  - `clamped`, the morph without overshoot, as Compose's comment says it means;
  - `spatial`, a motion-effects curve in place of the spring.

  The owner switched `spatial` from `expressive.default-spatial` to `expressive.slow-spatial` while comparing the motion with the spec's video. The comments still name default-spatial.

- `loading-indicator.svg-d.stories.tsx` renders two carriers side by side: an inline `<svg>` whose `<path>` animates CSS `d` and whose `<g>` layers animate `rotate`, and a `<div>` with `clip-path: polygon()`.

## Observations, headless Chromium from the locked `playwright`

- Both CSS `d` and `clip-path: polygon()` interpolate between 240-point shapes. With a `linear()` easing above 1, the interpolation extrapolates: at 278 ms, the first path point was at 83.06 against a target of 82.45. At ~298 ms it jumped to the target.
- With every animation paused at one time, the two carriers render the same frame.
- In screenshots of live playback, the two carriers showed different phases. The cause wasn't established.

## Why it was set aside

- WebKit has no CSS `d` (WebKit bug 234227), so the SVG carrier needs SMIL to reach all three engines.
- SMIL's `keySplines` take control points in [0, 1] only. `expressive.slow-spatial`, `cubic-bezier(0.39, 1.29, 0.35, 0.98)`, overshoots, so SMIL would need extra path keyframes for the overshoot.
- SMIL doesn't follow `prefers-reduced-motion`, while one CSS media query covers the HTML carrier.
- `expressive.slow-spatial`'s duration, 650 ms, equals Compose's `MorphIntervalMillis`. So CSS can use the token's curve as each keyframe's timing function, and the spring and `linear()` code becomes unnecessary.
