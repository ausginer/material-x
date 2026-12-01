import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import type LoadingIndicator from '../../src/loading-indicator/loading-indicator.ts';
import '../../src/loading-indicator/loading-indicator.ts';
import { shapePolygons } from '../../src/loading-indicator/styles/default/geometry.ts';
import { nextFrame } from '../browser.ts';

const TAB = server.browser === 'safari' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';
const itFailsInWebKit = server.browser === 'webkit' ? it.fails : it;

/**
 * A full rotation, in ms: Compose's `GlobalRotationDurationMillis`, which the
 * owner kept as the indicator's rotation.
 */
const ROTATION = 4666;

/** A tick: the spec video closes seven shapes in one rotation. */
const TICK = ROTATION / 7;

/** The shapes, which repeat every seven ticks. */
const SHAPES = 7;

afterEach(async () => {
  await commands.emulateReducedMotion(false);
});

function createIndicator(): LoadingIndicator {
  const indicator = document.createElement('mx-loading-indicator');
  document.body.append(indicator);
  return indicator;
}

/**
 * An indicator under `prefers-reduced-motion: reduce`. The indicator connects
 * first: WebKit doesn't apply a changed media feature to a shared stylesheet
 * that no connected shadow root uses at the change, and the rows before this
 * one have removed theirs.
 */
async function createReducedMotionIndicator(): Promise<LoadingIndicator> {
  const indicator = createIndicator();
  await commands.emulateReducedMotion(true);
  return indicator;
}

/**
 * The names of the indicator's running animations, two frames after it
 * connects, so a late style update would show.
 */
async function animationNames(
  indicator: LoadingIndicator,
): Promise<readonly string[]> {
  await nextFrame();
  await nextFrame();

  return indicator
    .getAnimations({ subtree: true })
    .map((animation) => (animation as CSSAnimation).animationName);
}

/** Pauses every animation of the indicator's shape at `time` ms. */
function pauseAt(indicator: LoadingIndicator, time: number): void {
  for (const animation of indicator.getAnimations({ subtree: true })) {
    animation.pause();
    animation.currentTime = time;
  }
}

function shapeStyle(indicator: LoadingIndicator): CSSStyleDeclaration {
  return getComputedStyle(indicator, '::before');
}

/** The numbers of a `polygon()`, in order. */
function coordinates(polygon: string): readonly number[] {
  return Array.from(polygon.matchAll(/-?[\d.]+(?=%)/gu), ([n]) => Number(n));
}

/** The largest difference between two polygons' coordinates. */
function distance(a: string, b: string): number {
  const x = coordinates(a);
  const y = coordinates(b);

  return x.length === y.length
    ? Math.max(...x.map((value, i) => Math.abs(value - y[i]!)))
    : Infinity;
}

/** The generator's polygons, scaled by the tokens the host renders. */
function expectedPolygons(indicator: LoadingIndicator): readonly string[] {
  const style = getComputedStyle(indicator);

  return shapePolygons(
    Number.parseFloat(style.getPropertyValue('--_active-indicator-size')) /
      Number.parseFloat(style.getPropertyValue('--_container-width')),
  );
}

/** The shape's angle: its `rotate` and its `transform`'s rotation, in degrees. */
function rotation(indicator: LoadingIndicator): number {
  const { rotate, transform } = shapeStyle(indicator);
  const { a, b } = new DOMMatrixReadOnly(transform);

  return (
    (rotate === 'none' ? 0 : Number.parseFloat(rotate)) +
    (Math.atan2(b, a) * 180) / Math.PI
  );
}

function scale(indicator: LoadingIndicator): number {
  const { scale: value } = shapeStyle(indicator);

  return value === 'none' ? 1 : Number.parseFloat(value);
}

/** An angle in [0, 360). */
function normalize(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

const TICKS = [0, 1, 2, 3, 4, 5, 6, 7] as const;

describe('mx-loading-indicator', () => {
  describe('shapes', () => {
    it.each(TICKS)(
      'should draw shape %i of the generator at that many ticks',
      (k) => {
        const indicator = createIndicator();
        pauseAt(indicator, k * TICK);

        expect(
          distance(
            shapeStyle(indicator).clipPath,
            expectedPolygons(indicator)[k % SHAPES]!,
          ),
        ).toBeLessThan(0.15);
      },
    );
  });

  describe('rotation', () => {
    it.each(TICKS)(
      'should have turned 360/7 and 90 degrees per tick at %i ticks',
      (k) => {
        const indicator = createIndicator();
        pauseAt(indicator, 0);
        const start = rotation(indicator);
        pauseAt(indicator, k * TICK);

        expect(normalize(rotation(indicator) - start)).toBeCloseTo(
          normalize((360 * k) / SHAPES + 90 * k),
          1,
        );
      },
    );

    it('should start over after 28 ticks', () => {
      const indicator = createIndicator();
      pauseAt(indicator, 0);
      const start = {
        angle: rotation(indicator),
        clipPath: shapeStyle(indicator).clipPath,
        scale: scale(indicator),
      };
      pauseAt(indicator, 28 * TICK);

      // An engine reads the end of a cycle with a rounding error, such as
      // Firefox's 0.0003deg.
      expect({
        angle:
          Math.abs(normalize(rotation(indicator) - start.angle + 180) - 180) <
          0.01,
        shape: distance(shapeStyle(indicator).clipPath, start.clipPath) < 0.01,
        scale: Math.abs(scale(indicator) - start.scale) < 0.001,
      }).toStrictEqual({ angle: true, shape: true, scale: true });
    });
  });

  describe('curve', () => {
    // fast-spatial's curve peaks about 251/650 of the way through a tick.
    const PEAK = (251 / 650) * TICK;

    it('should turn past its quarter turn at the curve peak', async ({
      annotate,
    }) => {
      const indicator = createIndicator();
      pauseAt(indicator, 0);
      const start = rotation(indicator);
      pauseAt(indicator, PEAK);
      const steady = (360 * PEAK) / ROTATION;
      const turn = rotation(indicator) - start - steady;

      // Whether the shape also passes its target is the engine's, and the row
      // reports it without asserting it.
      const [from, to] = expectedPolygons(indicator);
      const current = coordinates(shapeStyle(indicator).clipPath);
      const source = coordinates(from!);
      const target = coordinates(to!);
      const progress = current.map((value, i) =>
        target[i] === source[i]
          ? 1
          : (value - source[i]!) / (target[i]! - source[i]!),
      );
      const changed = progress.filter(
        (_, i) => Math.abs(target[i]! - source[i]!) > 1,
      );
      await annotate(
        `${server.browser}: the morph's mean progress at the peak is ${(
          changed.reduce((sum, value) => sum + value, 0) / changed.length
        ).toFixed(3)}`,
      );

      expect(turn).toBeGreaterThan(95);
    });
  });

  describe('contained', () => {
    it('should match :state(contained) while the attribute is present', () => {
      const indicator = createIndicator();
      const states: boolean[] = [indicator.matches(':state(contained)')];
      indicator.setAttribute('contained', '');
      states.push(indicator.matches(':state(contained)'));
      indicator.removeAttribute('contained');
      states.push(indicator.matches(':state(contained)'));

      expect(states).toStrictEqual([false, true, false]);
    });

    it('should reflect the contained property to the attribute', () => {
      const indicator = createIndicator();
      indicator.contained = true;

      expect(indicator.hasAttribute('contained')).toBe(true);
    });
  });

  describe('reduced motion', () => {
    it.each(TICKS)(
      'should rest as the first shape at scale 1 at %i ticks',
      async (k) => {
        const indicator = await createReducedMotionIndicator();
        pauseAt(indicator, k * TICK + 110);

        // WebKit reads the polygon with a rounding error of 0.000003.
        expect({
          shape:
            distance(
              shapeStyle(indicator).clipPath,
              expectedPolygons(indicator)[0]!,
            ) < 0.01,
          scale: scale(indicator),
        }).toStrictEqual({ shape: true, scale: 1 });
      },
    );

    it.each(TICKS)('should keep the steady rotation at %i ticks', async (k) => {
      const indicator = await createReducedMotionIndicator();
      pauseAt(indicator, 0);
      const start = rotation(indicator);
      pauseAt(indicator, k * TICK);

      expect(normalize(rotation(indicator) - start)).toBeCloseTo(
        normalize((360 * k) / SHAPES),
        1,
      );
    });

    // In each row, an earlier indicator is drawn under the other setting, which
    // it takes while connected, and is removed, so no indicator is connected
    // when the setting changes.
    itFailsInWebKit(
      'should keep only the rotation in an indicator connected after reduced motion was turned on after an indicator was drawn and removed (#401)',
      async () => {
        const earlier = createIndicator();
        await commands.emulateReducedMotion(false);
        await animationNames(earlier);
        earlier.remove();
        await commands.emulateReducedMotion(true);

        expect(await animationNames(createIndicator())).toStrictEqual([
          'rotation',
        ]);
      },
    );

    itFailsInWebKit(
      'should run every motion in an indicator connected after reduced motion was turned off after an indicator was drawn and removed (#401)',
      async () => {
        const earlier = createIndicator();
        await commands.emulateReducedMotion(true);
        await animationNames(earlier);
        earlier.remove();
        await commands.emulateReducedMotion(false);

        expect(await animationNames(createIndicator())).toStrictEqual([
          'rotation',
          'turn',
          'morph',
          'pulse',
        ]);
      },
    );
  });

  describe('focus', () => {
    it('should not be a tab stop', async () => {
      const before = document.createElement('button');
      const after = document.createElement('button');
      document.body.append(before);
      createIndicator();
      document.body.append(after);
      before.focus();

      await userEvent.keyboard(TAB);

      expect(document.activeElement).toBe(after);
    });

    it('should not take focus from focus()', () => {
      const indicator = createIndicator();
      indicator.focus();

      expect(document.activeElement).not.toBe(indicator);
    });
  });

  // The pulse's times are ms into the tick, from the spec video's measurement.
  describe('pulse', () => {
    it('should peak at the pulse scale 110 ms into a tick', () => {
      const indicator = createIndicator();
      pauseAt(indicator, 110);

      expect(Math.abs(scale(indicator) - 1.04)).toBeLessThan(0.005);
    });

    it('should dip below rest 327 ms into a tick', () => {
      const indicator = createIndicator();
      pauseAt(indicator, 327);

      expect(scale(indicator)).toBeLessThan(1);
    });

    it.each([411, 450, 500, 550, 600])(
      'should rest at scale 1 at %i ms into a tick',
      (time) => {
        const indicator = createIndicator();
        pauseAt(indicator, time);

        expect(Math.abs(scale(indicator) - 1)).toBeLessThan(0.002);
      },
    );
  });
});
