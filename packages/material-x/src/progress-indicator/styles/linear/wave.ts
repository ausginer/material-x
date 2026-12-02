/*
 * The linear indicator's wave, `y = cos(2πx / 20)`, as one cubic per half
 * wavelength with MDC-Android's handles (`WAVE_SMOOTHNESS`, 0.48). The
 * template carries it, and CSS scales it to the wavelength and the amplitude.
 */

/** The wavelength of the path, in its own units. */
export const WAVE_PATH_WAVELENGTH = 20;

/**
 * The path's length, in its own units: the widest box that the indicator
 * covers, 3840px, plus a wavelength for the travel. At a wavelength of
 * `WAVE_PATH_WAVELENGTH` the path covers that box; at a longer one, more.
 */
export const WAVE_PATH_LENGTH: number = 3840 + WAVE_PATH_WAVELENGTH * 2;

/** The path's `d`, in relative commands, so each wavelength reads the same. */
export function wavePath(): string {
  const half = WAVE_PATH_WAVELENGTH / 2;
  const handle = 0.48 * half;
  const down = `c${handle} 0 ${half - handle}-2 ${half}-2`;
  const up = `c${handle} 0 ${half - handle} 2 ${half} 2`;

  return `M0 1${(down + up).repeat(WAVE_PATH_LENGTH / WAVE_PATH_WAVELENGTH)}`;
}
