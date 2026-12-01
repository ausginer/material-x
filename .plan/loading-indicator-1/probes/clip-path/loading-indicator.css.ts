// PROTOTYPE, not for production. Evaluated at build time like every
// `.css.ts`: the geometry runs here, and the page receives only CSS.
//
// Timing, after Compose's `LoadingIndicator.kt` with the spring replaced by
// the motion scheme:
// - a tick per shape, `expressive.slow-spatial` over its own duration (650 ms,
//   Compose's `MorphIntervalMillis`), drives the morph to the next shape and a
//   further 90° turn;
// - underneath, a linear 360° per 4666 ms (Compose's
//   `GlobalRotationDurationMillis`, which no token carries).
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import {
  SHAPE_NAMES,
  scaleFactor,
  shapePoints,
  toPolygon,
  type ShapeName,
} from './geometry.ts';

const EASING = motionEffects['expressive.slow-spatial'];
// fast-spatial's curve carries the damping ratio 0.6 that Compose's spring has;
// stretched over slow-spatial's duration, it peaks at ~1.09 near 250 ms, as the
// spring does near 280 ms.
const FAST_EASING = motionEffects['expressive.fast-spatial'];
const TICK = motionEffects['expressive.slow-spatial.duration'];
const ROTATION = '4666ms';

const SEQUENCE = SHAPE_NAMES.slice(0, 7) as readonly ShapeName[];
const SCALE = scaleFactor(SEQUENCE);
const DETERMINATE_SCALE = scaleFactor(['Circle', 'SoftBurst']);

/**
 * The pulse's shape from the spec video, as [ms into a 666.7 ms tick, share of
 * the peak]. A Catmull-Rom curve through the points is sampled into `linear()`,
 * so the page gets one easing and no curve code.
 */
const PULSE_POINTS: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [44, 0.46],
  [77, 0.97],
  [110, 1],
  [177, 0.78],
  [211, 0.59],
  [244, 0.23],
  [277, -0.05],
  [327, -0.17],
  [377, -0.07],
  [411, 0],
  [610, 0],
  [644, -0.11],
  [666.7, 0],
];

const PULSE_EASING = ((): string => {
  const p = PULSE_POINTS;
  const stops: string[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [t0, v0] = p[Math.max(i - 1, 0)]!;
    const [t1, v1] = p[i]!;
    const [t2, v2] = p[i + 1]!;
    const [t3, v3] = p[Math.min(i + 2, p.length - 1)]!;
    for (let s = 0; s < 4; s++) {
      const u = s / 4;
      const cr = (a: number, b: number, c: number, d: number): number =>
        0.5 *
        (2 * b +
          (-a + c) * u +
          (2 * a - 5 * b + 4 * c - d) * u ** 2 +
          (-a + 3 * b - 3 * c + d) * u ** 3);
      stops.push(
        `${cr(v0, v1, v2, v3).toFixed(3)} ${((cr(t0, t1, t2, t3) / 666.7) * 100).toFixed(2)}%`,
      );
    }
  }
  stops.push('0 100%');
  return `linear(${stops.join(', ')})`;
})();

const polygon = (name: ShapeName, scale = SCALE): string =>
  toPolygon(shapePoints(name, scale));

const morph = (easing: string): string =>
  [...SEQUENCE, SEQUENCE[0]!]
    .map(
      (name, i) =>
        `${((100 * i) / SEQUENCE.length).toFixed(3)}% { clip-path: ${polygon(name)}; animation-timing-function: ${easing}; }`,
    )
    .join('\n  ');

const turn = (easing: string): string =>
  [0, 1, 2, 3, 4]
    .map(
      (i) =>
        `${i * 25}% { rotate: ${i * 90}deg; animation-timing-function: ${easing}; }`,
    )
    .join('\n  ');

const styles: string = `
.loading-indicator {
  position: relative;
  inline-size: var(--loading-indicator-size, 48px);
  block-size: var(--loading-indicator-size, 48px);
  color: var(--md-sys-color-primary);
}

.loading-indicator[data-contained] {
  border-radius: 50%;
  background: var(--md-sys-color-primary-container);
  color: var(--md-sys-color-on-primary-container);
}

.loading-indicator :is(.rotation, .turn, .shape) {
  position: absolute;
  inset: 0;
}

.loading-indicator .rotation {
  animation: loading-indicator-rotation ${ROTATION} linear infinite;
}

/*
 * The tick: slow-spatial's own duration, as Compose has it, or the spec video's
 * 4666 ms / 7, which closes seven shapes in one rotation.
 */
.loading-indicator {
  --loading-indicator-tick: ${TICK};
}

.loading-indicator[data-tick='video'] {
  --loading-indicator-tick: calc(${ROTATION} / ${SEQUENCE.length});
}

.loading-indicator .turn {
  animation: loading-indicator-turn calc(4 * var(--loading-indicator-tick)) infinite;
}

.loading-indicator .shape {
  background: currentColor;
  clip-path: ${polygon('SoftBurst')};
  animation: loading-indicator-morph
    calc(${SEQUENCE.length} * var(--loading-indicator-tick)) infinite;
}

/*
 * The pulse measured in the spec video, on the Pill-to-Sunny tick: a small
 * wind-up, a broad peak ~80-130 ms in, a dip below the rest size ~330 ms in,
 * and rest by ~410 ms. 1 is the peak; the scale's peak is the custom property.
 */
.loading-indicator[data-pulse] .shape {
  animation:
    loading-indicator-morph calc(${SEQUENCE.length} * var(--loading-indicator-tick)) infinite,
    loading-indicator-pulse var(--loading-indicator-tick) infinite;
}

@keyframes loading-indicator-pulse {
  0% { scale: 1; animation-timing-function: ${PULSE_EASING}; }
  100% { scale: var(--loading-indicator-pulse, 1.04); }
}

/* The curve: slow-spatial's (default) or fast-spatial's, both over the tick. */
.loading-indicator[data-curve='fast-spatial'] .turn {
  animation-name: loading-indicator-turn-fast;
}

.loading-indicator[data-curve='fast-spatial'] .shape {
  animation-name: loading-indicator-morph-fast;
}

.loading-indicator[data-curve='fast-spatial'][data-pulse] .shape {
  animation-name: loading-indicator-morph-fast, loading-indicator-pulse;
}

/* A candidate for reduced motion: no morph and no turn, only the steady rotation. */
.loading-indicator[data-reduced-motion] :is(.turn, .shape) {
  animation: none;
}

@media (prefers-reduced-motion: reduce) {
  .loading-indicator :is(.turn, .shape) {
    animation: none;
  }
}

/* Determinate: circle to SoftBurst, and 0° to -180°, at --loading-indicator-progress. */
.loading-indicator[data-determinate] .rotation {
  animation: none;
}

.loading-indicator[data-determinate] .turn {
  animation: loading-indicator-determinate-turn 1s linear paused;
  animation-delay: calc(var(--loading-indicator-progress, 0) * -1s);
}

.loading-indicator[data-determinate] .shape {
  animation: loading-indicator-determinate-morph 1s linear paused;
  animation-delay: calc(var(--loading-indicator-progress, 0) * -1s);
}

@keyframes loading-indicator-rotation {
  from { rotate: 90deg; }
  to { rotate: 450deg; }
}

@keyframes loading-indicator-turn {
  ${turn(EASING)}
}

@keyframes loading-indicator-turn-fast {
  ${turn(FAST_EASING)}
}

@keyframes loading-indicator-morph {
  ${morph(EASING)}
}

@keyframes loading-indicator-morph-fast {
  ${morph(FAST_EASING)}
}

@keyframes loading-indicator-determinate-turn {
  from { rotate: 0deg; }
  to { rotate: -180deg; }
}

@keyframes loading-indicator-determinate-morph {
  from { clip-path: ${polygon('Circle', DETERMINATE_SCALE)}; }
  to { clip-path: ${polygon('SoftBurst', DETERMINATE_SCALE)}; }
}
`;

export default styles;
