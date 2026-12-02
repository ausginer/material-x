// PROTOTYPE, not for production. Wave paths for the progress indicators,
// computed at build time.

const round = (n: number): string => String(Math.round(n * 100) / 100);

/** The length of the linear wave path, in px: the widest track plus a wavelength. */
export const LINEAR_WAVE_LENGTH: number = 2000;

/**
 * A linear wave `y = amplitude × cos(2πx / wavelength)` from x = 0, as one cubic
 * per half wavelength with MDC-Android's handles (`WAVE_SMOOTHNESS` 0.48).
 */
export function linearWavePath(
  wavelength: number,
  amplitude: number,
  length: number = LINEAR_WAVE_LENGTH,
): string {
  const half = wavelength / 2;
  const handle = 0.48 * half;
  let d = `M0 ${round(amplitude)}`;
  for (let i = 0, x = 0; x < length; i++, x += half) {
    const y0 = i % 2 ? -amplitude : amplitude;
    d += `C${round(x + handle)} ${round(y0)} ${round(x + half - handle)} ${round(-y0)} ${round(x + half)} ${round(-y0)}`;
  }
  return d;
}

/** Compose's wave count: `max(5, round(2πr / wavelength))`, r on the stroke's centre line. */
export function circularWaveCount(
  size: number,
  stroke: number,
  wavelength: number,
): number {
  return Math.max(
    5,
    Math.round((2 * Math.PI * ((size - stroke) / 2)) / wavelength),
  );
}

/**
 * A ring on the stroke's centre line, clockwise from 3 o'clock, with `count`
 * waves whose crests touch the ring and whose troughs are 2 × amplitude inside
 * it, as MDC-Android draws them. Amplitude 0 gives the plain ring with the same
 * point count, so CSS can interpolate `d` between the two.
 */
export function circularPath(
  size: number,
  stroke: number,
  count: number,
  amplitude: number,
  points = 360,
): string {
  const c = size / 2;
  const r = (size - stroke) / 2;
  let d = '';
  for (let k = 0; k < points; k++) {
    const a = (2 * Math.PI * k) / points;
    const radius = r - amplitude * (1 - Math.cos(count * a));
    d += `${k ? 'L' : 'M'}${round(c + radius * Math.cos(a))} ${round(c + radius * Math.sin(a))}`;
  }
  return `${d}Z`;
}
