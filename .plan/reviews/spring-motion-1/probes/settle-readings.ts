/*
 * Feature proof of #524 at 27dc05b9a: independent settle times for the
 * scheme springs, by an integer-millisecond scan with a 1 µs sub-scan, and
 * the last segment's largest gap from the spring in each derived easing.
 *
 *     node .plan/reviews/spring-motion-1/probes/settle-readings.ts
 *
 * Output: ../checks/settle-readings.txt. Imports the core source for the easing only.
 */
import { springTransition } from '../../../../packages/core/src/utils/spring.ts';

function x(k: number, z: number, t: number): number {
  const w = Math.sqrt(k);
  if (z < 1) {
    const wd = w * Math.sqrt(1 - z * z);
    return (
      -Math.exp(-z * w * t) *
      (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t))
    );
  }
  if (z === 1) return -Math.exp(-w * t) * (1 + w * t);
  const r = w * Math.sqrt(z * z - 1);
  const r1 = -z * w + r;
  const r2 = -z * w - r;
  const c2 = (0 - r1 * -1) / (r2 - r1);
  return (-1 - c2) * Math.exp(r1 * t) + c2 * Math.exp(r2 * t);
}

/** Last time |x| > bound, scanning microseconds as integers up to 5 s. */
function lastExceed(k: number, z: number, bound: number): number {
  let last = 0;
  for (let us = 0; us <= 5_000_000; us += 1) {
    if (Math.abs(x(k, z, us / 1e6)) > bound) last = us;
  }
  return last / 1000;
}

const springs: Array<[string, number, number, number?]> = [
  ['fast.spatial expressive', 800, 0.6],
  ['default.spatial expressive', 380, 0.8],
  ['slow.spatial expressive', 200, 0.8],
  ['fast.effects', 3800, 1],
  ['default.effects', 1600, 1],
  ['slow.effects', 800, 1],
  ['fast.spatial standard', 1400, 0.9],
  ['default.spatial standard', 700, 0.9],
  ['slow.spatial standard', 300, 0.9],
  ['overdamped k400 z1.5', 400, 1.5],
  ['progress k50 z1 @1/1000', 50, 1, 0.001],
];

for (const [name, k, z, threshold = 0.002] of springs) {
  const lastMs = lastExceed(k, z, threshold);
  const { duration, easing } = springTransition(
    { stiffness: k, damping: z },
    threshold,
  );
  const stops = /^linear\((.*)\)$/u
    .exec(easing)![1]!
    .split(',')
    .map((s, i, all) => {
      const [v, p] = s.split(' ');
      return [
        p ? parseFloat(p) / 100 : i === 0 ? 0 : 1,
        parseFloat(v!),
      ] as const;
    });
  const [o0, v0] = stops.at(-2)!;
  let worst = 0;
  for (let i = 0; i <= 1000; i += 1) {
    const o = o0 + ((1 - o0) * i) / 1000;
    const line = v0 + ((1 - v0) * (o - o0)) / (1 - o0);
    worst = Math.max(
      worst,
      Math.abs(line - (1 + x(k, z, (o * duration) / 1000))),
    );
  }
  const step = Math.abs(x(k, z, duration / 1000));
  console.log(
    `${name}: last |x|>${threshold} at ${lastMs.toFixed(3)} ms -> ${Math.ceil(lastMs + 1e-9) === lastMs ? lastMs + 1 : Math.ceil(lastMs)} ms; springTransition ${duration} ms; final step ${step.toFixed(5)}; last segment from ${(o0 * 100).toFixed(3)}%, largest gap ${worst.toFixed(5)}; stops ${stops.length}`,
  );
}
