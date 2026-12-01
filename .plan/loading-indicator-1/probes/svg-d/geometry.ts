// PROTOTYPE, not for production. A stand-in for the build-time generator.
//
// The shapes follow Compose's `MaterialShapes.kt` (androidx-main): the same
// vertices, roundings, repetitions and transforms. Two simplifications:
//
// - Corners are rounded with a plain circular arc (`CornerRounding` without
//   smoothing), scaled down when two cuts don't fit on one edge.
// - The morph isn't `androidx.graphics.shapes.Morph`. Every shape is sampled as
//   a radius at the same fixed angles around its center, so any two shapes
//   interpolate point by point. All seven shapes are star-shaped around their
//   center, so one radius per angle describes each of them.

type Point = Readonly<{ x: number; y: number }>;
type Vertex = Readonly<{ x: number; y: number; r: number }>;

const DEG = Math.PI / 180;

const rotate = (
  p: Point,
  degrees: number,
  c: Point = { x: 0, y: 0 },
): Point => {
  const a = degrees * DEG;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return {
    x: c.x + dx * Math.cos(a) - dy * Math.sin(a),
    y: c.y + dx * Math.sin(a) + dy * Math.cos(a),
  };
};

/** `MaterialShapes.customPolygon`, with `doRepeat`'s two branches. */
function customPolygon(
  points: readonly Vertex[],
  reps: number,
  mirroring = false,
  center: Point = { x: 0.5, y: 0.5 },
): Vertex[] {
  if (!mirroring) {
    const out: Vertex[] = [];
    for (let i = 0; i < points.length * reps; i++) {
      const v = points[i % points.length]!;
      const p = rotate(v, Math.floor(i / points.length) * (360 / reps), center);
      out.push({ ...p, r: v.r });
    }
    return out;
  }

  const angles = points.map(
    (p) => Math.atan2(p.y - center.y, p.x - center.x) / DEG,
  );
  const distances = points.map((p) =>
    Math.hypot(p.x - center.x, p.y - center.y),
  );
  const actualReps = reps * 2;
  const section = 360 / actualReps;
  const out: Vertex[] = [];
  for (let it = 0; it < actualReps; it++) {
    for (let index = 0; index < points.length; index++) {
      const i = it % 2 === 0 ? index : points.length - 1 - index;
      if (i > 0 || it % 2 === 0) {
        const a =
          (section * it +
            (it % 2 === 0
              ? angles[i]!
              : section - angles[i]! + 2 * angles[0]!)) *
          DEG;
        out.push({
          x: center.x + Math.cos(a) * distances[i]!,
          y: center.y + Math.sin(a) * distances[i]!,
          r: points[i]!.r,
        });
      }
    }
  }
  return out;
}

/** `RoundedPolygon.star` with radius 1 around the origin. */
function star(n: number, innerRadius: number, rounding: number): Vertex[] {
  const out: Vertex[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((2 * Math.PI) / n) * i;
    const b = a + Math.PI / n;
    out.push({ x: Math.cos(a), y: Math.sin(a), r: rounding });
    out.push({
      x: Math.cos(b) * innerRadius,
      y: Math.sin(b) * innerRadius,
      r: rounding,
    });
  }
  return out;
}

/** The outline of a polygon with circular corners, as a closed polyline. */
function roundedOutline(vertices: readonly Vertex[], arcSteps = 24): Point[] {
  const n = vertices.length;
  const at = (i: number): Vertex => vertices[(i + n) % n]!;
  const corner = vertices.map((p, i) => {
    const a = at(i - 1);
    const b = at(i + 1);
    const l1 = Math.hypot(a.x - p.x, a.y - p.y);
    const l2 = Math.hypot(b.x - p.x, b.y - p.y);
    const u1 = { x: (a.x - p.x) / l1, y: (a.y - p.y) / l1 };
    const u2 = { x: (b.x - p.x) / l2, y: (b.y - p.y) / l2 };
    const theta = Math.acos(
      Math.max(-1, Math.min(1, u1.x * u2.x + u1.y * u2.y)),
    );
    const cut =
      p.r > 0 && theta < Math.PI - 1e-6 ? p.r / Math.tan(theta / 2) : 0;
    return { u1, u2, theta, cut };
  });
  // The share of each cut that fits on the edge after the vertex.
  const fit = vertices.map((p, i) => {
    const q = at(i + 1);
    const sum = corner[i]!.cut + corner[(i + 1) % n]!.cut;
    const length = Math.hypot(q.x - p.x, q.y - p.y);
    return sum > length ? length / sum : 1;
  });

  const out: Point[] = [];
  vertices.forEach((p, i) => {
    const { u1, u2, theta, cut: wanted } = corner[i]!;
    const cut = wanted * Math.min(fit[i]!, fit[(i - 1 + n) % n]!);
    if (cut === 0) {
      out.push(p);
      return;
    }
    const radius = cut * Math.tan(theta / 2);
    const t1 = { x: p.x + u1.x * cut, y: p.y + u1.y * cut };
    const t2 = { x: p.x + u2.x * cut, y: p.y + u2.y * cut };
    const bx = u1.x + u2.x;
    const by = u1.y + u2.y;
    const bl = Math.hypot(bx, by);
    const d = radius / Math.sin(theta / 2);
    const c = { x: p.x + (bx / bl) * d, y: p.y + (by / bl) * d };
    const a1 = Math.atan2(t1.y - c.y, t1.x - c.x);
    let delta = Math.atan2(t2.y - c.y, t2.x - c.x) - a1;
    if (delta > Math.PI) delta -= 2 * Math.PI;
    if (delta < -Math.PI) delta += 2 * Math.PI;
    for (let s = 0; s <= arcSteps; s++) {
      const a = a1 + (delta * s) / arcSteps;
      out.push({
        x: c.x + Math.cos(a) * radius,
        y: c.y + Math.sin(a) * radius,
      });
    }
  });
  return out;
}

function ellipse(rx: number, ry: number, steps = 360): Point[] {
  return Array.from({ length: steps }, (_, i) => {
    const a = (2 * Math.PI * i) / steps;
    return { x: Math.cos(a) * rx, y: Math.sin(a) * ry };
  });
}

/** `RoundedPolygon.normalized`: inside the unit square, centered, uniform scale. */
function normalized(points: readonly Point[]): Point[] {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const w = Math.max(...xs) - minX;
  const h = Math.max(...ys) - minY;
  const s = 1 / Math.max(w, h);
  const ox = (1 - w * s) / 2;
  const oy = (1 - h * s) / 2;
  return points.map((p) => ({
    x: (p.x - minX) * s + ox,
    y: (p.y - minY) * s + oy,
  }));
}

export const SHAPE_NAMES = [
  'SoftBurst',
  'Cookie9Sided',
  'Pentagon',
  'Pill',
  'Sunny',
  'Cookie4Sided',
  'Oval',
  'Circle',
] as const;

export type ShapeName = (typeof SHAPE_NAMES)[number];

const OUTLINES: Record<ShapeName, () => Point[]> = {
  SoftBurst: () =>
    roundedOutline(
      customPolygon(
        [
          { x: 0.193, y: 0.277, r: 0.053 },
          { x: 0.176, y: 0.055, r: 0.053 },
        ],
        10,
      ),
    ),
  Cookie9Sided: () =>
    roundedOutline(star(9, 0.8, 0.5)).map((p) => rotate(p, -90)),
  Pentagon: () =>
    roundedOutline(
      customPolygon(
        [
          { x: 0.5, y: -0.009, r: 0.172 },
          { x: 1.03, y: 0.365, r: 0.164 },
          { x: 0.828, y: 0.97, r: 0.169 },
        ],
        1,
        true,
      ),
    ),
  Pill: () =>
    roundedOutline(
      customPolygon(
        [
          { x: 0.961, y: 0.039, r: 0.426 },
          { x: 1.001, y: 0.428, r: 0 },
          { x: 1.0, y: 0.609, r: 1.0 },
        ],
        2,
        true,
      ),
    ),
  Sunny: () => roundedOutline(star(8, 0.8, 0.15)),
  Cookie4Sided: () =>
    roundedOutline(
      customPolygon(
        [
          { x: 1.237, y: 1.236, r: 0.258 },
          { x: 0.5, y: 0.918, r: 0.233 },
        ],
        4,
      ),
    ),
  Oval: () => ellipse(1, 0.64).map((p) => rotate(p, -45)),
  Circle: () => ellipse(1, 1),
};

/** Samples per shape. Every shape has the same count, so any two interpolate. */
export const SAMPLES = 240;

/** Radii at `SAMPLES` fixed angles from the normalized shape's center. */
function radii(points: readonly Point[]): number[] {
  const c = { x: 0.5, y: 0.5 };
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
      if (Math.abs(den) < 1e-12) continue;
      const t = ((p.x - c.x) * ey - (p.y - c.y) * ex) / den;
      const s = ((p.x - c.x) * dy - (p.y - c.y) * dx) / den;
      if (t > 0 && s >= -1e-9 && s <= 1 + 1e-9) best = Math.max(best, t);
    }
    return best;
  });
}

const cache = new Map<ShapeName, number[]>();

export function shapeRadii(name: ShapeName): readonly number[] {
  let r = cache.get(name);
  if (!r) {
    r = radii(normalized(OUTLINES[name]()));
    cache.set(name, r);
  }
  return r;
}

/**
 * `calculateScaleFactor`: the smallest, over the shapes, of the bounds' larger
 * side over the diameter that the shape sweeps when it rotates. So no shape
 * leaves the indicator's square at any angle.
 */
export function scaleFactor(names: readonly ShapeName[]): number {
  return Math.min(
    ...names.map((name) => 1 / (2 * Math.max(...shapeRadii(name)))),
  );
}

/** The indicator's size over the container's: 38dp over 48dp. */
export const ACTIVE_INDICATOR_SCALE = 38 / 48;

/** A shape's points in a 0..100 box, scaled as Compose draws it. */
export function shapePoints(
  name: ShapeName,
  scale: number,
): ReadonlyArray<readonly [number, number]> {
  const unit = 100 * scale * ACTIVE_INDICATOR_SCALE;
  return shapeRadii(name).map((r, k) => {
    const a = (2 * Math.PI * k) / SAMPLES;
    return [50 + Math.cos(a) * r * unit, 50 + Math.sin(a) * r * unit] as const;
  });
}

const f = (n: number): string => n.toFixed(2);

/** For an SVG path's `d` in a `0 0 100 100` view box. */
export function toPath(
  points: ReadonlyArray<readonly [number, number]>,
): string {
  return `path("M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z")`;
}

/** For `clip-path` on a box of any size. */
export function toPolygon(
  points: ReadonlyArray<readonly [number, number]>,
): string {
  return `polygon(${points.map(([x, y]) => `${f(x)}% ${f(y)}%`).join(',')})`;
}
