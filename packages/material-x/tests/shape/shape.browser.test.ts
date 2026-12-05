import { afterEach, describe, expect, it } from 'vitest';
import {
  normalized,
  SHAPES,
  type Point,
  type ShapeName,
} from '../../src/shape/definitions.ts';
import { shapeFile, shapePolygon } from '../../src/shape/polygon.ts';

/** A reference outline denser than the generator's. */
const REFERENCE = { arc: 96, ellipse: 5760 } as const;

/** The least distance, in px, between a probed point and the outline. */
const CLEARANCE = 2;

const added: Element[] = [];

afterEach(() => {
  for (const element of added.splice(0)) {
    element.remove();
  }
});

/** Adds a stylesheet to the document's head. */
function addStyle(css: string): void {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
  added.push(style);
}

/** Adds a shape's file to the document. */
function addShape(name: ShapeName): void {
  addStyle(shapeFile(name));
}

function addFixed(css: string): HTMLElement {
  const element = document.createElement('div');
  element.style.cssText = `position: fixed; left: 20px; top: 20px; ${css}`;
  document.body.append(element);
  added.push(element);

  return element;
}

/** The value that a shape's file gives the property. */
function fileValue(name: ShapeName): string {
  return shapePolygon(name);
}

function isInside(p: Point, outline: readonly Point[]): boolean {
  let inside = false;

  for (let i = 0; i < outline.length; i += 1) {
    const a = outline[i]!;
    const b = outline.at(i - 1)!;

    if (a.y > p.y !== b.y > p.y) {
      const x = a.x + ((p.y - a.y) / (b.y - a.y)) * (b.x - a.x);

      if (p.x < x) {
        inside = !inside;
      }
    }
  }

  return inside;
}

function distanceToOutline(p: Point, outline: readonly Point[]): number {
  let nearest = Infinity;

  for (let i = 0; i < outline.length; i++) {
    const a = outline[i]!;
    const b = outline[(i + 1) % outline.length]!;
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const l = ex * ex + ey * ey;
    const t = l
      ? Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / l))
      : 0;
    nearest = Math.min(
      nearest,
      Math.hypot(p.x - a.x - t * ex, p.y - a.y - t * ey),
    );
  }

  return nearest;
}

/** The numbers of a computed `polygon()`, in order. */
function coordinates(value: string): number[] {
  return Array.from(value.matchAll(/-?[\d.]+(?=%)/gu), ([n]) => Number(n));
}

describe('the shape library in a page', () => {
  describe('reach (SH-B1)', () => {
    it('should give an element in the document the shape', () => {
      addShape('heart');
      const element = addFixed('');

      expect(
        getComputedStyle(element).getPropertyValue('--md-shape-heart').trim(),
      ).toBe(fileValue('heart'));
    });

    it('should give an element in a shadow root the shape', () => {
      addShape('heart');
      const host = addFixed('');
      const inner = document.createElement('div');
      host.attachShadow({ mode: 'open' }).append(inner);

      expect(
        getComputedStyle(inner).getPropertyValue('--md-shape-heart').trim(),
      ).toBe(fileValue('heart'));
    });

    it('should yield to a page rule on :root that comes before it', () => {
      addStyle(`:root { --md-shape-heart: ${fileValue('circle')}; }`);
      addShape('heart');
      const element = addFixed('');

      expect(
        getComputedStyle(element).getPropertyValue('--md-shape-heart').trim(),
      ).toBe(fileValue('circle'));
    });
  });

  describe('clipping at any size (SH-B2)', () => {
    const SIZES = [
      [48, 48],
      [300, 200],
    ] as const;
    const SHAPES_PROBED = [
      'heart',
      'arrow',
      'pixel-triangle',
      'slanted',
    ] as const;
    const cases = SHAPES_PROBED.flatMap((name) =>
      SIZES.map(([width, height]) => [name, width, height] as const),
    );

    it.each(cases)(
      'should hit %s at %ipx by %ipx inside its outline, and what is below it outside',
      (name, width, height) => {
        addShape(name);
        const below = addFixed(`width: ${width}px; height: ${height}px;`);
        const clipped = addFixed(
          `width: ${width}px; height: ${height}px; clip-path: var(--md-shape-${name}); background: black;`,
        );
        const outline = normalized(SHAPES[name](REFERENCE)).map((p) => ({
          x: p.x * width,
          y: p.y * height,
        }));
        const misses: string[] = [];
        const steps = 24;

        for (let i = 0; i < steps; i++) {
          for (let j = 0; j < steps; j++) {
            const p = {
              x: ((i + 0.5) * width) / steps,
              y: ((j + 0.5) * height) / steps,
            };

            if (distanceToOutline(p, outline) >= CLEARANCE) {
              const expected = isInside(p, outline) ? clipped : below;
              const hit = document.elementFromPoint(20 + p.x, 20 + p.y);

              if (hit !== expected) {
                misses.push(
                  `${p.x.toFixed(1)},${p.y.toFixed(1)} ${expected === clipped ? 'inside' : 'outside'}`,
                );
              }
            }
          }
        }

        expect(misses).toEqual([]);
      },
    );
  });

  describe('interpolation (SH-B3)', () => {
    it('should interpolate a transition between two shapes point by point', () => {
      addShape('cookie-9-sided');
      addShape('pixel-circle');
      const element = addFixed(
        'width: 100px; height: 100px; clip-path: var(--md-shape-cookie-9-sided);',
      );

      // The transition starts from the style computed before it.
      getComputedStyle(element).getPropertyValue('clip-path');
      element.style.transition = 'clip-path 1s linear';
      element.style.clipPath = 'var(--md-shape-pixel-circle)';

      const [transition] = element.getAnimations();
      transition!.pause();
      transition!.currentTime = 500;

      const from = coordinates(fileValue('cookie-9-sided'));
      const to = coordinates(fileValue('pixel-circle'));
      const current = coordinates(getComputedStyle(element).clipPath);
      const largest = Math.max(
        ...current.map((value, i) => Math.abs(value - (from[i]! + to[i]!) / 2)),
      );

      expect([current.length, largest <= 0.06]).toEqual([240, true]);
    });
  });
});
