/*
 * Readings for the spring-motion plan: each Material 3 spring token's settle
 * time, overshoot and `linear()` stop count, from rest over a unit change, with
 * mass 1, ω = √k and the damping token as the damping ratio ζ.
 *
 *     node .plan/spring-motion-1/probes/spring-readings.ts
 *
 * Its output is `../checks/spring-readings.txt`. It reads no store: the values
 * are the store's at `138bb965a`, for both motion schemes.
 */

type Spring = { name: string; k: number; zeta: number; table?: number };

const springs: Spring[] = [
  { name: 'expressive fast.spatial', k: 800, zeta: 0.6, table: 350 },
  { name: 'expressive default.spatial', k: 380, zeta: 0.8, table: 500 },
  { name: 'expressive slow.spatial', k: 200, zeta: 0.8, table: 650 },
  { name: 'expressive fast.effects', k: 3800, zeta: 1, table: 150 },
  { name: 'expressive default.effects', k: 1600, zeta: 1, table: 200 },
  { name: 'expressive slow.effects', k: 800, zeta: 1, table: 300 },
  { name: 'standard fast.spatial', k: 1400, zeta: 0.9, table: 350 },
  { name: 'standard default.spatial', k: 700, zeta: 0.9, table: 500 },
  { name: 'standard slow.spatial', k: 300, zeta: 0.9, table: 750 },
  { name: 'standard fast.effects', k: 3800, zeta: 1, table: 150 },
  { name: 'standard default.effects', k: 1600, zeta: 1, table: 200 },
  { name: 'standard slow.effects', k: 800, zeta: 1, table: 300 },
];

/** Displacement from the target and velocity at t seconds, from (x0, v0). */
function state(
  k: number,
  zeta: number,
  x0: number,
  v0: number,
  t: number,
): [number, number] {
  const w = Math.sqrt(k);

  if (zeta < 1) {
    const wd = w * Math.sqrt(1 - zeta * zeta);
    const a = x0;
    const b = (v0 + zeta * w * x0) / wd;
    const e = Math.exp(-zeta * w * t);
    const c = Math.cos(wd * t);
    const s = Math.sin(wd * t);
    const x = e * (a * c + b * s);
    const v = e * ((b * wd - zeta * w * a) * c - (a * wd + zeta * w * b) * s);
    return [x, v];
  }

  if (zeta === 1) {
    const e = Math.exp(-w * t);
    const b = v0 + w * x0;
    return [e * (x0 + b * t), e * (b - w * (x0 + b * t))];
  }

  const r = w * Math.sqrt(zeta * zeta - 1);
  const r1 = -zeta * w + r;
  const r2 = -zeta * w - r;
  const c2 = (v0 - r1 * x0) / (r2 - r1);
  const c1 = x0 - c2;
  return [
    c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t),
    c1 * r1 * Math.exp(r1 * t) + c2 * r2 * Math.exp(r2 * t),
  ];
}

/** The last time, in ms, at which |x| exceeds `threshold`, from x0 = 1. */
function settleMs(k: number, zeta: number, threshold: number): number {
  let last = 0;
  for (let ms = 0; ms <= 5000; ms += 0.1) {
    if (Math.abs(state(k, zeta, 1, 0, ms / 1000)[0]) > threshold) {
      last = ms;
    }
  }
  return Math.ceil(last);
}

function overshoot(k: number, zeta: number): number {
  let min = 0;
  for (let ms = 0; ms <= 5000; ms += 0.1) {
    min = Math.min(min, state(k, zeta, 1, 0, ms / 1000)[0]);
  }
  return -min;
}

/** `linear()` stops over `ms`, split until within `tolerance`, as spring.ts. */
function stopCount(k: number, zeta: number, ms: number, tolerance: number) {
  const at = (u: number) => 1 - state(k, zeta, 1, 0, (u * ms) / 1000)[0];
  let stops = 1;
  const split = (from: number, to: number): void => {
    const off = [0.25, 0.5, 0.75].some((share) => {
      const u = from + (to - from) * share;
      const line = at(from) + (at(to) - at(from)) * share;
      return Math.abs(at(u) - line) > tolerance;
    });
    if (off) {
      split(from, (from + to) / 2);
      split((from + to) / 2, to);
    } else {
      stops += 1;
    }
  };
  split(0, 1);
  return stops;
}

console.log(
  'spring | k | ζ | ω (1/s) | settle 0.2% (ms) | settle 1% (ms) | table (ms) | overshoot | analytic | v(0) | stops τ=1e-3',
);
for (const { name, k, zeta, table } of springs) {
  const ms = settleMs(k, zeta, 0.002);
  const analytic =
    zeta < 1 ? Math.exp((-Math.PI * zeta) / Math.sqrt(1 - zeta * zeta)) : 0;
  console.log(
    [
      name,
      k,
      zeta,
      Math.sqrt(k).toFixed(2),
      ms,
      settleMs(k, zeta, 0.01),
      table,
      `${(overshoot(k, zeta) * 100).toFixed(2)}%`,
      `${(analytic * 100).toFixed(2)}%`,
      state(k, zeta, 1, 0, 0)[1],
      stopCount(k, zeta, ms, 1e-3),
    ].join(' | '),
  );
}

// A retarget: fast.spatial pressed from 0 towards 1, released at 100 ms, so a
// new spring towards 0 starts from the position and velocity at 100 ms.
const [x, v] = state(800, 0.6, -1, 0, 0.1);
const pos = 1 + x;
console.log(
  `retarget at 100 ms: position ${pos.toFixed(4)}, velocity ${v.toFixed(3)}/s; ` +
    `reversed playback would leave at velocity ${(-v).toFixed(3)}/s`,
);
const [x2, v2] = state(800, 0.6, pos, v, 0);
console.log(
  `new segment at 0: position ${x2.toFixed(4)}, velocity ${v2.toFixed(3)}/s`,
);

// The progress indicator's spring (Compose's ProgressAnimationSpec), with its
// own threshold, and one overdamped spring, which no token uses.
console.log(
  `progress k 50 ζ 1, threshold 1/1000: settle ${settleMs(50, 1, 0.001)} ms`,
);
console.log(
  `overdamped k 400 ζ 1.5: settle 0.2% ${settleMs(400, 1.5, 0.002)} ms, ` +
    `overshoot ${(overshoot(400, 1.5) * 100).toFixed(2)}%`,
);
