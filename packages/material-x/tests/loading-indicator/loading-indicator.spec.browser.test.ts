import { describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import type LoadingIndicator from '../../src/loading-indicator/loading-indicator.ts';
import '../../src/loading-indicator/loading-indicator.ts';
import { capture, pixels, resolveComputed } from '../browser.ts';

const CONTRACT = 'loading-indicator';

/** The frame around an indicator, so a shape outside its box would show. */
const MARGIN = 16;

/**
 * Where the pulse rests in a tick, in ms: from 411 ms to 610 ms in the spec
 * video's measurement. The rows read 500 ms.
 */
const REST = 500;

/** Where the turn and the morph are furthest from rest: their curve's peak. */
const MID_TICK = 257;

/**
 * Anti-aliasing: an edge pixel is partly covered, and a pixel is read at its
 * centre, so a shape whose edge is at the limit can colour a pixel whose
 * centre is up to about one pixel past it.
 */
const TOLERANCE = 1.5;

async function resolveTokens(...tokens: readonly string[]) {
  const { values } = await commands.resolveTokenContract({
    contract: CONTRACT,
    state: 'default',
    tokens,
  });

  return values;
}

async function token(name: string): Promise<string> {
  return String((await resolveTokens(name))[name]!);
}

function createIndicator(contained = false): LoadingIndicator {
  const indicator = document.createElement('mx-loading-indicator');
  indicator.toggleAttribute('contained', contained);
  document.body.append(indicator);
  return indicator;
}

/** A CSS duration in ms, as the browser computes it. */
function milliseconds(value: string): number {
  return Number.parseFloat(resolveComputed('animation-duration', value)) * 1000;
}

/** The ms of a tick: the rotation token over the seven shapes. */
async function tick(): Promise<number> {
  return milliseconds(await token('rotation.duration')) / 7;
}

/** The computed timing function of the shape's animation `name`. */
function timingOf(indicator: LoadingIndicator, name: string): string {
  const style = getComputedStyle(indicator, '::before');
  const names = style.animationName.split(/,\s*/u);
  const timings = style.animationTimingFunction.split(/,\s*(?![^(]*\))/u);

  return timings[names.indexOf(name)]!;
}

/** Pauses every animation of the indicator at `time` ms. */
function pauseAt(indicator: LoadingIndicator, time: number): void {
  for (const animation of indicator.getAnimations({ subtree: true })) {
    animation.pause();
    animation.currentTime = time;
  }
}

/**
 * A red indicator on white, framed by `MARGIN`, and the distance of each red
 * pixel's centre from the indicator's centre, with whether it is outside the
 * indicator's box.
 */
async function redPixels(
  time: number,
): Promise<ReadonlyArray<Readonly<{ radius: number; outside: boolean }>>> {
  const frame = document.createElement('div');
  frame.style.cssText = `display: inline-block; padding: ${MARGIN}px; background: white; line-height: 0`;
  const indicator = document.createElement('mx-loading-indicator');
  indicator.style.setProperty('--md-loading-indicator-color', 'rgb(255, 0, 0)');
  frame.append(indicator);
  document.body.append(frame);
  pauseAt(indicator, time);

  const size = indicator.getBoundingClientRect().width;
  const center = MARGIN + size / 2;
  const image = await capture(frame);
  const found: Array<{ radius: number; outside: boolean }> = [];

  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      const at = (y * image.width + x) * 4;
      const [r = 0, g = 0] = image.data.slice(at, at + 2);

      if (r - g > 30) {
        const dx = x + 0.5 - center;
        const dy = y + 0.5 - center;
        found.push({
          radius: Math.hypot(dx, dy),
          outside:
            Math.abs(dx) > size / 2 + TOLERANCE ||
            Math.abs(dy) > size / 2 + TOLERANCE,
        });
      }
    }
  }

  return found;
}

describe('mx-loading-indicator visual contract', () => {
  describe('container', () => {
    it('should take the tokenized container size', async () => {
      const values = await resolveTokens('container.width', 'container.height');
      const { width, height } = createIndicator().getBoundingClientRect();

      expect({ width, height }).toStrictEqual({
        width: pixels(values['container.width']!),
        height: pixels(values['container.height']!),
      });
    });

    it('should draw no container when uncontained', () => {
      expect(getComputedStyle(createIndicator()).backgroundColor).toBe(
        'rgba(0, 0, 0, 0)',
      );
    });

    it('should draw the contained container in the tokenized color', async () => {
      expect(getComputedStyle(createIndicator(true)).backgroundColor).toBe(
        resolveComputed(
          'background-color',
          await token('contained.container.color'),
        ),
      );
    });

    // `full` is half the box's side, which 50% is on the square box.
    it('should give the contained container the full shape', () => {
      const indicator = createIndicator(true);
      const { width, height } = indicator.getBoundingClientRect();

      expect({
        square: width === height,
        radius: getComputedStyle(indicator).borderTopLeftRadius,
      }).toStrictEqual({ square: true, radius: '50%' });
    });
  });

  describe('shape color', () => {
    it('should draw the uncontained shape in the tokenized color', async () => {
      expect(
        getComputedStyle(createIndicator(), '::before').backgroundColor,
      ).toBe(
        resolveComputed(
          'background-color',
          await token('active-indicator.color'),
        ),
      );
    });

    it('should draw the contained shape in the tokenized color', async () => {
      expect(
        getComputedStyle(createIndicator(true), '::before').backgroundColor,
      ).toBe(
        resolveComputed(
          'background-color',
          await token('contained.active-indicator.color'),
        ),
      );
    });
  });

  describe('active size', () => {
    const SHAPES = [0, 1, 2, 3, 4, 5, 6] as const;

    it.each(SHAPES)(
      'should keep shape %i at rest within the tokenized active size',
      async (k) => {
        const limit = pixels(await token('active-indicator.size')) / 2;
        const found = await redPixels(k * (await tick()) + REST);

        expect({
          drawn: found.length > 0,
          furthest:
            Math.max(...found.map(({ radius }) => radius)) <= limit + TOLERANCE,
        }).toStrictEqual({ drawn: true, furthest: true });
      },
    );

    it.each(SHAPES)(
      'should keep shape %i inside the box in the middle of a tick',
      async (k) => {
        const found = await redPixels(k * (await tick()) + MID_TICK);

        expect({
          drawn: found.length > 0,
          outside: found.filter(({ outside }) => outside).length,
        }).toStrictEqual({ drawn: true, outside: 0 });
      },
    );
  });

  describe('internal tokens', () => {
    // Compose's `GlobalRotationDurationMillis`, which the owner kept for the
    // rotation; no token of the set carries it.
    it('should rotate once per rotation.duration', async () => {
      const indicator = createIndicator();
      const rotation = indicator
        .getAnimations({ subtree: true })
        .find(
          (animation) =>
            (animation as CSSAnimation).animationName === 'rotation',
        )!;

      expect(rotation.effect!.getComputedTiming().duration).toBeCloseTo(
        milliseconds(await token('rotation.duration')),
        3,
      );
    });

    // `expressive.fast-spatial`'s curve, chosen for the turn and the morph.
    it('should ease the turn and the morph on morph.easing', async () => {
      const indicator = createIndicator();
      const easing = resolveComputed(
        'animation-timing-function',
        await token('morph.easing'),
      );

      expect([
        timingOf(indicator, 'turn'),
        timingOf(indicator, 'morph'),
      ]).toStrictEqual([easing, easing]);
    });

    // The peak of the pulse measured in the spec video.
    it('should pulse to pulse.scale at its peak, 110 ms into a tick', async () => {
      const indicator = createIndicator();
      pauseAt(indicator, 110);
      const scale = Number.parseFloat(
        getComputedStyle(indicator, '::before').scale,
      );

      expect(Math.abs(scale - Number(await token('pulse.scale')))).toBeLessThan(
        0.005,
      );
    });
  });
});
