/**
 * `repo:RD-165` properties 2, 4, 5 and 6: a press grows the switch's handle on
 * the fast spatial spring, and the handle's place and size at rest follow the
 * selection by CSS transitions. The rows control time by pausing the press
 * value's animation and setting its `currentTime`, and never wait on the
 * clock.
 *
 * The oracle is the closed form of `repo:RD-106` point 1, written here with
 * the system fast spatial spring's stiffness and damping, and the Material
 * tokens of the handle's sizes. Its bound is S1's, a thousandth of the
 * amplitude (`.plan/spring-motion-1/checks/spring-readings.txt`).
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { afterEach, describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import type Switch from '../../src/switch/switch.ts';
import { nextFrame, pixels, resolveComputed } from '../browser.ts';
import {
  finishTransitions,
  handleCentreOf,
  handleOf,
  handleSizeOf,
  mix,
  mountSwitch,
  placeTransitionsOf,
  pointerPress,
  pressesOf,
  pressOf,
  pressValueOf,
  restSizeOf,
  seek,
  sizeTransitionsOf,
} from './switch-press.fixtures.ts';

const STIFFNESS = 800;
const DAMPING = 0.6;
/** S1's bound: a thousandth of the amplitude. */
const BOUND = 0.001;
/** What a size may lose to layout and serialization. */
const PIXEL = 0.5;
/** The motion table's row of the handle's place and size at rest. */
const HANDLE_MOTION = 'expressive.fast-spatial';

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();
});

/**
 * The press value at `ms` after a change from `from` at `velocity` per second
 * toward `to`, on the spring.
 */
function oracle(from: number, velocity: number, to: number, ms: number) {
  const t = ms / 1000;
  const w = Math.sqrt(STIFFNESS);
  const wd = w * Math.sqrt(1 - DAMPING * DAMPING);
  const x0 = from - to;
  const b = (velocity + DAMPING * w * x0) / wd;

  return (
    to +
    Math.exp(-DAMPING * w * t) * (x0 * Math.cos(wd * t) + b * Math.sin(wd * t))
  );
}

/** The handle's width and height that the token prefix names, in px. */
async function sizeOf(prefix: string): Promise<readonly [number, number]> {
  const width = `${prefix}.handle.width`;
  const height = `${prefix}.handle.height`;
  const { values } = await commands.resolveTokenContract({
    contract: 'switch',
    state: 'default',
    tokens: [width, height],
  });

  return [pixels(values[width]!), pixels(values[height]!)];
}

/** Whether each of `size` is the matching value of `expected` within {@link PIXEL}. */
function sizeNear(
  size: readonly number[],
  expected: readonly number[],
): boolean[] {
  return size.map((value, index) => Math.abs(value - expected[index]!) < PIXEL);
}

/** The handle's size that the press value mixes from the resting size. */
function mixedSize(element: Switch, pressed: readonly number[]): number[] {
  const press = pressValueOf(element);

  return restSizeOf(element).map((rest, index) =>
    mix(rest, pressed[index]!, press),
  );
}

describe('repo:RD-165 property 4: the end values', () => {
  it.each([
    ['unselected', { checked: false, icon: false }, 'unselected'],
    ['unselected with an icon', { checked: false, icon: true }, 'with-icon'],
    ['selected', { checked: true, icon: false }, 'selected'],
  ] as const)(
    'should draw the %s handle at rest at press 0 and pressed at press 1',
    async (_, options, prefix) => {
      const rest = await sizeOf(prefix);
      const pressed = await sizeOf('pressed');
      const element = await mountSwitch(options);
      await pointerPress(element);
      finishTransitions(element);
      const press = pressOf(element);
      seek(press, 0);
      const atRest = handleSizeOf(element);
      seek(press, Number(press.effect!.getComputedTiming().endTime));

      expect([
        sizeNear(atRest, rest),
        pressValueOf(element),
        sizeNear(handleSizeOf(element), pressed),
      ]).toEqual([[true, true], 1, [true, true]]);
    },
  );
});

describe('repo:RD-165 properties 2 and 4: the course', () => {
  it.each([50, 139, 250])(
    'should be on the spring, mix the handle’s size by it and keep its centre, at %i ms',
    async (ms) => {
      const pressed = await sizeOf('pressed');
      const element = await mountSwitch();
      const centre = handleCentreOf(element);
      await pointerPress(element);
      finishTransitions(element);
      seek(pressOf(element), ms);
      const value = pressValueOf(element);

      expect([
        Math.abs(value - oracle(0, 0, 1, ms)) < BOUND,
        sizeNear(handleSizeOf(element), mixedSize(element, pressed)),
        sizeNear(handleCentreOf(element), centre),
      ]).toEqual([true, [true, true], [true, true]]);
    },
  );
});

describe('repo:RD-165 property 3: a release mid-flight', () => {
  it('should continue from 1.0111 at +4.988 per second, with a continuous size', async () => {
    const element = await mountSwitch();
    await pointerPress(element);
    finishTransitions(element);
    const press = pressOf(element);
    seek(press, 100);
    const before = handleSizeOf(element);
    const at = pressValueOf(element);
    await commands.pointerRelease();
    const release = pressOf(element);
    seek(release, 0);
    const continued = [pressValueOf(element), handleSizeOf(element)] as const;
    const course = [5, 20, 60].map((ms) => {
      seek(release, ms);

      return Math.abs(pressValueOf(element) - oracle(1.0111, 4.988, 0, ms));
    });

    expect([
      Math.abs(at - 1.0111) < BOUND,
      release === press,
      Math.abs(continued[0] - at) < BOUND,
      sizeNear(continued[1], before),
      course.map((error) => error < BOUND),
    ]).toEqual([true, false, true, [true, true], [true, true, true]]);
  });
});

describe('repo:RD-165 properties 5 and 6: a press and a change of selection', () => {
  it('should mix the size at rest’s transition with the press, with no transition of the size', async () => {
    const pressed = await sizeOf('pressed');
    const element = await mountSwitch();
    await pointerPress(element);
    finishTransitions(element);
    seek(pressOf(element), 100);
    element.checked = true;
    await nextFrame();
    const sizes = sizeTransitionsOf(element);
    const places = placeTransitionsOf(element);

    for (const transition of sizes) {
      transition.pause();
      transition.currentTime =
        Number(transition.effect!.getComputedTiming().duration) / 2;
    }

    expect([
      sizes.map(({ transitionProperty }) => transitionProperty).toSorted(),
      sizes.map(({ playState }) => playState),
      places.map(({ playState }) => playState),
      sizeNear(handleSizeOf(element), mixedSize(element, pressed)),
    ]).toEqual([
      ['--_rest-block-size', '--_rest-inline-size'],
      ['paused', 'paused'],
      ['running'],
      [true, true],
    ]);
  });
});

describe('repo:RD-165 property 2: the spring', () => {
  /** The duration of a press of the switch. */
  async function pressDuration(element: Switch): Promise<number> {
    await pointerPress(element);
    const duration = Number(
      pressOf(element).effect!.getComputedTiming().duration,
    );
    await commands.pointerRelease();

    return duration;
  }

  it('should take 348 ms on the system fast spatial spring', async () => {
    expect(await pressDuration(await mountSwitch())).toBe(348);
  });

  it('should take the duration of a private stiffness that the switch’s sheet gives', async () => {
    const element = await mountSwitch();
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(':host { --_press-stiffness: 200; }');
    element.shadowRoot!.adoptedStyleSheets = [
      ...element.shadowRoot!.adoptedStyleSheets,
      sheet,
    ];
    await nextFrame();

    // Stiffness 200 and damping 0.6 settle in 696 ms, by `springTransition`.
    expect(await pressDuration(element)).toBe(696);
  });
});

describe('repo:RD-165 property 6: the place', () => {
  it('should move the place by a CSS transition on the fast spatial row when checked changes, with no press', async () => {
    const element = await mountSwitch();
    element.checked = true;
    await nextFrame();
    const duration = resolveComputed(
      'transition-duration',
      motionEffects[`${HANDLE_MOTION}.duration`],
    );
    const style = getComputedStyle(handleOf(element));

    expect([
      placeTransitionsOf(element).map((transition) =>
        Number(transition.effect!.getComputedTiming().duration),
      ),
      style.transitionDuration,
      style.transitionTimingFunction,
      pressesOf(element),
    ]).toEqual([
      [parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000)],
      duration,
      resolveComputed(
        'transition-timing-function',
        motionEffects[HANDLE_MOTION],
      ),
      [],
    ]);
  });
});
