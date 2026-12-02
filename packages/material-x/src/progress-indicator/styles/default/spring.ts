/*
 * Compose's `ProgressIndicatorDefaults.ProgressAnimationSpec`, as a CSS
 * duration and a `linear()` easing. It runs at build time only, from the token
 * package that imports it.
 *
 * The spec is a spring with no bounce at `Spring.StiffnessVeryLow` (50) and a
 * visibility threshold of 1/1000. With a mass of 1 and a damping ratio of 1,
 * the spring is critically damped: from 0 to 1 it is at `1 − (1 + ωt)e^(−ωt)`
 * at t seconds, with ω = √50 per second.
 */

const OMEGA = Math.sqrt(50);

/** The threshold within which Compose's spring stops. */
const THRESHOLD = 1 / 1000;

/** The largest gap between the easing's lines and the spring. */
const TOLERANCE = 1 / 1000;

function position(seconds: number): number {
  const x = OMEGA * seconds;

  return 1 - (1 + x) * Math.exp(-x);
}

/** The time at which a change of the whole range settles within the threshold. */
function settlingSeconds(): number {
  let low = 0;
  let high = 10;

  while (high - low > 1e-6) {
    const middle = (low + high) / 2;

    if (1 - position(middle) > THRESHOLD) {
      low = middle;
    } else {
      high = middle;
    }
  }

  return high;
}

/** The spring's duration, in whole milliseconds. */
export const SPRING_DURATION: number = Math.ceil(settlingSeconds() * 1000);

/**
 * The spring as `linear()` stops over `SPRING_DURATION`. A segment is split
 * until its line is within `TOLERANCE` of the spring at its quarter points.
 * The last stop is 1, so the change ends on the value.
 */
export function springEasing(): string {
  const duration = SPRING_DURATION / 1000;
  const at = (u: number) => position(u * duration);
  const stops: number[] = [0];

  const split = (from: number, to: number): void => {
    const off = [0.25, 0.5, 0.75].some((share) => {
      const u = from + (to - from) * share;
      const line = at(from) + (at(to) - at(from)) * share;

      return Math.abs(at(u) - line) > TOLERANCE;
    });

    if (off) {
      split(from, (from + to) / 2);
      split((from + to) / 2, to);
    } else {
      stops.push(to);
    }
  };

  split(0, 1);

  const values = stops.map((u, i) =>
    i === 0
      ? '0'
      : i === stops.length - 1
        ? '1'
        : `${Number(at(u).toFixed(4))} ${Number((u * 100).toFixed(3))}%`,
  );

  return `linear(${values.join(',')})`;
}
