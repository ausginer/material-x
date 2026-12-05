/*
 * Material's 35 shapes, as the rounded outlines of their polygons. It runs at
 * build time only: the shape library's generator and the loading indicator's
 * stylesheet import it.
 *
 * The shapes are derived from `MaterialShapes.kt` in androidx
 * (`compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/MaterialShapes.kt`):
 * the same vertices, roundings, repetitions, mirroring and transforms.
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
 * smoothing, and scaled down where two cuts don't fit on one edge. A shape is
 * an outline of points, not cubics, and there is no `Morph`: each consumer
 * samples the outlines as it needs. A shape is normalized by the extreme points
 * of its outline, so its outline reaches the unit square's sides along its
 * longer side. `RoundedPolygon.normalized()` scales by bounds that include the
 * cubics' control points, which leaves a shape whose extreme lies on a rounded
 * arc, such as Circle, short of the sides.
 */

export type Point = Readonly<{ x: number; y: number }>;
export type Vertex = Readonly<{ x: number; y: number; r: number }>;

/**
 * How finely an outline is drawn: the steps of each rounded corner, and the
 * steps of a whole circle or ellipse.
 */
export type Density = Readonly<{ arc: number; ellipse: number }>;

/** A shape's rounded outline at a density, before normalization. */
export type Outline = (density: Density) => Point[];

const DEGREE = Math.PI / 180;

const CENTER: Point = { x: 0.5, y: 0.5 };

const v = (x: number, y: number, r = 0): Vertex => ({ x, y, r });

export function rotate(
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
      const p = points[i % points.length]!;
      const q = rotate(
        p,
        Math.floor(i / points.length) * (360 / repetitions),
        CENTER,
      );
      out.push({ ...q, r: p.r });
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

/**
 * `RoundedPolygon(numVertices)` with radius 1 around the origin, each vertex
 * taking the rounding at its index, repeated.
 */
function regular(n: number, roundings: readonly number[]): Vertex[] {
  return Array.from({ length: n }, (_, i) => {
    const a = ((2 * Math.PI) / n) * i;

    return v(Math.cos(a), Math.sin(a), roundings[i % roundings.length]);
  });
}

/**
 * `RoundedPolygon.rectangle` around the origin: the bottom right, bottom left,
 * top left and top right corners, each taking the rounding at its index,
 * repeated.
 */
function rectangle(
  width: number,
  height: number,
  roundings: readonly number[],
): Vertex[] {
  const right = width / 2;
  const bottom = height / 2;
  const at = (i: number): number => roundings[i % roundings.length]!;

  return [
    v(right, bottom, at(0)),
    v(-right, bottom, at(1)),
    v(-right, -bottom, at(2)),
    v(right, -bottom, at(3)),
  ];
}

/** The outline of a polygon with circular corners, as a closed polyline. */
export function roundedOutline(
  vertices: readonly Vertex[],
  arcSteps: number,
): Point[] {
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

function ellipse(rx: number, ry: number, steps: number): Point[] {
  return Array.from({ length: steps }, (_, i) => {
    const a = (2 * Math.PI * i) / steps;

    return { x: Math.cos(a) * rx, y: Math.sin(a) * ry };
  });
}

/**
 * Scales `points` uniformly so that their longer side spans the unit square,
 * and centres them in it. The bounds are the points' own extremes, so the
 * outline touches the square's sides along that side.
 */
export function normalized(points: readonly Point[]): Point[] {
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

const rotated = (points: readonly Point[], degrees: number): Point[] =>
  points.map((p) => rotate(p, degrees));

/**
 * The names of the 35 shapes of `MaterialShapes`, in its order: each
 * identifier in kebab case, with each number as a word of its own.
 */
export const SHAPE_NAMES = [
  'circle',
  'square',
  'slanted',
  'arch',
  'fan',
  'arrow',
  'semi-circle',
  'oval',
  'pill',
  'triangle',
  'diamond',
  'clam-shell',
  'pentagon',
  'gem',
  'sunny',
  'very-sunny',
  'cookie-4-sided',
  'cookie-6-sided',
  'cookie-7-sided',
  'cookie-9-sided',
  'cookie-12-sided',
  'ghostish',
  'clover-4-leaf',
  'clover-8-leaf',
  'burst',
  'soft-burst',
  'boom',
  'soft-boom',
  'flower',
  'puffy',
  'puffy-diamond',
  'pixel-circle',
  'pixel-triangle',
  'bun',
  'heart',
] as const;

export type ShapeName = (typeof SHAPE_NAMES)[number];

/** Each shape's rounded outline, by its name. */
export const SHAPES: Readonly<Record<ShapeName, Outline>> = {
  circle: ({ ellipse: steps }) => ellipse(1, 1, steps),
  square: ({ arc }) => roundedOutline(rectangle(1, 1, [0.3]), arc),
  slanted: ({ arc }) =>
    roundedOutline(
      customPolygon([v(0.926, 0.97, 0.189), v(-0.021, 0.967, 0.187)], 2),
      arc,
    ),
  arch: ({ arc }) =>
    rotated(roundedOutline(regular(4, [1, 1, 0.2, 0.2]), arc), -135),
  fan: ({ arc }) =>
    roundedOutline(
      customPolygon(
        [
          v(1.004, 1, 0.148),
          v(0, 1, 0.151),
          v(0, -0.003, 0.148),
          v(0.978, 0.02, 0.803),
        ],
        1,
      ),
      arc,
    ),
  arrow: ({ arc }) =>
    roundedOutline(
      customPolygon(
        [
          v(0.5, 0.892, 0.313),
          v(-0.216, 1.05, 0.207),
          v(0.499, -0.16, 0.215),
          v(1.225, 1.06, 0.211),
        ],
        1,
      ),
      arc,
    ),
  'semi-circle': ({ arc }) =>
    roundedOutline(rectangle(1.6, 1, [0.2, 0.2, 1, 1]), arc),
  oval: ({ ellipse: steps }) => rotated(ellipse(1, 0.64, steps), -45),
  pill: ({ arc }) =>
    roundedOutline(
      customPolygon(
        [v(0.961, 0.039, 0.426), v(1.001, 0.428), v(1.0, 0.609, 1.0)],
        2,
        true,
      ),
      arc,
    ),
  triangle: ({ arc }) => rotated(roundedOutline(regular(3, [0.2]), arc), -90),
  diamond: ({ arc }) =>
    roundedOutline(
      customPolygon([v(0.5, 1.096, 0.151), v(0.04, 0.5, 0.159)], 2),
      arc,
    ),
  'clam-shell': ({ arc }) =>
    roundedOutline(
      customPolygon(
        [v(0.171, 0.841, 0.159), v(-0.02, 0.5, 0.14), v(0.17, 0.159, 0.159)],
        2,
      ),
      arc,
    ),
  pentagon: ({ arc }) =>
    roundedOutline(
      customPolygon(
        [v(0.5, -0.009, 0.172), v(1.03, 0.365, 0.164), v(0.828, 0.97, 0.169)],
        1,
        true,
      ),
      arc,
    ),
  gem: ({ arc }) =>
    roundedOutline(
      customPolygon(
        [
          v(0.499, 1.023, 0.241),
          v(-0.005, 0.792, 0.208),
          v(0.073, 0.258, 0.228),
          v(0.433, 0, 0.491),
        ],
        1,
        true,
      ),
      arc,
    ),
  sunny: ({ arc }) => roundedOutline(star(8, 0.8, 0.15), arc),
  'very-sunny': ({ arc }) =>
    roundedOutline(
      customPolygon([v(0.5, 1.08, 0.085), v(0.358, 0.843, 0.085)], 8),
      arc,
    ),
  'cookie-4-sided': ({ arc }) =>
    roundedOutline(
      customPolygon([v(1.237, 1.236, 0.258), v(0.5, 0.918, 0.233)], 4),
      arc,
    ),
  'cookie-6-sided': ({ arc }) =>
    roundedOutline(
      customPolygon([v(0.723, 0.884, 0.394), v(0.5, 1.099, 0.398)], 6),
      arc,
    ),
  'cookie-7-sided': ({ arc }) =>
    rotated(roundedOutline(star(7, 0.75, 0.5), arc), -90),
  'cookie-9-sided': ({ arc }) =>
    rotated(roundedOutline(star(9, 0.8, 0.5), arc), -90),
  'cookie-12-sided': ({ arc }) =>
    rotated(roundedOutline(star(12, 0.8, 0.5), arc), -90),
  ghostish: ({ arc }) =>
    roundedOutline(
      customPolygon(
        [v(0.5, 0, 1), v(1, 0, 1), v(1, 1.14, 0.254), v(0.575, 0.906, 0.253)],
        1,
        true,
      ),
      arc,
    ),
  'clover-4-leaf': ({ arc }) =>
    roundedOutline(
      customPolygon([v(0.5, 0.074), v(0.725, -0.099, 0.476)], 4, true),
      arc,
    ),
  'clover-8-leaf': ({ arc }) =>
    roundedOutline(
      customPolygon([v(0.5, 0.036), v(0.758, -0.101, 0.209)], 8),
      arc,
    ),
  burst: ({ arc }) =>
    roundedOutline(
      customPolygon([v(0.5, -0.006, 0.006), v(0.592, 0.158, 0.006)], 12),
      arc,
    ),
  'soft-burst': ({ arc }) =>
    roundedOutline(
      customPolygon([v(0.193, 0.277, 0.053), v(0.176, 0.055, 0.053)], 10),
      arc,
    ),
  boom: ({ arc }) =>
    roundedOutline(
      customPolygon([v(0.457, 0.296, 0.007), v(0.5, -0.051, 0.007)], 15),
      arc,
    ),
  'soft-boom': ({ arc }) =>
    roundedOutline(
      customPolygon(
        [
          v(0.733, 0.454),
          v(0.839, 0.437, 0.532),
          v(0.949, 0.449, 0.439),
          v(0.998, 0.478, 0.174),
        ],
        16,
        true,
      ),
      arc,
    ),
  flower: ({ arc }) =>
    roundedOutline(
      customPolygon(
        [v(0.37, 0.187), v(0.416, 0.049, 0.381), v(0.479, 0.001, 0.095)],
        8,
        true,
      ),
      arc,
    ),
  puffy: ({ arc }) =>
    roundedOutline(
      customPolygon(
        [
          v(0.5, 0.053),
          v(0.545, -0.04, 0.405),
          v(0.67, -0.035, 0.426),
          v(0.717, 0.066, 0.574),
          v(0.722, 0.128),
          v(0.777, 0.002, 0.36),
          v(0.914, 0.149, 0.66),
          v(0.926, 0.289, 0.66),
          v(0.881, 0.346),
          v(0.94, 0.344, 0.126),
          v(1.003, 0.437, 0.255),
        ],
        2,
        true,
      ),
      arc,
    ).map((p) => ({ x: p.x, y: p.y * 0.742 })),
  'puffy-diamond': ({ arc }) =>
    roundedOutline(
      customPolygon(
        [v(0.87, 0.13, 0.146), v(0.818, 0.357), v(1, 0.332, 0.853)],
        4,
        true,
      ),
      arc,
    ),
  'pixel-circle': ({ arc }) =>
    roundedOutline(
      customPolygon(
        [
          v(0.5, 0),
          v(0.704, 0),
          v(0.704, 0.065),
          v(0.843, 0.065),
          v(0.843, 0.148),
          v(0.926, 0.148),
          v(0.926, 0.296),
          v(1, 0.296),
        ],
        2,
        true,
      ),
      arc,
    ),
  'pixel-triangle': ({ arc }) =>
    roundedOutline(
      customPolygon(
        [
          v(0.11, 0.5),
          v(0.113, 0),
          v(0.287, 0),
          v(0.287, 0.087),
          v(0.421, 0.087),
          v(0.421, 0.17),
          v(0.56, 0.17),
          v(0.56, 0.265),
          v(0.674, 0.265),
          v(0.675, 0.344),
          v(0.789, 0.344),
          v(0.789, 0.439),
          v(0.888, 0.439),
        ],
        1,
        true,
      ),
      arc,
    ),
  bun: ({ arc }) =>
    roundedOutline(
      customPolygon(
        [v(0.796, 0.5), v(0.853, 0.518, 1), v(0.992, 0.631, 1), v(0.968, 1, 1)],
        2,
        true,
      ),
      arc,
    ),
  heart: ({ arc }) =>
    roundedOutline(
      customPolygon(
        [
          v(0.5, 0.268, 0.016),
          v(0.792, -0.066, 0.958),
          v(1.064, 0.276, 1),
          v(0.501, 0.946, 0.129),
        ],
        1,
        true,
      ),
      arc,
    ),
};
