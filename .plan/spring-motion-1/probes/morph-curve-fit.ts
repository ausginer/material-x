/*
 * The loading indicator's turn and morph take `expressive.fast-spatial`'s
 * easing over their own tick. This compares that easing, the derived
 * `linear()` of `RD-107` and the hand-written bezier it replaced, with
 * Compose's morph spring (damping 0.6, stiffness 200), as the loading
 * indicator's research did in `loading-indicator-1/probes/checks/curve-fit.mjs`:
 * over 650 ms, its tick, and over 4666/7 ms, this indicator's tick.
 *
 *     node .plan/spring-motion-1/probes/morph-curve-fit.ts
 *
 * Its output is `../checks/morph-curve-fit.txt`.
 */
import { springTransition } from '../../../packages/core/src/utils/spring.ts';

const bezier =
  (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 60; i++) {
      const t = (lo + hi) / 2;
      const c = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3;
      if (c < x) lo = t;
      else hi = t;
    }
    const t = (lo + hi) / 2;
    return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
  };

/** Evaluates a `linear()` easing at the input progress `x`. */
const linear = (easing: string) => {
  const parts = easing.slice('linear('.length, -1).split(',');
  const stops = parts.map((part, i) => {
    const [value, at] = part.trim().split(/\s+/);
    return [
      at
        ? parseFloat(at) / 100
        : i === 0
          ? 0
          : i === parts.length - 1
            ? 1
            : NaN,
      Number(value),
    ] as [number, number];
  });
  // A stop without a position lies halfway between its neighbours.
  for (let i = 1; i < stops.length - 1; i++) {
    if (Number.isNaN(stops[i]![0])) {
      stops[i]![0] = (stops[i - 1]![0] + stops[i + 1]![0]) / 2;
    }
  }
  return (x: number) => {
    for (let i = 1; i < stops.length; i++) {
      const [x1, y1] = stops[i]!;
      const [x0, y0] = stops[i - 1]!;
      if (x <= x1)
        return x1 === x0 ? y1 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
    return 1;
  };
};

const zeta = 0.6;
const omega = Math.sqrt(200);
const omegaD = omega * Math.sqrt(1 - zeta * zeta);
const compose = (s: number) =>
  1 -
  Math.exp(-zeta * omega * s) *
    (Math.cos(omegaD * s) +
      (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(omegaD * s));

const derived = springTransition({ stiffness: 800, damping: 0.6 });
const curves: Record<string, (x: number) => number> = {
  'bezier (0.42, 1.67, 0.21, 0.9)': bezier(0.42, 1.67, 0.21, 0.9),
  [`derived linear(), ${derived.duration} ms spring`]: linear(derived.easing),
};

for (const tick of [650, 4666 / 7]) {
  console.log(
    `tick ${tick.toFixed(1)} ms; Compose's spring peaks at`,
    (() => {
      let peak = 0;
      let at = 0;
      for (let ms = 0; ms <= tick; ms += 0.5) {
        const v = compose(ms / 1000);
        if (v > peak) {
          peak = v;
          at = ms;
        }
      }
      return `${peak.toFixed(3)} @ ${at} ms`;
    })(),
  );
  for (const [name, f] of Object.entries(curves)) {
    let peak = 0;
    let at = 0;
    let sum = 0;
    let max = 0;
    const n = 131;
    for (let i = 0; i < n; i++) {
      const ms = (i * tick) / (n - 1);
      const e = Math.abs(f(ms / tick) - compose(ms / 1000));
      sum += e * e;
      max = Math.max(max, e);
    }
    for (let ms = 0; ms <= tick; ms += 0.5) {
      const v = f(ms / tick);
      if (v > peak) {
        peak = v;
        at = ms;
      }
    }
    const at500 = tick > 660 ? `, at 500 ms ${f(500 / tick).toFixed(4)}` : '';
    console.log(
      `  ${name}: peak ${peak.toFixed(3)} @ ${at} ms, rms ${Math.sqrt(sum / n).toFixed(3)}, max ${max.toFixed(3)}${at500}`,
    );
  }
}
