/*
 * The circular indicator's paths, in a 48 × 48 box: the stroke's centre on the
 * circle of radius 22, and the wave `22 − 1.6 × (1 − cos 9θ)`, with θ
 * clockwise from 12 o'clock, so each path starts at 12 o'clock. The wave and
 * the ring are the same cubics at amplitudes 1 and 0, so an `<animate>`
 * interpolates between them. The track is the ring too, so the dashes of both
 * paths measure the same length. The template carries them, and CSS scales
 * them with the box.
 */

/** `md.comp.progress-indicator.circular.with-wave.size`, the paths' box. */
export const BOX = 48;

/** The radius of the stroke's centre: the box less a 4dp stroke, halved. */
const RADIUS = (BOX - 4) / 2;

/** `active-indicator.wave.amplitude`: the crests' depth on each side. */
const AMPLITUDE = 1.6;

/**
 * Compose's `max(5, round(2πr / wavelength))` crests, with the 15dp
 * `active-indicator.wave.wavelength`: 9.
 */
export const CRESTS: number = Math.max(
  5,
  Math.round((2 * Math.PI * RADIUS) / 15),
);

/**
 * The handles' scale of each cubic of a crest, against the Hermite cubic's
 * span / 3, at amplitude 1. Three cubics per crest are the fewest whose centre
 * line is within 0.05dp of the cosine: two reach 0.05dp at best. The scales
 * are the ones with the least largest error, 0.009dp, by a search in steps of
 * 0.01. The ring takes the Hermite cubic's own handles.
 */
const HANDLES = [1.1, 1.13, 1.1] as const;

type Point = readonly [x: number, y: number];

const round = (n: number) => Number(n.toFixed(2));

/** A point of the curve at θ, and its derivative by θ. */
function curve(amplitude: number, theta: number): readonly [Point, Point] {
  const r = RADIUS - amplitude * AMPLITUDE * (1 - Math.cos(CRESTS * theta));
  const dr = -amplitude * AMPLITUDE * CRESTS * Math.sin(CRESTS * theta);
  const sin = Math.sin(theta);
  const cos = Math.cos(theta);

  return [
    [BOX / 2 + r * sin, BOX / 2 - r * cos],
    [dr * sin + r * cos, -dr * cos + r * sin],
  ];
}

/**
 * The cubics of the curve at `amplitude`, each the Hermite cubic of its span,
 * as absolute points: [start, control 1, control 2, end].
 */
export function cubics(amplitude: number): ReadonlyArray<readonly Point[]> {
  const count = CRESTS * HANDLES.length;
  const span = (2 * Math.PI) / count;

  return Array.from({ length: count }, (_, i) => {
    const [p0, d0] = curve(amplitude, i * span);
    const [p1, d1] = curve(amplitude, (i + 1) * span);
    const k = (span / 3) * (1 + amplitude * (HANDLES[i % HANDLES.length]! - 1));

    return [
      p0,
      [p0[0] + d0[0] * k, p0[1] + d0[1] * k],
      [p1[0] - d1[0] * k, p1[1] - d1[1] * k],
      p1,
    ];
  });
}

/** The radius of the curve at `amplitude`, at the angle of a point. */
export function radiusAt(amplitude: number, [x, y]: Point): number {
  const theta = Math.atan2(x - BOX / 2, BOX / 2 - y);

  return RADIUS - amplitude * AMPLITUDE * (1 - Math.cos(CRESTS * theta));
}

/** The path's `d` at `amplitude`, in absolute cubics. */
export function circlePath(amplitude: number): string {
  const segments = cubics(amplitude);
  const [x, y] = segments[0]![0]!;

  return `M${round(x)} ${round(y)}${segments
    .map(
      ([, c1, c2, end]) =>
        `C${[c1!, c2!, end!].map(([px, py]) => `${round(px)} ${round(py)}`).join(' ')}`,
    )
    .join('')}Z`;
}
