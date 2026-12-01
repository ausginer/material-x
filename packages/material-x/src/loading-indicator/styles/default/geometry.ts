/*
 * The loading indicator's seven shapes, as `polygon()` values for `clip-path`.
 * It runs at build time only, from the stylesheet that imports it.
 *
 * The shapes are derived from `MaterialShapes.kt` in androidx
 * (`compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/MaterialShapes.kt`):
 * the same vertices, roundings, repetitions and transforms.
 *
 * Copyright 2024 The Android Open Source Project
 *
 * Licensed under the Apache License, Version 2.0 (the "License"); you may not
 * use this file except in compliance with the License. You may obtain a copy of
 * the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS, WITHOUT
 * WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the
 * License for the specific language governing permissions and limitations under
 * the License.
 *
 * Changes from the source: corners are rounded by circular arcs, with no
 * smoothing, and scaled down where two cuts don't fit on one edge. There is no
 * `Morph`: each shape is sampled as its radius at the same fixed angles around
 * its centre, so any two shapes interpolate point by point. That holds because
 * every shape here is star-shaped around its centre.
 */

type Point = Readonly<{ x: number; y: number }>;
type Vertex = Readonly<{ x: number; y: number; r: number }>;

const DEGREE = Math.PI / 180;

const CENTER: Point = { x: 0.5, y: 0.5 };

/** The number of radii per shape. Every shape has the same count. */
export const SAMPLES = 120;

function rotate(
  p: Point,
  degrees: number,
  center: Point = { x: 0, y: 0 },
): Point {
  const a = degrees * DEGREE;
  const dx = p.x - center.x;
  const dy = p.y - center.y;

  return {
    x: center.x + dx * Math.cos(a) - dy * Math.sin(a),
    y: center.y + dx * Math.sin(a) + dy * Math.cos(a),
  };
}

/** `MaterialShapes.customPolygon`, with both branches of `doRepeat`. */
function customPolygon(
  points: readonly Vertex[],
  repetitions: number,
  mirroring = false,
): Vertex[] {
  const out: Vertex[] = [];

  if (!mirroring) {
    for (let i = 0; i < points.length * repetitions; i++) {
      const v = points[i % points.length]!;
      const p = rotate(
        v,
        Math.floor(i / points.length) * (360 / repetitions),
        CENTER,
      );
      out.push({ ...p, r: v.r });
    }

    return out;
  }

  const angles = points.map(
    (p) => Math.atan2(p.y - CENTER.y, p.x - CENTER.x) / DEGREE,
  );
  const distances = points.map((p) =>
    Math.hypot(p.x - CENTER.x, p.y - CENTER.y),
  );
  const sections = repetitions * 2;
  const section = 360 / sections;

  for (let it = 0; it < sections; it++) {
    for (let index = 0; index < points.length; index++) {
      const i = it % 2 === 0 ? index : points.length - 1 - index;

      if (i > 0 || it % 2 === 0) {
        const a =
          (section * it +
            (it % 2 === 0
              ? angles[i]!
              : section - angles[i]! + 2 * angles[0]!)) *
          DEGREE;
        out.push({
          x: CENTER.x + Math.cos(a) * distances[i]!,
          y: CENTER.y + Math.sin(a) * distances[i]!,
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

  const corners = vertices.map((p, i) => {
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

  // The share of each cut that fits on the edge after its vertex.
  const fits = vertices.map((p, i) => {
    const q = at(i + 1);
    const sum = corners[i]!.cut + corners[(i + 1) % n]!.cut;
    const length = Math.hypot(q.x - p.x, q.y - p.y);

    return sum > length ? length / sum : 1;
  });

  const out: Point[] = [];

  vertices.forEach((p, i) => {
    const { u1, u2, theta, cut: wanted } = corners[i]!;
    const cut = wanted * Math.min(fits[i]!, fits[(i - 1 + n) % n]!);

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

    if (delta > Math.PI) {
      delta -= 2 * Math.PI;
    }

    if (delta < -Math.PI) {
      delta += 2 * Math.PI;
    }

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

/** `RoundedPolygon.normalized`: in the unit square, centred, scaled uniformly. */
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

/** The seven shapes, in the order the indicator morphs through them. */
const OUTLINES: ReadonlyArray<() => Point[]> = [
  // SoftBurst
  () =>
    roundedOutline(
      customPolygon(
        [
          { x: 0.193, y: 0.277, r: 0.053 },
          { x: 0.176, y: 0.055, r: 0.053 },
        ],
        10,
      ),
    ),
  // Cookie9Sided
  () => roundedOutline(star(9, 0.8, 0.5)).map((p) => rotate(p, -90)),
  // Pentagon
  () =>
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
  // Pill
  () =>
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
  // Sunny
  () => roundedOutline(star(8, 0.8, 0.15)),
  // Cookie4Sided
  () =>
    roundedOutline(
      customPolygon(
        [
          { x: 1.237, y: 1.236, r: 0.258 },
          { x: 0.5, y: 0.918, r: 0.233 },
        ],
        4,
      ),
    ),
  // Oval
  () => ellipse(1, 0.64).map((p) => rotate(p, -45)),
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
  const shapes = OUTLINES.map((outline) => radii(normalized(outline())));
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
