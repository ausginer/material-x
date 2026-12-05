/*
 * The loading indicator's seven shapes, as `polygon()` values for `clip-path`.
 * It runs at build time only, from the stylesheet that imports it.
 *
 * The shapes' outlines are the shape library's, from `MaterialShapes.kt` in
 * androidx (`src/shape/definitions.ts` holds its notice). Each shape is sampled
 * as its radius at the same fixed angles around its centre, so any two shapes
 * interpolate point by point and turn around their centre. That holds because
 * these seven are star-shaped around their centre.
 */
import {
  normalized,
  SHAPES,
  type Density,
  type Point,
} from '../../../shape/definitions.ts';

const CENTER: Point = { x: 0.5, y: 0.5 };

/** The number of radii per shape. Every shape has the same count. */
export const SAMPLES = 120;

/** The density that the indicator's polygons were measured and accepted at. */
const DENSITY: Density = { arc: 24, ellipse: 360 };

/** The seven shapes, in the order the indicator morphs through them. */
const OUTLINES = [
  SHAPES['soft-burst'],
  SHAPES['cookie-9-sided'],
  SHAPES.pentagon,
  SHAPES.pill,
  SHAPES.sunny,
  SHAPES['cookie-4-sided'],
  SHAPES.oval,
];

/** A normalized shape's radii at `SAMPLES` fixed angles from its centre. */
function radii(points: readonly Point[]): number[] {
  return Array.from({ length: SAMPLES }, (_, k) => {
    const a = (2 * Math.PI * k) / SAMPLES;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    let best = 0;

    for (let i = 0; i < points.length; i++) {
      const p = points[i]!;
      const q = points[(i + 1) % points.length]!;
      const ex = q.x - p.x;
      const ey = q.y - p.y;
      const den = dx * ey - dy * ex;

      if (Math.abs(den) >= 1e-12) {
        const t = ((p.x - CENTER.x) * ey - (p.y - CENTER.y) * ex) / den;
        const s = ((p.x - CENTER.x) * dy - (p.y - CENTER.y) * dx) / den;

        if (t > 0 && s >= -1e-9 && s <= 1 + 1e-9) {
          best = Math.max(best, t);
        }
      }
    }

    return best;
  });
}

/**
 * Each shape's `polygon()`, in percent of the box, in the order the indicator
 * morphs through them.
 *
 * As `calculateScaleFactor` does, every shape is scaled by the smallest, over
 * the shapes, of the unit square's side over the diameter the shape sweeps when
 * it rotates, so no shape leaves the square at any angle. Then each is scaled
 * by `activeScale`, the shape's size over the box's.
 */
export function shapePolygons(activeScale: number): readonly string[] {
  const shapes = OUTLINES.map((outline) => radii(normalized(outline(DENSITY))));
  const fit = Math.min(...shapes.map((r) => 1 / (2 * Math.max(...r))));
  const unit = 100 * fit * activeScale;

  return shapes.map(
    (r) =>
      `polygon(${r
        .map((radius, k) => {
          const a = (2 * Math.PI * k) / SAMPLES;
          const x = 50 + Math.cos(a) * radius * unit;
          const y = 50 + Math.sin(a) * radius * unit;

          return `${x.toFixed(1)}% ${y.toFixed(1)}%`;
        })
        .join(',')})`,
  );
}
