/*
 * The circular indicator's paths, in a 48 × 48 box: the stroke's centre on the
 * circle of radius 22, and the wave `22 − 1.6 × (1 − cos 9θ)`, with θ
 * clockwise from 12 o'clock, so each path starts at 12 o'clock. The wave and
 * the ring are the same lines at amplitudes 1 and 0, so an `<animate>`
 * interpolates between them. The track is the ring too, so the dashes of both
 * paths measure the same length. The template carries them, and CSS scales
 * them with the box.
 *
 * Lines, not cubics: an engine walks a dash along a curve by flattening it at
 * a tolerance in device pixels, and measures `pathLength` at another, so on
 * the wave's cubics a dash ended up to about 3° from its share of the path, by
 * engine and by size. Each engine measures a line exactly.
 */
/** `md.comp.progress-indicator.circular.with-wave.size`, the paths' box. */
export const BOX = 48;

/** The radius of the stroke's centre: the box less a 4dp stroke, halved. */
export const RADIUS: number = (BOX - 4) / 2;

/** `active-indicator.wave.amplitude`: the crests' depth on each side. */
export const AMPLITUDE = 1.6;

/**
 * Compose's `max(5, round(2πr / wavelength))` crests, with the 15dp
 * `active-indicator.wave.wavelength`: 9.
 */
export const CRESTS: number = Math.max(
  5,
  Math.round((2 * Math.PI * RADIUS) / 15),
);

/**
 * The lines' points, 14 per crest: the fewest per crest whose lines are
 * within 0.05dp of the cosine after rounding. 13 per crest reach 0.057dp.
 */
const POINTS = CRESTS * 14;

type Point = readonly [x: number, y: number];

/** A number to 0.01, without a leading zero. */
const format = (n: number) =>
  String(Number(n.toFixed(2))).replace(/^(-?)0\./u, '$1.');

/** The curve's points at `amplitude`, rounded to 0.01. */
function points(amplitude: number): readonly Point[] {
  return Array.from({ length: POINTS }, (_, i) => {
    const theta = (2 * Math.PI * i) / POINTS;
    const r = RADIUS - amplitude * AMPLITUDE * (1 - Math.cos(CRESTS * theta));

    return [
      Number((BOX / 2 + r * Math.sin(theta)).toFixed(2)),
      Number((BOX / 2 - r * Math.cos(theta)).toFixed(2)),
    ];
  });
}

/** The radius of the curve at `amplitude`, at the angle of a point. */
export function radiusAt(amplitude: number, [x, y]: Point): number {
  const theta = Math.atan2(x - BOX / 2, BOX / 2 - y);

  return RADIUS - amplitude * AMPLITUDE * (1 - Math.cos(CRESTS * theta));
}

/**
 * The path's `d` at `amplitude`: the first point, then each line relative to
 * the one before, between the rounded points.
 */
export function circlePath(amplitude: number): string {
  const [first, ...rest] = points(amplitude);
  let [x, y] = first!;

  return `M${format(x)} ${format(y)}l${rest
    .map(([px, py]) => {
      const line = `${format(px - x)} ${format(py - y)}`;
      [x, y] = [px, py];
      return line;
    })
    .join(' ')}z`;
}
