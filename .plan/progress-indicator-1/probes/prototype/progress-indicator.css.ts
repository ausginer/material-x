// PROTOTYPE, not for production. Evaluated at build time like every `.css.ts`:
// the page receives only CSS.
//
// Sources: Compose's `ProgressIndicator.kt`, `WavyProgressIndicator.kt` and its
// `internal/*WavyProgressModifiers.kt` (androidx-main), and MDC-Android's
// `progressindicator/` (master). Sizes are tproc's `md.comp.progress-indicator*`.
import { circularPath, circularWaveCount } from './geometry.ts';

// Compose's MotionTokens.
const STANDARD = 'cubic-bezier(0.2, 0, 0, 1)';
const EMPHASIZED_ACCELERATE = 'cubic-bezier(0.3, 0, 0.8, 0.15)';

// Circular: 40px plain, 48px with the wave, 4px stroke, waves of 15px, 1.6px.
const FLAT_SIZE = 40;
const WAVY_SIZE = 48;
const STROKE = 4;
const WAVE_COUNT = circularWaveCount(WAVY_SIZE, STROKE, 15);
const RING_40 = circularPath(FLAT_SIZE, STROKE, WAVE_COUNT, 0);
const RING_48 = circularPath(WAVY_SIZE, STROKE, WAVE_COUNT, 0);
const WAVE_48 = circularPath(WAVY_SIZE, STROKE, WAVE_COUNT, 1.6);
// Compose's gap on the circle, `(gap + stroke) / (π × size)`, as a share of it.
const gapShare = (size: number): string =>
  ((4 + STROKE) / (Math.PI * size)).toFixed(4);

/** Compose's linear indeterminate value: 0 until `delay`, then to 1 over `duration`, of 1750 ms. */
const linearValue = (name: string, delay: number, duration: number): string => {
  const at = (ms: number): string => `${((100 * ms) / 1750).toFixed(3)}%`;
  return `@keyframes progress-indicator-${name} {
  0%, ${at(delay)} { --progress-indicator-${name}: 0; animation-timing-function: ${EMPHASIZED_ACCELERATE}; }
  ${at(delay + duration)}, 100% { --progress-indicator-${name}: 1; }
}`;
};

const numbers = [
  'progress',
  'amplitude',
  'phase',
  'head1',
  'tail1',
  'head2',
  'tail2',
  'sweep',
  'rotation',
  'step',
];

const styles: string = `
${numbers
  .map(
    (n) =>
      `@property --progress-indicator-${n} { syntax: '<number>'; inherits: true; initial-value: 0; }`,
  )
  .join('\n')}

/* ---------- Linear ---------- */

.linear-progress {
  --_gap: 4px;
  --_amplitude: 3px;
  --_wavelength: 40px;
  --_centre: 2px;
  position: relative;
  container-type: inline-size;
  inline-size: var(--progress-indicator-width, 240px);
  block-size: 4px;
  color: var(--md-sys-color-primary);
  --progress-indicator-head1: var(--progress-indicator-progress);
}

.linear-progress[data-wavy] {
  --_centre: 5px;
  block-size: 10px;
  --progress-indicator-amplitude: 1;
  transition: --progress-indicator-amplitude 500ms ${STANDARD};
}

/* Compose: no wave at progress <= 0.1 or >= 0.95; it leaves on emphasized accelerate. */
.linear-progress[data-wavy][data-flat] {
  --progress-indicator-amplitude: 0;
  transition-timing-function: ${EMPHASIZED_ACCELERATE};
}

.linear-progress[data-wavy][data-indeterminate] {
  --_wavelength: 20px;
}

/*
 * Compose's two lines over 1750 ms: heads and tails on emphasized accelerate,
 * with no pause between cycles. The spec video's lines follow the same curve
 * but run 13-38% shorter and then pause ~2 s in a 3.5 s cycle; the owner chose
 * Compose's known timings over the video's (2026-11-30).
 */
.linear-progress[data-indeterminate] {
  animation:
    progress-indicator-head1 1750ms infinite,
    progress-indicator-tail1 1750ms infinite,
    progress-indicator-head2 1750ms infinite,
    progress-indicator-tail2 1750ms infinite;
}

${linearValue('head1', 0, 1000)}
${linearValue('tail1', 250, 1000)}
${linearValue('head2', 650, 850)}
${linearValue('tail2', 900, 850)}

/* The wave travels one wavelength per second (Compose's default wave speed). */
.linear-progress .lines {
  position: absolute;
  inset: 0;
}

.linear-progress[data-wavy] .lines {
  animation: progress-indicator-phase var(--progress-indicator-phase-duration, 1s) linear infinite;
}

@keyframes progress-indicator-phase {
  to { --progress-indicator-phase: 1; }
}

.linear-progress .line {
  position: absolute;
  inset: 0;
  opacity: clamp(0, (var(--_head) - var(--_tail)) * 100000, 1);
}

.linear-progress .line.first {
  --_tail: var(--progress-indicator-tail1);
  --_head: var(--progress-indicator-head1);
}

.linear-progress .line.second {
  --_tail: var(--progress-indicator-tail2);
  --_head: var(--progress-indicator-head2);
}

/* The stroke between the caps' centres; the caps are drawn on their own. */
.linear-progress .wave {
  position: absolute;
  inset: 0;
  clip-path: inset(0 calc((1 - var(--_head)) * 100% + 2px) 0 calc(var(--_tail) * 100% + 2px));
}

/* An SVG of zero size isn't rendered, so the path is moved to the centre line instead. */
.linear-progress svg {
  position: absolute;
  inset: 0;
  inline-size: 100%;
  block-size: 100%;
  overflow: visible;
}

.linear-progress path {
  fill: none;
  stroke: currentColor;
  stroke-width: 4px;
  vector-effect: non-scaling-stroke;
  translate: calc(var(--progress-indicator-phase) * -1 * var(--_wavelength)) var(--_centre);
  /* A singular transform hides a non-scaling stroke, so the flat wave keeps a trace of its height. */
  scale: 1 max(var(--progress-indicator-amplitude), 0.001);
}

/* A cap sits on the wave: y = amplitude × cos(2π(x / wavelength + phase)). */
.linear-progress .cap {
  position: absolute;
  inset-block-start: 50%;
  inset-inline-start: var(--_x);
  inline-size: 4px;
  block-size: 4px;
  margin: -2px 0 0 -2px;
  border-radius: 50%;
  background: currentColor;
  translate: 0
    calc(
      var(--progress-indicator-amplitude) * var(--_amplitude) *
        cos((var(--_x) / var(--_wavelength) + var(--progress-indicator-phase)) * 1turn)
    );
}

.linear-progress .cap.tail { --_x: calc(var(--_tail) * 100cqw + 2px); }
.linear-progress .cap.head { --_x: calc(var(--_head) * 100cqw - 2px); }

/* The track, in up to three pieces around the lines, each a gap away. */
.linear-progress .track {
  --_g1: min(var(--_gap) * clamp(0, (var(--progress-indicator-head1) - var(--progress-indicator-tail1)) * 100000, 1), var(--progress-indicator-head1) * 100%);
  --_g2: calc(var(--_gap) * clamp(0, (var(--progress-indicator-head2) - var(--progress-indicator-tail2)) * 100000, 1));
  position: absolute;
  inset-block-start: 50%;
  inset-inline-start: var(--_from);
  inline-size: max(0px, var(--_to) - var(--_from));
  block-size: 4px;
  margin-block-start: -2px;
  border-radius: 2px;
  background: var(--md-sys-color-secondary-container);
}

.linear-progress .track.before {
  --_from: 0px;
  --_to: calc(var(--progress-indicator-tail2) * 100% - var(--_g2));
}

.linear-progress .track.between {
  --_from: calc(var(--progress-indicator-head2) * 100% + var(--_g2));
  --_to: calc(var(--progress-indicator-tail1) * 100% - var(--_g1));
}

.linear-progress .track.after {
  --_from: calc(var(--progress-indicator-head1) * 100% + var(--_g1));
  --_to: 100%;
}

/* The stop indicator: 4px at the end, shrinking as the progress meets it. */
.linear-progress .stop {
  position: absolute;
  inset-block-start: 50%;
  inset-inline-end: 0;
  --_size: clamp(0px, 100cqw - var(--progress-indicator-progress) * 100cqw, 4px);
  inline-size: var(--_size);
  block-size: var(--_size);
  translate: 0 -50%;
  border-radius: 50%;
  background: currentColor;
}

.linear-progress[data-indeterminate] .stop {
  display: none;
}

/* ---------- Circular ---------- */

.circular-progress {
  --_gap-share: ${gapShare(FLAT_SIZE)};
  inline-size: ${FLAT_SIZE}px;
  block-size: ${FLAT_SIZE}px;
  color: var(--md-sys-color-primary);
  --progress-indicator-sweep: var(--progress-indicator-progress);
}

.circular-progress[data-wavy] {
  --_gap-share: ${gapShare(WAVY_SIZE)};
  inline-size: ${WAVY_SIZE}px;
  block-size: ${WAVY_SIZE}px;
}

.circular-progress svg {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  overflow: visible;
  rotate: -90deg;
}

.circular-progress[data-wavy] svg {
  animation: progress-indicator-phase var(--progress-indicator-phase-duration, ${WAVE_COUNT}s) linear infinite;
}

.circular-progress .spin,
.circular-progress .phase {
  transform-box: view-box;
  transform-origin: 50% 50%;
}

.circular-progress .spin {
  rotate: calc((var(--progress-indicator-rotation) + var(--progress-indicator-step)) * 1deg);
}

.circular-progress .phase {
  rotate: calc(var(--progress-indicator-phase) * -360deg);
}

.circular-progress path {
  fill: none;
  stroke-width: ${STROKE};
  stroke-linecap: round;
  d: path('${RING_40}');
}

.circular-progress[data-wavy] path {
  d: path('${RING_48}');
}

.circular-progress .active {
  stroke: currentColor;
  /* A period of 100, the path's length, so a dash that the phase moves past the start wraps. */
  stroke-dasharray: calc(var(--progress-indicator-sweep) * 100) calc(100 - var(--progress-indicator-sweep) * 100);
  stroke-dashoffset: calc(var(--progress-indicator-phase) * -100);
  opacity: clamp(0, var(--progress-indicator-sweep) * 100000, 1);
}

.circular-progress[data-wavy] .active {
  d: path('${WAVE_48}');
  transition: d 500ms ${STANDARD};
}

.circular-progress[data-wavy][data-flat] .active {
  d: path('${RING_48}');
  transition-timing-function: ${EMPHASIZED_ACCELERATE};
}

/* The track after the arc, a gap away at each end (Compose's formula). */
.circular-progress .track {
  --_g: min(var(--progress-indicator-sweep), var(--_gap-share));
  --_length: calc(1 - var(--progress-indicator-sweep) - 2 * var(--_g));
  stroke: var(--md-sys-color-secondary-container);
  stroke-dasharray: calc(var(--_length) * 100) calc(100 - var(--_length) * 100);
  stroke-dashoffset: calc((var(--progress-indicator-sweep) + var(--_g)) * -100);
  opacity: clamp(0, var(--_length) * 100000, 1);
}

/* Compose: the plain indicator's indeterminate track is transparent; the wavy one's isn't. */
.circular-progress[data-indeterminate]:not([data-wavy]) .track {
  stroke: transparent;
}

/*
 * Indeterminate, MDC-Android's "retreat" (Material3Expressive's default), which
 * the spec video matches: 1080°
 * per 6 s linear, plus four 90° spins of 500 ms on standard at 0, 1.5, 3 and
 * 4.5 s; the arc grows from 10% to 87% on standard over 3 s and shrinks back.
 */
.circular-progress[data-indeterminate] {
  animation:
    progress-indicator-rotation 6000ms linear infinite,
    progress-indicator-step 6000ms infinite,
    progress-indicator-sweep 6000ms infinite;
}

@keyframes progress-indicator-rotation {
  from { --progress-indicator-rotation: 0; }
  to { --progress-indicator-rotation: 1080; }
}

@keyframes progress-indicator-step {
  0% { --progress-indicator-step: 0; animation-timing-function: ${STANDARD}; }
  8.333%, 25% { --progress-indicator-step: 90; animation-timing-function: ${STANDARD}; }
  33.333%, 50% { --progress-indicator-step: 180; animation-timing-function: ${STANDARD}; }
  58.333%, 75% { --progress-indicator-step: 270; animation-timing-function: ${STANDARD}; }
  83.333%, 100% { --progress-indicator-step: 360; }
}

@keyframes progress-indicator-sweep {
  0% { --progress-indicator-sweep: 0.1; animation-timing-function: ${STANDARD}; }
  50% { --progress-indicator-sweep: 0.87; animation-timing-function: ${STANDARD}; }
  100% { --progress-indicator-sweep: 0.1; }
}

/*
 * Compose as it runs: its \`using\` easing applies to the interval that starts at
 * that keyframe, so its spins are 300 ms linear and the growth is linear.
 */
.circular-progress[data-indeterminate][data-motion='compose'] {
  animation:
    progress-indicator-rotation 6000ms linear infinite,
    progress-indicator-step-compose 6000ms linear infinite,
    progress-indicator-sweep-compose 6000ms infinite;
}

@keyframes progress-indicator-step-compose {
  0% { --progress-indicator-step: 0; }
  5%, 25% { --progress-indicator-step: 90; }
  30%, 50% { --progress-indicator-step: 180; }
  55%, 75% { --progress-indicator-step: 270; }
  80%, 100% { --progress-indicator-step: 360; }
}

@keyframes progress-indicator-sweep-compose {
  0% { --progress-indicator-sweep: 0.1; animation-timing-function: linear; }
  50% { --progress-indicator-sweep: 0.87; animation-timing-function: ${STANDARD}; }
  100% { --progress-indicator-sweep: 0.1; }
}
`;

export default styles;
