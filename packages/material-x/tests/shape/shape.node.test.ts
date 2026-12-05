import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  normalized,
  SHAPES,
  type Point,
  type ShapeName,
} from '../../src/shape/definitions.ts';
import { SHAPE_DIR } from '../../src/shape/generate.ts';
import { shapeFile } from '../../src/shape/polygon.ts';

/** The 35 names of `RD-121` property 2, in `MaterialShapes`' order. */
const NAMES: readonly ShapeName[] = [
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
];

/** A reference outline denser than the generator's. */
const REFERENCE = { arc: 96, ellipse: 5760 } as const;

const RULE = /^:where\(:root\)\{--md-shape-([a-z0-9-]+):(polygon\([^)]*\))\}$/u;

async function readShape(name: string): Promise<string> {
  return await readFile(resolve(SHAPE_DIR, `${name}.css`), 'utf8');
}

/** The file's rules, without its comments. */
function rules(css: string): string[] {
  return css
    .replaceAll(/\/\*.*?\*\//gsu, '')
    .split('\n')
    .filter((line) => line.trim());
}

/** The built value of a shape. */
async function readValue(name: ShapeName): Promise<string> {
  const [rule] = rules(await readShape(name));

  return RULE.exec(rule!)![2]!;
}

/** A polygon's points, in percent of the box. */
function parsePoints(value: string): Point[] {
  return value
    .slice('polygon('.length, -1)
    .split(',')
    .map((pair) => {
      const [x, y] = pair.split(' ').map((c) => Number.parseFloat(c));

      return { x: x!, y: y! };
    });
}

function segmentDistance(p: Point, a: Point, b: Point): number {
  const ex = b.x - a.x;
  const ey = b.y - a.y;
  const l = ex * ex + ey * ey;
  const t = l
    ? Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / l))
    : 0;

  return Math.hypot(p.x - a.x - t * ex, p.y - a.y - t * ey);
}

/** The largest distance from the shape's exact outline to the polygon. */
function largestError(name: ShapeName, points: readonly Point[]): number {
  let largest = 0;

  for (const p of normalized(SHAPES[name](REFERENCE))) {
    const q = { x: p.x * 100, y: p.y * 100 };
    let nearest = Infinity;

    for (let i = 0; i < points.length; i++) {
      nearest = Math.min(
        nearest,
        segmentDistance(q, points[i]!, points[(i + 1) % points.length]!),
      );
    }

    largest = Math.max(largest, nearest);
  }

  return largest;
}

function signedArea(points: readonly Point[]): number {
  let sum = 0;

  for (let i = 0; i < points.length; i++) {
    const p = points[i]!;
    const q = points[(i + 1) % points.length]!;
    sum += p.x * q.y - q.x * p.y;
  }

  return sum / 2;
}

function crosses(a: Point, b: Point, c: Point, d: Point): boolean {
  const side = (p: Point, q: Point, r: Point): number =>
    (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);

  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

/** Whether a closed polygon crosses itself. */
function crossesItself(points: readonly Point[]): boolean {
  const n = points.length;

  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < n; j++) {
      if (
        !(i === 0 && j === n - 1) &&
        crosses(
          points[i]!,
          points[(i + 1) % n]!,
          points[j]!,
          points[(j + 1) % n]!,
        )
      ) {
        return true;
      }
    }
  }

  return false;
}

const values = new Map(
  await Promise.all(
    NAMES.map(async (name) => [name, await readValue(name)] as const),
  ),
);
const points = (name: ShapeName): Point[] => parsePoints(values.get(name)!);

describe('the shape library', () => {
  describe('the set (SH-T1)', () => {
    it('should hold one file for each of the 35 shapes and nothing else', async () => {
      expect((await readdir(SHAPE_DIR)).toSorted()).toEqual(
        NAMES.map((name) => `${name}.css`).toSorted(),
      );
    });

    it.each(NAMES)(
      'should define only --md-shape-%s, on :where(:root)',
      async (name) => {
        const found = rules(await readShape(name)).map(
          (rule) => RULE.exec(rule)?.[1],
        );

        expect(found).toEqual([name]);
      },
    );

    it.each(NAMES)(
      "should hold the generator's output for %s",
      async (name) => {
        expect(await readShape(name)).toBe(shapeFile(name));
      },
    );
  });

  describe('the form (SH-T2)', () => {
    it.each(NAMES)('should give %s 120 points', (name) => {
      expect(points(name)).toHaveLength(120);
    });

    it.each(NAMES)(
      'should write each coordinate of %s as a percentage from 0 to 100 with one decimal place',
      (name) => {
        const coordinates = values
          .get(name)!
          .slice('polygon('.length, -1)
          .split(/[ ,]/u);

        expect(
          coordinates.filter(
            (c) => !/^\d{1,3}\.\d%$/u.test(c) || Number.parseFloat(c) > 100,
          ),
        ).toEqual([]);
      },
    );
  });

  describe('fidelity (SH-T3)', () => {
    it.each(NAMES)(
      'should keep %s within 0.75% of the box of its rounded outline',
      (name) => {
        expect(largestError(name, points(name))).toBeLessThanOrEqual(0.75);
      },
    );
  });

  describe('normalization (SH-T4)', () => {
    it.each(NAMES)('should span the box on the longer axis of %s', (name) => {
      const ps = points(name);
      const spans = (['x', 'y'] as const).map((axis) => {
        const cs = ps.map((p) => p[axis]);

        return [Math.min(...cs), Math.max(...cs)] as const;
      });
      const [min, max] = spans.toSorted(
        (a, b) => b[1] - b[0] - (a[1] - a[0]),
      )[0]!;

      expect(Math.max(Math.abs(min), Math.abs(max - 100))).toBeLessThanOrEqual(
        0.3,
      );
    });

    it.each(NAMES)('should centre %s on both axes', (name) => {
      const ps = points(name);
      const sums = (['x', 'y'] as const).map((axis) => {
        const cs = ps.map((p) => p[axis]);

        return Math.abs(Math.min(...cs) + Math.max(...cs) - 100);
      });

      expect(Math.max(...sums)).toBeLessThanOrEqual(0.4);
    });
  });

  describe('start and direction (SH-T5)', () => {
    it.each(NAMES)(
      'should start %s where the centre line leaves it on the right',
      (name) => {
        const ps = points(name);
        const [first] = ps;
        // The polygon's crossings of the horizontal line through the centre.
        const crossings = ps.flatMap((p, i) => {
          const q = ps[(i + 1) % ps.length]!;

          return (p.y - 50) * (q.y - 50) <= 0 && p.y !== q.y
            ? [p.x + ((50 - p.y) / (q.y - p.y)) * (q.x - p.x)]
            : [];
        });

        expect({
          offCentre: Math.abs(first!.y - 50) <= 0.2,
          right: first!.x > 50,
          rightmost: first!.x >= Math.max(...crossings) - 0.2,
        }).toEqual({ offCentre: true, right: true, rightmost: true });
      },
    );

    it.each(NAMES)('should run %s clockwise on the screen', (name) => {
      expect(signedArea(points(name))).toBeGreaterThan(0);
    });
  });

  describe('the in-betweens (SH-T6)', () => {
    it('should cross itself at ¼, ½ or ¾ for at most 8 pairs', async ({
      annotate,
    }) => {
      const crossing: string[] = [];

      for (const [i, a] of NAMES.entries()) {
        for (const b of NAMES.slice(i + 1)) {
          const from = points(a);
          const to = points(b);
          const time = [0.25, 0.5, 0.75].find((t) =>
            crossesItself(
              from.map((p, k) => ({
                x: p.x + (to[k]!.x - p.x) * t,
                y: p.y + (to[k]!.y - p.y) * t,
              })),
            ),
          );

          if (time !== undefined) {
            crossing.push(`${a} and ${b} at ${time}`);
          }
        }
      }

      await annotate(`${crossing.length} pairs: ${crossing.join('; ')}`);

      expect(crossing.length).toBeLessThanOrEqual(8);
    });
  });
});
