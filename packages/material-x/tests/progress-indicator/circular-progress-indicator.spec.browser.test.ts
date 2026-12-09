import { afterEach, describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import type CircularProgressIndicator from '../../src/progress-indicator/circular-progress-indicator.ts';
import '../../src/progress-indicator/circular-progress-indicator.ts';
import { nextFrame, pixels, resolveComputed } from '../browser.ts';
import {
  arcs,
  animatesOf,
  createIndicator as createDrawnIndicator,
  pauseAt,
  read,
  SIZE,
  type Circle,
} from './circle.ts';

/**
 * Anti-aliasing: a pixel is read where the color covers at least half of it,
 * so an edge can be read up to half a pixel's diagonal from where it is.
 */
const TOLERANCE = Math.SQRT1_2;

/** A color that no token of the sets resolves to. */
const OVERRIDE = 'rgb(1, 2, 3)';

/**
 * MDC-Android's `retreat`, which no token of `md.comp.progress-indicator`
 * carries. Source: `CircularIndeterminateRetreatAnimatorDelegate.java`,
 * `TOTAL_DURATION_IN_MS`, `DELAY_SPINS_IN_MS`, `DURATION_SPIN_IN_MS` and
 * `END_FRACTION_RANGE`, adopted by `repo:RD-82` property 7 and `repo:RD-88`
 * property 3. Reviewed: 2026-12-02. It can't come from tproc, because the
 * store has no token for it.
 */
const CYCLE = 6000;
const SPIN_DELAYS = [0, 1500, 3000, 4500] as const;
const SPIN_DURATION = 500;
const HEAD = [0.1, 0.87] as const;

/**
 * The wave's travel, one wavelength per second, in ms. Source: Jetpack
 * Compose's `WavyProgressIndicatorDefaults`, whose default wave speed is the
 * wavelength per second (`repo:RD-88` property 3). Reviewed: 2026-12-02. It
 * can't come from tproc, because the store has no token for it.
 */
const WAVE_TRAVEL = 1000;

afterEach(async () => {
  if (server.provider === 'playwright') {
    await commands.emulateForcedColors(false);
  }
});

async function token(contract: string, name: string): Promise<string> {
  const { values } = await commands.resolveTokenContract({
    contract,
    state: 'default',
    tokens: [name],
  });

  return String(values[name]!);
}

async function circularToken(name: string): Promise<number> {
  return pixels(await token('progress-indicator.circular', name));
}

async function materialToken(name: string): Promise<string> {
  const { values } = await commands.resolveMaterialTokens({ tokens: [name] });

  return String(values[name]!);
}

/** A CSS duration in ms. */
function milliseconds(duration: string): number {
  const value = Number.parseFloat(duration);

  return duration.endsWith('ms') ? value : value * 1000;
}

function createIndicator(
  attributes: Readonly<Record<string, string>> = {},
): CircularProgressIndicator {
  const indicator = document.createElement('mx-circular-progress-indicator');
  for (const [name, value] of Object.entries(attributes)) {
    indicator.setAttribute(name, value);
  }

  document.body.append(indicator);
  return indicator;
}

function part(indicator: CircularProgressIndicator, selector: string): Element {
  return indicator.shadowRoot!.querySelector(selector)!;
}

/** The computed strokes of the arc and the track. */
function colors(indicator: CircularProgressIndicator) {
  return {
    active: getComputedStyle(part(indicator, '.arc')).stroke,
    track: getComputedStyle(part(indicator, '.track')).stroke,
  };
}

/** The drawing's CSS animation `name`. */
function animationOf(
  indicator: CircularProgressIndicator,
  name: string,
): CSSAnimation {
  return indicator
    .shadowRoot!.getAnimations()
    .find(
      (animation) => (animation as CSSAnimation).animationName === name,
    ) as CSSAnimation;
}

/**
 * The length that `color` covers along the ray at `angle`, out to `end`, in
 * CSS px.
 */
// oxlint-disable-next-line max-params
function rayLength(
  circle: Circle,
  color: 'active' | 'track',
  angle: number,
  step: number,
  end: number,
): number {
  let length = 0;

  for (let radius = step / 2; radius < end; radius += step) {
    if (circle.cover(color, angle, radius) >= 0.5) {
      length += step;
    }
  }

  return length;
}

const SHAPES = [
  ['flat', {}, 'size'],
  ['wavy', { wavy: '' }, 'with-wave.size'],
] as const;

describe('mx-circular-progress-indicator visual contract', () => {
  describe('box', () => {
    it.each(SHAPES)(
      'should take the tokenized size when %s',
      async (_, attributes, name) => {
        const size = await circularToken(name);
        const { width, height } =
          createIndicator(attributes).getBoundingClientRect();

        expect({ width, height }).toStrictEqual({ width: size, height: size });
      },
    );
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
        });
      },
    );

    it.each(SHAPES)(
      'should draw the active indicator in --md-progress-indicator-color when %s',
      (_, attributes) => {
        const indicator = createIndicator({ value: '0.5', ...attributes });
        indicator.style.setProperty('--md-progress-indicator-color', OVERRIDE);

        expect(colors(indicator).active).toBe(OVERRIDE);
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
        });
      },
    );
  });

  // Each shape is drawn at its tokenized size, at progress 0.5, so the arc
  // runs from 12 to 6 o'clock and the track back.
  describe.each(SHAPES)('drawn sizes when %s', (_, attributes, name) => {
    async function drawn() {
      const size = await circularToken(name);
      const thickness = await circularToken('active-indicator.thickness');
      const indicator = createDrawnIndicator(
        { value: '0.5', ...attributes },
        size,
      );
      pauseAt(indicator, 0);
      const circle = await read(indicator);
      const step = 1 / devicePixelRatio;

      return { circle, step, size, radius: (size - thickness) / 2 };
    }

    it('should draw the active indicator in the tokenized thickness', async () => {
      const { circle, step, size } = await drawn();

      expect(
        Math.abs(
          rayLength(circle, 'active', 90, step, size / 2) -
            (await circularToken('active-indicator.thickness')),
        ),
      ).toBeLessThanOrEqual(TOLERANCE);
    });

    it('should draw the track in the tokenized thickness', async () => {
      const { circle, step, size } = await drawn();

      expect(
        Math.abs(
          rayLength(circle, 'track', 270, step, size / 2) -
            (await circularToken('track.thickness')),
        ),
      ).toBeLessThanOrEqual(TOLERANCE);
    });

    // Along the track's circle, from the last ray that meets the arc's cap at
    // 6 o'clock to the first that meets the track's. A wavy arc ends on a
    // trough, whose cap reaches 0.35px farther than one on the circle would.
    it('should leave the tokenized gap between the caps', async () => {
      const { circle, radius } = await drawn();
      const meets = (color: 'active' | 'track', angle: number) =>
        circle.centre(color, angle) !== null;
      let end = 90;

      while (meets('active', end + 0.25)) {
        end += 0.25;
      }

      let start = end;

      while (!meets('track', start)) {
        start += 0.25;
      }

      expect(
        Math.abs(
          ((start - end) * Math.PI * radius) / 180 -
            (await circularToken('track-active-indicator-space')),
        ),
      ).toBeLessThanOrEqual(TOLERANCE * 2);
    });
  });

  // The wave is read at ten times its box, along rays from the centre.
  describe('wave', () => {
    async function centres(): Promise<
      ReadonlyArray<readonly [number, number]>
    > {
      const indicator = createDrawnIndicator({ value: '0.5', wavy: '' });
      pauseAt(indicator, 0);
      const circle = await read(indicator);
      const scale = SIZE / (await circularToken('with-wave.size'));

      return Array.from({ length: 171 }, (_, i) => {
        const angle = 5 + i;

        return [angle, circle.centre('active', angle)! / scale] as const;
      });
    }

    it('should draw the crests twice the tokenized amplitude from the troughs', async () => {
      const radii = (await centres()).map(([, radius]) => radius);

      expect(
        Math.abs(
          Math.max(...radii) -
            Math.min(...radii) -
            2 * (await circularToken('active-indicator.wave.amplitude')),
        ),
      ).toBeLessThanOrEqual(0.1);
    });

    // Compose's crest count, `max(5, round(2πr / wavelength))` with r on the
    // stroke's centre, against the angle between the drawn crests.
    it('should draw the crest count that the tokenized wavelength gives', async () => {
      const found = await centres();
      const crests = found
        .filter(
          ([, radius], i) =>
            i > 0 &&
            i < found.length - 1 &&
            radius >= found[i - 1]![1] &&
            radius > found[i + 1]![1],
        )
        .map(([angle]) => angle);
      const radius =
        ((await circularToken('with-wave.size')) -
          (await circularToken('active-indicator.thickness'))) /
        2;
      const expected = Math.max(
        5,
        Math.round(
          (2 * Math.PI * radius) /
            (await circularToken('active-indicator.wave.wavelength')),
        ),
      );
      const spacing = (crests.at(-1)! - crests[0]!) / (crests.length - 1);

      expect(Math.round(360 / spacing)).toBe(expected);
    });
  });

  // At progress 0.5, the wavy arc runs from the crest at 12 o'clock to the
  // trough at 6 o'clock. Each cap is a half disc of half the thickness centred
  // on its end, so the last ray that meets it is at the end's angle plus
  // asin(thickness / 2 / the end's radius). A pixel is a smaller angle at a
  // larger size, so the tolerance is the angle of the anti-aliasing tolerance
  // on the circle, plus the rays' step.
  describe.each([
    ['at the tokenized size', null],
    ['at a size that the page sets', SIZE],
  ] as const)("wavy arc's ends %s", (_, pageSize) => {
    async function ends() {
      const box = await circularToken('with-wave.size');
      const thickness = await circularToken('active-indicator.thickness');
      const amplitude = await circularToken('active-indicator.wave.amplitude');
      const size = pageSize ?? box;
      const indicator = createDrawnIndicator({ value: '0.5', wavy: '' }, size);
      pauseAt(indicator, 0);
      const circle = await read(indicator);
      const crest = (box - thickness) / 2;
      const cap = (radius: number) =>
        (Math.asin(thickness / 2 / radius) * 180) / Math.PI;
      const tolerance =
        ((TOLERANCE / ((crest * size) / box)) * 180) / Math.PI + 0.25;

      return { circle, crest, trough: crest - 2 * amplitude, cap, tolerance };
    }

    it('should end the arc on the trough at 6 o’clock', async () => {
      const { circle, trough, cap, tolerance } = await ends();
      let end = 90;

      while (circle.centre('active', end + 0.25) !== null) {
        end += 0.25;
      }

      expect(Math.abs(end - (180 + cap(trough)))).toBeLessThanOrEqual(
        tolerance,
      );
    });

    it('should start the arc on the crest at 12 o’clock', async () => {
      const { circle, crest, cap, tolerance } = await ends();
      let start = 0;

      while (circle.centre('active', start - 0.25) !== null) {
        start -= 0.25;
      }

      expect(Math.abs(start + cap(crest))).toBeLessThanOrEqual(tolerance);
    });
  });

  describe('motion', () => {
    it.each(['rotation', 'arc-head', 'spins'])(
      "should run %s over retreat's 6000 ms",
      (name) => {
        expect(
          animationOf(createIndicator(), name).effect!.getComputedTiming()
            .duration,
        ).toBe(CYCLE);
      },
    );

    it("should spin at retreat's delays for 500 ms each", () => {
      const offsets = (
        animationOf(createIndicator(), 'spins').effect as KeyframeEffect
      )
        .getKeyframes()
        .map(({ computedOffset }) => computedOffset * CYCLE);
      const expected = [
        ...SPIN_DELAYS.flatMap((delay) => [delay, delay + SPIN_DURATION]),
        CYCLE,
      ];

      expect(
        offsets.length === expected.length &&
          offsets.every((offset, i) => Math.abs(offset - expected[i]!) < 0.01),
      ).toBe(true);
    });

    it.each([
      [0, HEAD[0]],
      [3000, HEAD[1]],
    ])(
      "should draw the arc over retreat's share of the circle at %i ms",
      async (time, share) => {
        const indicator = createDrawnIndicator();
        pauseAt(indicator, time);
        const [[from, to]] = arcs(
          await read(indicator),
          'active',
          (SIZE / 40) * 18,
        ) as [readonly [number, number]];
        // A round cap of the 4dp stroke at each end, on the 18dp circle.
        const caps = (4 * Math.asin(2 / 36) * 180) / Math.PI;

        expect(Math.abs(to - from - caps - 360 * share)).toBeLessThan(2);
      },
    );

    it('should ease the arc and the spins on standard', async () => {
      const easing = resolveComputed(
        'animation-timing-function',
        await materialToken('md.sys.motion.easing.standard'),
      );
      const indicator = createIndicator();

      expect([
        getComputedStyle(part(indicator, 'g')).animationTimingFunction,
        getComputedStyle(part(indicator, '.indicator'))
          .animationTimingFunction.split(/,\s*(?![^(]*\))/u)
          .at(-1),
      ]).toStrictEqual([easing, easing]);
    });

    it('should travel the wave once per second', () => {
      expect(
        animationOf(
          createIndicator({ value: '0.5', wavy: '' }),
          'phase',
        ).effect!.getComputedTiming().duration,
      ).toBe(WAVE_TRAVEL);
    });

    // A change of the progress across 0.1 or 0.95 begins an `<animate>` with
    // the tokens' duration and splines.
    it.each([
      ['grow', '0.05', '0.5', 0, 'md.sys.motion.easing.standard'],
      [
        'flatten',
        '0.5',
        '0.97',
        1,
        'md.sys.motion.easing.emphasized.accelerate',
      ],
    ] as const)(
      'should %s the wave from %s to %s over long2',
      // oxlint-disable-next-line max-params
      async (_, from, to, index, easing) => {
        const indicator = createIndicator({ value: from, wavy: '' });
        await nextFrame();
        indicator.setAttribute('value', to);
        const animate = animatesOf(indicator)[index];
        const bezier = /cubic-bezier\(([^)]*)\)/u.exec(
          await materialToken(easing),
        )![1]!;

        expect({
          duration: animate.getSimpleDuration() * 1000,
          splines: animate.getAttribute('keySplines'),
        }).toStrictEqual({
          duration: milliseconds(
            await materialToken('md.sys.motion.duration.long2'),
          ),
          splines: bezier.split(/,\s*/u).join(' '),
        });
      },
    );
  });
});
