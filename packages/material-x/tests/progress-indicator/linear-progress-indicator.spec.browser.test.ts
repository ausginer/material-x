import { afterEach, describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import type LinearProgressIndicator from '../../src/progress-indicator/linear-progress-indicator.ts';
import '../../src/progress-indicator/linear-progress-indicator.ts';
import { pixels, resolveComputed } from '../browser.ts';
import {
  createIndicator as createDrawnIndicator,
  read,
  runs,
  WIDTH,
} from './drawing.ts';

/**
 * Anti-aliasing: a pixel is read where the color covers at least half of it,
 * so an edge can be read up to half a pixel's diagonal from where it is.
 */
const TOLERANCE = Math.SQRT1_2;

/** A color that no token of the sets resolves to. */
const OVERRIDE = 'rgb(1, 2, 3)';

/**
 * The indeterminate cycle, in ms. No token of `md.comp.progress-indicator`
 * carries it. Source: Jetpack Compose's `ProgressIndicator.kt`, the linear
 * indeterminate indicator's 1750 ms, kept by the owner's ruling of
 * 2026-11-30 (`repo:RD-82` property 5). Reviewed: 2026-12-01. It can't come
 * from tproc, because the store has no token for it.
 */
const CYCLE = 1750;

/**
 * Each indeterminate line end's `[delay, duration]`, in ms into the cycle.
 * Source, review and reason: `CYCLE`'s.
 */
const LINE_ENDS = {
  head1: [0, 1000],
  tail1: [250, 1000],
  head2: [650, 850],
  tail2: [900, 850],
} as const;

/**
 * The wave's travel, one wavelength per second, in ms. Source: Jetpack
 * Compose's `WavyProgressIndicatorDefaults`, whose default wave speed is the
 * wavelength per second (`repo:RD-82` property 4). Reviewed: 2026-12-01. It
 * can't come from tproc, because the store has no token for it.
 */
const WAVE_TRAVEL = 1000;

/**
 * The flat indicator's change of value: Compose's
 * `ProgressIndicatorDefaults.ProgressAnimationSpec`, a critically damped
 * spring at `StiffnessVeryLow`, over the time in which a change of the whole
 * range settles within 1/1000: `(1 + ωt)e^(−ωt) = 1/1000` with ω = √50 per
 * second, rounded up to a whole ms (`repo:RD-87` property 10).
 */
function springDuration(): number {
  const omega = Math.sqrt(50);
  let low = 0;
  let high = 10;

  while (high - low > 1e-6) {
    const t = (low + high) / 2;
    const x = omega * t;

    if ((1 + x) * Math.exp(-x) > 1 / 1000) {
      low = t;
    } else {
      high = t;
    }
  }

  return Math.ceil(high * 1000);
}

afterEach(async () => {
  if (server.provider === 'playwright') {
    await commands.emulateForcedColors(false);
  }
});

async function resolveTokens(contract: string, ...tokens: readonly string[]) {
  const { values } = await commands.resolveTokenContract({
    contract,
    state: 'default',
    tokens,
  });

  return values;
}

async function token(contract: string, name: string): Promise<string> {
  return String((await resolveTokens(contract, name))[name]!);
}

async function linearToken(name: string): Promise<number> {
  return pixels(await token('progress-indicator.linear', name));
}

async function materialToken(name: string): Promise<string> {
  const { values } = await commands.resolveMaterialTokens({ tokens: [name] });

  return String(values[name]!);
}

function createIndicator(
  attributes: Readonly<Record<string, string>> = {},
): LinearProgressIndicator {
  const indicator = document.createElement('mx-linear-progress-indicator');
  for (const [name, value] of Object.entries(attributes)) {
    indicator.setAttribute(name, value);
  }

  document.body.append(indicator);
  return indicator;
}

function part(indicator: LinearProgressIndicator, selector: string): Element {
  return indicator.shadowRoot!.querySelector(selector)!;
}

/** The computed colors of the line's cap, the track and the stop indicator. */
function colors(indicator: LinearProgressIndicator) {
  return {
    active: getComputedStyle(part(indicator, '.line'), '::before')
      .backgroundColor,
    track: getComputedStyle(part(indicator, '.track')).backgroundColor,
    stop: getComputedStyle(part(indicator, '.stop')).backgroundColor,
  };
}

/** Each item of a computed list, split at its top-level commas. */
function list(value: string): readonly string[] {
  return value.split(/,\s*(?![^(]*\))/u);
}

/** The drawing's transition of `property`: its duration and its easing. */
function transitionOf(indicator: LinearProgressIndicator, property: string) {
  const style = getComputedStyle(part(indicator, '.indicator'));
  const index = list(style.transitionProperty).indexOf(property);

  return {
    duration: list(style.transitionDuration)[index],
    easing: list(style.transitionTimingFunction)[index],
  };
}

/** The drawing's animation `name`. */
function animationOf(
  indicator: LinearProgressIndicator,
  name: string,
): CSSAnimation {
  return indicator
    .shadowRoot!.getAnimations()
    .find(
      (animation) => (animation as CSSAnimation).animationName === name,
    ) as CSSAnimation;
}

const SHAPES = [
  ['flat', {}],
  ['wavy', { wavy: '' }],
] as const;

describe('mx-linear-progress-indicator visual contract', () => {
  describe('box', () => {
    it('should take the tokenized height', async () => {
      expect(createIndicator().getBoundingClientRect().height).toBe(
        await linearToken('height'),
      );
    });

    it('should take the tokenized height with the wave', async () => {
      expect(createIndicator({ wavy: '' }).getBoundingClientRect().height).toBe(
        await linearToken('with-wave.height'),
      );
    });

    it("should fill its container's inline size", () => {
      const container = document.createElement('div');
      container.style.inlineSize = '320px';
      const indicator = document.createElement('mx-linear-progress-indicator');
      container.append(indicator);
      document.body.append(container);

      expect(indicator.getBoundingClientRect().width).toBe(320);
    });
  });

  describe('colors', () => {
    it.each(SHAPES)(
      'should draw the tokenized colors when %s',
      async (_, attributes) => {
        const contract = 'progress-indicator';

        expect(
          colors(createIndicator({ value: '0.5', ...attributes })),
        ).toStrictEqual({
          active: resolveComputed(
            'color',
            await token(contract, 'active-indicator.color'),
          ),
          track: resolveComputed('color', await token(contract, 'track.color')),
          stop: resolveComputed(
            'color',
            await token(contract, 'stop-indicator.color'),
          ),
        });
      },
    );

    it.each(SHAPES)(
      'should draw the active and stop indicators in --md-progress-indicator-color when %s',
      (_, attributes) => {
        const indicator = createIndicator({ value: '0.5', ...attributes });
        indicator.style.setProperty('--md-progress-indicator-color', OVERRIDE);
        const { active, stop } = colors(indicator);

        expect({ active, stop }).toStrictEqual({
          active: OVERRIDE,
          stop: OVERRIDE,
        });
      },
    );

    it.each(SHAPES)(
      'should draw the track in --md-progress-indicator-track-color when %s',
      (_, attributes) => {
        const indicator = createIndicator({ value: '0.5', ...attributes });
        indicator.style.setProperty(
          '--md-progress-indicator-track-color',
          OVERRIDE,
        );

        expect(colors(indicator).track).toBe(OVERRIDE);
      },
    );
  });

  // Playwright emulates forced colors in Chromium and Firefox, not WebKit.
  describe.skipIf(
    server.browser === 'webkit' || server.provider !== 'playwright',
  )('forced colors', () => {
    // The indicator connects first: WebKit keeps a shared stylesheet's media
    // result when no connected shadow root uses it at the change.
    it.each(SHAPES)(
      'should draw in CanvasText and the track in GrayText when %s',
      async (_, attributes) => {
        const indicator = createIndicator({ value: '0.5', ...attributes });
        await commands.emulateForcedColors(true);

        expect(colors(indicator)).toStrictEqual({
          active: resolveComputed('color', 'CanvasText'),
          track: resolveComputed('color', 'GrayText'),
          stop: resolveComputed('color', 'CanvasText'),
        });
      },
    );
  });

  // At progress 0.5 in a 240px box, read along the box's centre row and down
  // a column.
  describe('drawn sizes', () => {
    /** The rows of `color` in the column at `x`, as a count of CSS px. */
    async function columnRuns(
      attributes: Readonly<Record<string, string>>,
      color: 'active' | 'track',
      x: number,
    ): Promise<number> {
      const drawing = await read(createDrawnIndicator(attributes));
      const step = 1 / drawing.scale;
      let count = 0;

      for (let y = step / 2; y < drawing.height; y += step) {
        if (drawing[color](x, y) >= 0.5) {
          count += step;
        }
      }

      return count;
    }

    it('should draw the active indicator in the tokenized thickness', async () => {
      expect(
        Math.abs(
          (await columnRuns({ value: '0.5' }, 'active', WIDTH / 4)) -
            (await linearToken('active-indicator.thickness')),
        ),
      ).toBeLessThanOrEqual(TOLERANCE);
    });

    it('should draw the track in the tokenized thickness', async () => {
      expect(
        Math.abs(
          (await columnRuns({ value: '0.5' }, 'track', (WIDTH * 3) / 4)) -
            (await linearToken('track.thickness')),
        ),
      ).toBeLessThanOrEqual(TOLERANCE);
    });

    it('should leave the tokenized gap between the active indicator and the track', async () => {
      const drawing = await read(createDrawnIndicator({ value: '0.5' }));
      const [line] = runs(drawing, 'active');
      const [track] = runs(drawing, 'track');

      expect(
        Math.abs(
          track!.start -
            line!.end -
            (await linearToken('track-active-indicator-space')),
        ),
      ).toBeLessThanOrEqual(TOLERANCE * 2);
    });

    it('should draw the stop indicator in the tokenized size at the end', async () => {
      const drawing = await read(createDrawnIndicator({ value: '0.5' }));
      const stop = runs(drawing, 'active').at(-1)!;

      expect({
        end: stop.end,
        size:
          Math.abs(
            stop.end - stop.start - (await linearToken('stop-indicator.size')),
          ) <=
          TOLERANCE * 2,
      }).toStrictEqual({ end: WIDTH, size: true });
    });

    // The wavy stop indicator shrinks toward the end to the distance that the
    // progress leaves, `min(size, (1 − progress) × width)`: the prototype's
    // rule, which the implementer's report names. At rest the line's cap
    // covers that distance in the same color, so the row reads the box.
    it('should shrink the wavy stop indicator toward the end to the distance that the progress leaves', async () => {
      const progress = 0.99;
      const indicator = createDrawnIndicator({
        value: String(progress),
        wavy: '',
      });
      const host = indicator.getBoundingClientRect();
      const stop = part(indicator, '.stop').getBoundingClientRect();
      const size = Math.min(
        await linearToken('stop-indicator.size'),
        (1 - progress) * WIDTH,
      );

      expect({
        end: Math.abs(stop.right - host.right) < 0.01,
        width: Math.abs(stop.width - size) < 0.01,
        height: Math.abs(stop.height - size) < 0.01,
      }).toStrictEqual({ end: true, width: true, height: true });
    });

    // The wave's height, from crest to trough, is twice the amplitude plus
    // the stroke.
    it('should draw a wave of the tokenized amplitude', async () => {
      const drawing = await read(
        createDrawnIndicator({ value: '0.5', wavy: '' }),
      );
      const step = 1 / drawing.scale;
      let top = Infinity;
      let bottom = -Infinity;

      for (let x = step / 2; x < WIDTH / 2; x += step) {
        for (let y = step / 2; y < drawing.height; y += step) {
          if (drawing.active(x, y) >= 0.5) {
            top = Math.min(top, y - step / 2);
            bottom = Math.max(bottom, y + step / 2);
          }
        }
      }

      expect(
        Math.abs(
          bottom -
            top -
            (2 * (await linearToken('active-indicator.wave.amplitude')) +
              (await linearToken('active-indicator.thickness'))),
        ),
      ).toBeLessThanOrEqual(TOLERANCE * 2);
    });
  });

  describe('motion', () => {
    it('should run the indeterminate cycle in 1750 ms', () => {
      const indicator = createIndicator();

      expect(
        Object.keys(LINE_ENDS).map(
          (name) =>
            animationOf(indicator, name).effect!.getComputedTiming().duration,
        ),
      ).toStrictEqual([CYCLE, CYCLE, CYCLE, CYCLE]);
    });

    it.each(Object.entries(LINE_ENDS))(
      "should run %s at Compose's delay and duration",
      (name, [delay, duration]) => {
        const offsets = (
          animationOf(createIndicator(), name).effect as KeyframeEffect
        )
          .getKeyframes()
          .map(({ computedOffset }) => computedOffset * CYCLE);

        // A delay of 0 is the first keyframe.
        const expected = [...new Set([0, delay, delay + duration, CYCLE])];

        expect(
          offsets.length === expected.length &&
            offsets.every(
              (offset, i) => Math.abs(offset - expected[i]!) < 0.01,
            ),
        ).toBe(true);
      },
    );

    it('should ease the indeterminate lines on emphasized accelerate', async () => {
      const easing = resolveComputed(
        'animation-timing-function',
        await materialToken('md.sys.motion.easing.emphasized.accelerate'),
      );

      expect(
        list(
          getComputedStyle(part(createIndicator(), '.indicator'))
            .animationTimingFunction,
        ),
      ).toStrictEqual([easing, easing, easing, easing]);
    });

    it('should travel the wave once per second', () => {
      expect(
        animationOf(
          createIndicator({ value: '0.5', wavy: '' }),
          'phase',
        ).effect!.getComputedTiming().duration,
      ).toBe(WAVE_TRAVEL);
    });

    it("should change a flat indicator's value over the spring's settling time", () => {
      expect(
        transitionOf(createIndicator(), '--_progress-indicator-progress')
          .duration,
      ).toBe(resolveComputed('transition-duration', `${springDuration()}ms`));
    });

    it("should change a wavy indicator's value linearly over long2", async () => {
      expect(
        transitionOf(
          createIndicator({ wavy: '' }),
          '--_progress-indicator-progress',
        ),
      ).toStrictEqual({
        duration: resolveComputed(
          'transition-duration',
          await materialToken('md.sys.motion.duration.long2'),
        ),
        easing: 'linear',
      });
    });

    it.each([
      ['grow', '0.5', 'md.sys.motion.easing.standard'],
      ['flatten', '0.05', 'md.sys.motion.easing.emphasized.accelerate'],
    ])('should %s the wave over long2 on %s', async (_, value, easing) => {
      expect(
        transitionOf(
          createIndicator({ value, wavy: '' }),
          '--_progress-indicator-amplitude',
        ),
      ).toStrictEqual({
        duration: resolveComputed(
          'transition-duration',
          await materialToken('md.sys.motion.duration.long2'),
        ),
        easing: resolveComputed(
          'transition-timing-function',
          await materialToken(easing),
        ),
      });
    });
  });
});
