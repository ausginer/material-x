import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import store from '@ydinjs/tproc/store/index.js';
import { describe, expect, it } from 'vitest';
import {
  BOX,
  circlePath,
  radiusAt,
} from '../../src/progress-indicator/styles/circular/wave.ts';

const TEMPLATE = resolve(
  import.meta.dirname,
  '../../src/progress-indicator/circular-progress-indicator.tpl.html',
);

/** The values of `attribute` in the template, in order. */
async function attributeValues(attribute: string): Promise<readonly string[]> {
  return Array.from(
    (await readFile(TEMPLATE, 'utf8')).matchAll(
      new RegExp(`\\s${attribute}="([^"]*)"`, 'gu'),
    ),
    ([, value]) => value!,
  );
}

type TokenValue = Readonly<{
  cubicBezier?: Readonly<Partial<Record<'x0' | 'y0' | 'x1' | 'y1', number>>>;
  durationMs?: number;
}>;

function tokenValue(name: string): TokenValue {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return (store.getToken(name) as unknown as { values: TokenValue[] })
    .values[0]!;
}

/** A cubic-bezier token as `keySplines` writes it. */
function splines(name: string): string {
  const { x0 = 0, y0 = 0, x1 = 0, y1 = 0 } = tokenValue(name).cubicBezier!;

  return `${x0} ${y0} ${x1} ${y1}`;
}

/**
 * The largest distance, in dp, of a path's cubics from the cosine at
 * `amplitude`, sampled along each cubic.
 */
function largestError(path: string, amplitude: number): number {
  const numbers = path.match(/-?\d+(?:\.\d+)?/gu)!.map(Number);
  let largest = 0;

  for (let i = 2; i + 6 <= numbers.length; i += 6) {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = numbers.slice(i - 2, i + 6) as [
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
    ];

    for (let t = 0; t <= 1; t += 0.01) {
      const at = (a: number, b: number, c: number, d: number) =>
        (1 - t) ** 3 * a +
        3 * (1 - t) ** 2 * t * b +
        3 * (1 - t) * t ** 2 * c +
        t ** 3 * d;
      const point = [at(x0, x1, x2, x3), at(y0, y1, y2, y3)] as const;
      const radius = Math.hypot(point[0] - BOX / 2, point[1] - BOX / 2);

      largest = Math.max(
        largest,
        Math.abs(radius - radiusAt(amplitude, point)),
      );
    }
  }

  return largest;
}

describe('circular-progress-indicator.tpl.html', () => {
  it("should carry the generator's box", async () => {
    expect(await attributeValues('viewBox')).toStrictEqual([
      `0 0 ${BOX} ${BOX}`,
    ]);
  });

  it("should carry the generator's ring as the track and the arc", async () => {
    expect(await attributeValues('d')).toStrictEqual([
      circlePath(0),
      circlePath(0),
    ]);
  });

  it("should carry the generator's wave and ring as the changes' ends", async () => {
    expect(await attributeValues('to')).toStrictEqual([
      circlePath(1),
      circlePath(0),
    ]);
  });

  it('should grow on standard and flatten on emphasized accelerate', async () => {
    expect(await attributeValues('keySplines')).toStrictEqual([
      splines('md.sys.motion.easing.standard'),
      splines('md.sys.motion.easing.emphasized.accelerate'),
    ]);
  });

  it('should change the wave over long2', async () => {
    const duration = `${tokenValue('md.sys.motion.duration.long2').durationMs}ms`;

    expect(await attributeValues('dur')).toStrictEqual([duration, duration]);
  });
});

describe('circlePath', () => {
  it.each([0, 1])(
    'should draw the cosine at amplitude %i within 0.05dp',
    (amplitude) => {
      expect(largestError(circlePath(amplitude), amplitude)).toBeLessThan(0.05);
    },
  );
});
