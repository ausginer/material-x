import store from '@ydinjs/tproc/store/index.js';
import { shapePolygons } from './geometry.ts';
import css from './main.styles.css';
import { defaultTokens } from './tokens.ts';

/** A length token of the set, in dp. */
function length(name: string): number {
  const token = store.getToken(`md.comp.loading-indicator.${name}`)!;
  const { value } = store.select(token)!;

  return value.length!.value!;
}

const POLYGONS = shapePolygons(
  length('active-indicator.size') / length('container.width'),
);

/**
 * The pulse's shape in the spec video, as [ms into its 666.7 ms tick, share of
 * the peak], from the loading indicator research's measurement: a slight
 * wind-up before the tick, a broad peak, a dip below rest, and rest from about
 * 411 ms.
 */
const PULSE_POINTS: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [44, 0.46],
  [77, 0.97],
  [110, 1],
  [177, 0.78],
  [211, 0.59],
  [244, 0.23],
  [277, -0.05],
  [327, -0.17],
  [377, -0.07],
  [411, 0],
  [610, 0],
  [644, -0.11],
  [666.7, 0],
];

/** Four samples per segment of a Catmull-Rom curve through `PULSE_POINTS`. */
function pulseEasing(): string {
  const points = PULSE_POINTS;
  const [tick] = points.at(-1)!;
  const stops: string[] = [];

  for (let i = 0; i < points.length - 1; i++) {
    const [t0, v0] = points[Math.max(i - 1, 0)]!;
    const [t1, v1] = points[i]!;
    const [t2, v2] = points[i + 1]!;
    const [t3, v3] = points[Math.min(i + 2, points.length - 1)]!;

    for (let s = 0; s < 4; s++) {
      const u = s / 4;
      const curve = (a: number, b: number, c: number, d: number): number =>
        0.5 *
        (2 * b +
          (-a + c) * u +
          (2 * a - 5 * b + 4 * c - d) * u ** 2 +
          (-a + 3 * b - 3 * c + d) * u ** 3);
      stops.push(
        `${curve(v0, v1, v2, v3).toFixed(3)} ${((curve(t0, t1, t2, t3) / tick) * 100).toFixed(2)}%`,
      );
    }
  }

  stops.push('0 100%');

  return `linear(${stops.join(',')})`;
}

const morph = [...POLYGONS, POLYGONS[0]!]
  .map(
    (polygon, i) =>
      `${Number(((100 * i) / POLYGONS.length).toFixed(3))}%{clip-path:${polygon}}`,
  )
  .join('');

const generated = `:host::before{clip-path:${POLYGONS[0]};--_pulse-easing:${pulseEasing()}}@keyframes morph{${morph}}`;

const styles: string = [defaultTokens.value.render(), css, generated].join(
  '\n\n',
);

export default styles;
