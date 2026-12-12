/*
 * How far the press value of the fast spatial spring (stiffness 800, damping
 * 0.6) leaves [0, 1] for a press from rest, its release at any time, and a
 * second press at any time after that release, from `repo:RD-106` point 1's
 * closed form. Prints the extremes and the corner they give for a resting
 * corner of 4px and a pressed one of 16px (`repo:RD-164` property 4).
 *
 *     node .plan/spring-list-press-1/probes/press-extent.ts
 */
const STIFFNESS = 800;
const DAMPING = 0.6;
const REST = 4;
const PRESSED = 16;

const omega = Math.sqrt(STIFFNESS);
const decay = DAMPING * omega;
const omegaD = omega * Math.sqrt(1 - DAMPING * DAMPING);

/** The displacement from the target and its velocity, `t` seconds in. */
function state(
  displacement: number,
  velocity: number,
  t: number,
): readonly [number, number] {
  const b = (velocity + decay * displacement) / omegaD;
  const e = Math.exp(-decay * t);
  const cos = Math.cos(omegaD * t);
  const sin = Math.sin(omegaD * t);
  const x = e * (displacement * cos + b * sin);
  const v = -decay * x + e * omegaD * (b * cos - displacement * sin);
  return [x, v];
}

/** The value's least and greatest over 1 s of a spring to `target`. */
function extent(
  value: number,
  velocity: number,
  target: number,
): readonly [number, number] {
  let min = Infinity;
  let max = -Infinity;
  for (let t = 0; t <= 1; t += 1e-4) {
    const x = target + state(value - target, velocity, t)[0];
    min = Math.min(min, x);
    max = Math.max(max, x);
  }
  return [min, max];
}

const STEP = 1e-3;
let pressMax = -Infinity;
let releaseMin = Infinity;
let releaseAt = 0;
let repressMax = -Infinity;
let repressAt: readonly [number, number] = [0, 0];

pressMax = extent(0, 0, 1)[1];

for (let r = 0; r <= 0.4; r += STEP) {
  const [d, v] = state(-1, 0, r);
  const [min] = extent(1 + d, v, 0);
  if (min < releaseMin) {
    releaseMin = min;
    releaseAt = r;
  }
  for (let q = 0; q <= 0.4; q += 4 * STEP) {
    const [d2, v2] = state(1 + d, v, q);
    const [, max] = extent(d2, v2, 1);
    if (max > repressMax) {
      repressMax = max;
      repressAt = [r, q];
    }
  }
}

const corner = (press: number) => REST + (PRESSED - REST) * press;
const ms = (s: number) => `${Math.round(s * 1000)} ms`;

console.log(
  `press from rest: greatest ${pressMax.toFixed(4)}, corner ${corner(pressMax).toFixed(2)}px`,
);
console.log(
  `release at any time: least ${releaseMin.toFixed(4)} (released at ${ms(releaseAt)}), corner ${corner(releaseMin).toFixed(2)}px`,
);
console.log(
  `second press after a release: greatest ${repressMax.toFixed(4)} (released at ${ms(repressAt[0])}, pressed ${ms(repressAt[1])} later), corner ${corner(repressMax).toFixed(2)}px`,
);
