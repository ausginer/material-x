/*
 * The shape library's sampler: each shape as a `polygon()` of `POINTS` points
 * that keeps every corner. It runs at build time only.
 */
import {
  normalized,
  SHAPES,
  type Density,
  type Point,
  type ShapeName,
} from './definitions.ts';

/** The number of points of every shape's polygon. */
export const POINTS = 120;

/** The density of the outlines that the polygons are taken from. */
export const DENSITY: Density = { arc: 48, ellipse: 2880 };

/** A place where the outline turns more than this, in radians, is a corner. */
const CORNER_TURN = (25 * Math.PI) / 180;

/** The length of outline over which a turn is measured, in the unit square. */
const CORNER_SPAN = 0.012;

/** The weight of a stretch's turning, added to its length. */
const TURN_WEIGHT = 0.06;

/** The weight of the angle a stretch sweeps around the centre. */
const SWEEP_WEIGHT = 0.3;

const CENTER = 0.5;

function area(points: readonly Point[]): number {
  let sum = 0;

  for (let i = 0; i < points.length; i++) {
    const p = points[i]!;
    const q = points[(i + 1) % points.length]!;
    sum += p.x * q.y - q.x * p.y;
  }

  return sum / 2;
}

function distance(p: Point, q: Point): number {
  return Math.hypot(q.x - p.x, q.y - p.y);
}

/** The absolute angle between two directions, in radians, from 0 to π. */
function angleBetween(a: number, b: number): number {
  const d = Math.abs(b - a);

  return d > Math.PI ? 2 * Math.PI - d : d;
}

/**
 * The outline without repeated points, clockwise on the screen, starting where
 * the horizontal line through the centre leaves the shape on the right.
 */
function startOutline(outline: readonly Point[]): Point[] {
  let points = outline.filter(
    (p, i) => distance(p, outline[(i + 1) % outline.length]!) > 1e-9,
  );

  // With y pointing down, a positive area runs clockwise on the screen.
  if (area(points) < 0) {
    points = points.toReversed();
  }

  let start = 0;
  let crossing: Point = { x: -Infinity, y: CENTER };

  for (let i = 0; i < points.length; i++) {
    const p = points[i]!;
    const q = points[(i + 1) % points.length]!;

    if ((p.y - CENTER) * (q.y - CENTER) <= 0 && p.y !== q.y) {
      const x = p.x + ((CENTER - p.y) / (q.y - p.y)) * (q.x - p.x);

      if (x > crossing.x) {
        crossing = { x, y: CENTER };
        start = i + 1;
      }
    }
  }

  const rest = [...points.slice(start), ...points.slice(0, start)];

  return distance(rest[0]!, crossing) > 1e-9
    ? [crossing, ...rest]
    : [crossing, ...rest.slice(1)];
}

/**
 * The indices of the corners: where the outline turns more than
 * `CORNER_TURN` across `CORNER_SPAN` of its length, at the sharpest point of
 * that turn, so a small rounded corner counts as one corner.
 */
function findCorners(points: readonly Point[], turns: readonly number[]) {
  const along = [0];

  for (let i = 1; i < points.length; i++) {
    along.push(along[i - 1]! + distance(points[i - 1]!, points[i]!));
  }

  const perimeter = along.at(-1)! + distance(points.at(-1)!, points[0]!);
  const near = (i: number, j: number): boolean => {
    const d = Math.abs(along[i]! - along[j]!);

    return Math.min(d, perimeter - d) < CORNER_SPAN;
  };

  return turns.flatMap((turn, i) => {
    if (turn < CORNER_TURN) {
      return [];
    }

    // Ties go to the first point of the turn.
    for (
      let o = 1;
      o < points.length && near(i, (i + o) % points.length);
      o++
    ) {
      if (turns[(i + o) % points.length]! > turn) {
        return [];
      }
    }

    for (
      let o = 1;
      o < points.length && near(i, (i - o + points.length) % points.length);
      o++
    ) {
      if (turns[(i - o + points.length) % points.length]! >= turn) {
        return [];
      }
    }

    return [i];
  });
}

/** How far the outline turns across `CORNER_SPAN` around each point. */
function measureTurns(points: readonly Point[]): number[] {
  const at = (i: number): Point => points.at(i % points.length)!;
  const reach = (i: number, step: -1 | 1): Point => {
    // The point that the walk has reached.
    let j = i;

    for (
      let d = 0;
      d < CORNER_SPAN && Math.abs(j - i) < points.length;
      j += step
    ) {
      d += distance(at(j), at(j + step));
    }

    return at(j);
  };

  return points.map((p, i) => {
    const a = reach(i, -1);
    const b = reach(i, 1);

    return angleBetween(
      Math.atan2(p.y - a.y, p.x - a.x),
      Math.atan2(b.y - p.y, b.x - p.x),
    );
  });
}

/**
 * `POINTS` points of a normalized outline, clockwise on the screen. Point 0 is
 * where the horizontal line through the centre leaves the shape on the right.
 * Every corner is a point, and so is each place where the outline reaches a
 * side of the box. The others are spread by a weighted length, which
 * adds the outline's turning and the angle it sweeps around the centre, so
 * there are more of them where the outline curves.
 */
export function samplePoints(outline: readonly Point[]): Point[] {
  const points = startOutline(outline);
  const turns = measureTurns(points);
  const corners = findCorners(points, turns);
  const isCorner = new Set(corners);
  // The points where the outline reaches the box's sides are kept too, so the
  // polygon spans the box as the outline does.
  const extremes = (['x', 'y'] as const).flatMap((axis) => {
    const values = points.map((p) => p[axis]);

    return [
      values.indexOf(Math.min(...values)),
      values.indexOf(Math.max(...values)),
    ];
  });
  const anchors = [...new Set([0, ...corners, ...extremes])].toSorted(
    (a, b) => a - b,
  );

  if (anchors.length > POINTS) {
    throw new RangeError(`${anchors.length} corners`);
  }

  // The weighted length from point 0 to each point, and to point 0 again.
  const weighted = [0];

  for (let i = 1; i <= points.length; i++) {
    const p = points[i - 1]!;
    const q = points[i % points.length]!;
    const after = points[(i + 1) % points.length]!;
    // The turn at the stretch's end, which a corner doesn't add.
    const turn = isCorner.has(i % points.length)
      ? 0
      : angleBetween(
          Math.atan2(q.y - p.y, q.x - p.x),
          Math.atan2(after.y - q.y, after.x - q.x),
        );
    let sweep =
      Math.atan2(q.y - CENTER, q.x - CENTER) -
      Math.atan2(p.y - CENTER, p.x - CENTER);

    if (sweep > Math.PI) {
      sweep -= 2 * Math.PI;
    }

    if (sweep < -Math.PI) {
      sweep += 2 * Math.PI;
    }

    weighted.push(
      weighted[i - 1]! +
        distance(p, q) +
        TURN_WEIGHT * turn +
        SWEEP_WEIGHT * Math.abs(sweep),
    );
  }

  const total = weighted.at(-1)!;
  const spans = anchors.map((start, j) => {
    const end = anchors[j + 1] ?? points.length;

    return { start, length: weighted[end]! - weighted[start]! };
  });

  // The points between the anchors go to the spans by their weighted length,
  // the remainders to the largest fractions.
  const free = POINTS - anchors.length;
  const shares = spans.map(({ length }) => (length / total) * free);
  const counts = shares.map(Math.floor);
  const left = free - counts.reduce((a, b) => a + b, 0);

  shares
    .map((share, j) => [share - Math.floor(share), j] as const)
    .toSorted((a, b) => b[0] - a[0])
    .slice(0, left)
    .forEach(([, j]) => {
      counts[j]! += 1;
    });

  const pointAt = (d: number): Point => {
    // The search narrows the stretch between the two until it is one step.
    let lo = 0;
    let hi = points.length;

    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);

      if (weighted[mid]! <= d) {
        lo = mid;
      } else {
        hi = mid;
      }
    }

    const a = points[lo % points.length]!;
    const b = points[(lo + 1) % points.length]!;
    const segment = weighted[lo + 1]! - weighted[lo]!;
    const t = segment ? (d - weighted[lo]!) / segment : 0;

    return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
  };

  return spans.flatMap(({ start, length }, j) => {
    const count = counts[j]!;

    return [
      points[start]!,
      ...Array.from({ length: count }, (_, q) =>
        pointAt(weighted[start]! + (length * (q + 1)) / (count + 1)),
      ),
    ];
  });
}

/** A coordinate in percent of the box, with one decimal place. */
function percent(value: number): string {
  return `${Math.min(100, Math.max(0, value * 100)).toFixed(1)}%`;
}

/** The normalized outline of a shape, at `DENSITY`. */
export function shapeOutline(name: ShapeName): Point[] {
  return normalized(SHAPES[name](DENSITY));
}

/** A shape's `polygon()`, in percent of the box. */
export function shapePolygon(name: ShapeName): string {
  return `polygon(${samplePoints(shapeOutline(name))
    .map((p) => `${percent(p.x)} ${percent(p.y)}`)
    .join(',')})`;
}

/** The text of a shape's file. */
export function shapeFile(name: ShapeName): string {
  return `/* Material's ${name} shape, from MaterialShapes.kt in androidx. Copyright 2024 The Android Open Source Project, Apache-2.0. */\n:where(:root){--md-shape-${name}:${shapePolygon(name)}}\n`;
}
