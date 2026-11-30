// PROTOTYPE, not for production. The timing of Compose's `LoadingIndicator.kt`
// (androidx-main), turned into CSS `linear()` easings.
//
// Each 650 ms tick, a spring (damping ratio 0.6, stiffness 200, visibility
// threshold 0.1) drives the morph to the next shape and turns the shape 90°
// more. A linear rotation of 360° per 4666 ms runs underneath.

import motionEffects from '@ydinjs/tproc/default/motion-effects.js';

export const MORPH_INTERVAL_MS = 650;
export const GLOBAL_ROTATION_MS = 4666;
export const SHAPE_COUNT = 7;

const DAMPING_RATIO = 0.6;
const STIFFNESS = 200;
const VISIBILITY_THRESHOLD = 0.1;

const omega = Math.sqrt(STIFFNESS);
const decay = DAMPING_RATIO * omega;
const omegaD = omega * Math.sqrt(1 - DAMPING_RATIO ** 2);

/** The spring's value at `t` seconds, from 0 toward 1, at rest at the start. */
export function spring(t: number): number {
  return (
    1 -
    Math.exp(-decay * t) *
      (Math.cos(omegaD * t) + (decay / omegaD) * Math.sin(omegaD * t))
  );
}

/**
 * Compose's duration estimate for an underdamped spring
 * (`estimateAnimationDurationMillis`), in seconds. At that time the animation
 * reports the target, so the value jumps from the spring's to 1.
 */
export const SPRING_END_S: number = (() => {
  const c1 = -1 / VISIBILITY_THRESHOLD;
  const c2 = (0 - -decay * c1) / omegaD;
  return Math.log(1 / Math.hypot(c1, c2)) / -decay;
})();

/** `expressive.default-spatial` from tproc's motion effects, in milliseconds. */
const SPATIAL = (() => {
  const [x1, y1, x2, y2] = motionEffects['expressive.slow-spatial']
    .match(/-?\d*\.?\d+/g)!
    .map(Number) as [number, number, number, number];
  const duration = Number.parseFloat(
    motionEffects['expressive.slow-spatial.duration'],
  );
  return { x1, y1, x2, y2, duration };
})();

export const SPATIAL_DURATION_MS: number = SPATIAL.duration;

/** CSS `cubic-bezier()` at input progress `x`. */
function bezier(x: number): number {
  const { x1, y1, x2, y2 } = SPATIAL;
  const at = (a: number, b: number, t: number): number =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (at(x1, x2, mid) < x) lo = mid;
    else hi = mid;
  }
  return at(y1, y2, (lo + hi) / 2);
}

/**
 * - `compose`: what Compose draws. The morph and the turn overshoot, and both
 *   jump to the target when the spring's estimated duration ends (~298 ms).
 * - `settled`: the spring runs out the whole tick, with no jump.
 * - `clamped`: what Compose's comment says it means. The morph stops at 1 and
 *   doesn't overshoot, and only the turn overshoots.
 * - `spatial`: Compose's spring replaced by the motion scheme's
 *   `expressive.default-spatial`, for the morph and the turn, then a rest until
 *   the next tick.
 */
export type SpringMode = 'compose' | 'settled' | 'clamped' | 'spatial';

export const SPRING_MODES: readonly SpringMode[] = [
  'compose',
  'settled',
  'clamped',
  'spatial',
];

export type Layer = 'morph' | 'turn';

/** Where the layer's motion ends in a tick, as a share of the tick. */
export function motionEnd(mode: SpringMode): number {
  if (mode === 'settled') return 1;
  if (mode === 'spatial') return SPATIAL.duration / MORPH_INTERVAL_MS;
  return SPRING_END_S / (MORPH_INTERVAL_MS / 1000);
}

/** The layer's progress across one tick, `u` from 0 to 1. */
export function tickProgress(
  mode: SpringMode,
  layer: Layer,
  u: number,
): number {
  const t = (u * MORPH_INTERVAL_MS) / 1000;
  if (mode === 'settled') return u >= 1 ? 1 : spring(t);
  if (mode === 'spatial') {
    const end = motionEnd(mode);
    return u >= end ? 1 : bezier(u / end);
  }
  if (t >= SPRING_END_S) return 1;
  const value = spring(t);
  return mode === 'clamped' && layer === 'morph' ? Math.min(value, 1) : value;
}

/** A `linear()` easing for one tick of the layer. */
export function tickEasing(mode: SpringMode, layer: Layer): string {
  const stops: string[] = [];
  const push = (value: number, u: number): void => {
    stops.push(`${value.toFixed(4)} ${(u * 100).toFixed(3)}%`);
  };
  const end = motionEnd(mode);
  const steps = 60;
  for (let i = 0; i < steps; i++) {
    const u = (end * i) / steps;
    push(tickProgress(mode, layer, u), u);
  }
  if (mode === 'settled') {
    push(1, 1);
  } else if (mode === 'spatial') {
    // The curve ends at 1 by itself, then rests.
    push(1, end);
    push(1, 1);
  } else {
    // The value just before the end, then the jump to the target.
    const before = (SPRING_END_S * 0.9999 * 1000) / MORPH_INTERVAL_MS;
    push(tickProgress(mode, layer, before), end);
    push(1, end);
    push(1, 1);
  }
  return `linear(${stops.join(', ')})`;
}
