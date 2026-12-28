/**
 * `repo:RD-164` properties 2, 4 and 5: an interactive list item's press moves
 * its container's corners on the fast spatial spring. The rows control time by
 * pausing the press value's animation and setting its `currentTime`, and never
 * wait on the clock.
 *
 * The oracle is the closed form of `repo:RD-106` point 1, written here with
 * the system fast spatial spring's stiffness and damping, and the Material
 * tokens of the corners. Its bound is S1's, a thousandth of the amplitude
 * (`.plan/spring-motion-1/checks/spring-readings.txt`).
 *
 * A press can focus the native element, and the focused corner is the pressed
 * one. A row that reads the corners therefore reads the corner at rest at the
 * moment it reads them, and first moves the focus off the item with the press
 * held (`pressHeld`), so that the corner at rest is the hovered one.
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { afterEach, describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../../src/button/button.ts';
import { nextFrame, nextPaint, pixels, resolveComputed } from '../browser.ts';
import {
  containerOf,
  cornersOf,
  drawnCornerOf,
  finishTransitions,
  implementationOf,
  ITEM_CASES,
  mix,
  mixedValuesOf,
  mountItem,
  pointerPress,
  pressHeld,
  pressOf,
  pressValueOf,
  radiiOf,
  seek,
  transitionOf,
} from './list-item-press.fixtures.ts';

const STIFFNESS = 800;
const DAMPING = 0.6;
/** S1's bound: a thousandth of the amplitude. */
const BOUND = 0.001;
/** What a corner may lose to layout and serialization. */
const PIXEL = 0.5;
/** The motion table's row of the corner's transitions at rest. */
const CORNER_MOTION = 'expressive.fast-spatial';

/** The pressed corner of each selection. */
const SHAPES = {
  unselected: {
    pressed: 'md.comp.list.list-item.pressed.container.expressive.shape',
  },
  selected: {
    pressed:
      'md.comp.list.list-item.selected.pressed.container.expressive.shape',
  },
} as const;

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();
});

/** Sets or removes the item's public shape. */
async function setShape(
  item: HTMLElement,
  shape: string | null,
): Promise<void> {
  // Firefox starts a transition only from a style that it has computed.
  radiiOf(containerOf(item));
  item.style.setProperty('--md-list-item-container-shape', shape);
  await nextFrame();
}

function transitionsOf(element: Element): CSSTransition[] {
  return element
    .getAnimations()
    .filter((animation) => animation instanceof CSSTransition);
}

/**
 * Stops the transitions at `ms` and draws them there. Firefox starts a
 * transition that interrupts one from the wrong value while the pause of the
 * interrupted one is pending, so the seek waits for the pause.
 */
async function drawAt(
  transitions: readonly CSSTransition[],
  ms: number,
): Promise<void> {
  for (const transition of transitions) {
    transition.pause();
  }

  await Promise.all(transitions.map(async ({ ready }) => await ready));

  for (const transition of transitions) {
    transition.currentTime = ms;
  }

  await nextPaint();
}

/** Stops the element's transitions at `ms`. */
async function seekTransitions(element: Element, ms: number): Promise<void> {
  await drawAt(transitionsOf(element), ms);
}

/**
 * Stops the element's transitions that aren't stopped yet at their start, and
 * leaves the others where they are.
 */
async function startNewTransitions(element: Element): Promise<void> {
  await drawAt(
    transitionsOf(element).filter(({ playState }) => playState !== 'paused'),
    0,
  );
}

/** Checks that the corner is where it was, and at none of the `ends`. */
function expectContinued(
  corner: number,
  before: number,
  ends: readonly number[],
): void {
  expect(Math.abs(corner - before)).toBeLessThan(0.1);

  for (const end of ends) {
    expect(Math.abs(corner - end)).toBeGreaterThan(1);
  }
}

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

async function shapeOf(name: string): Promise<number> {
  const { values } = await commands.resolveMaterialTokens({ tokens: [name] });

  return pixels(String(values[name]));
}

/** Whether each corner is `expected` within {@link PIXEL}. */
function cornersNear(corners: readonly number[], expected: number): boolean[] {
  return corners.map((corner) => Math.abs(corner - expected) < PIXEL);
}

describe.each(ITEM_CASES)('%s', (_, tag, actions) => {
  describe('repo:RD-164 property 4: the end values', () => {
    it.each(['unselected', 'selected'] as const)(
      'should draw the corner at rest at press 0 and the pressed one at press 1, %s',
      async (selection) => {
        const pressed = await shapeOf(SHAPES[selection].pressed);
        const item = await mountItem(tag, {
          actions,
          selected: selection === 'selected',
        });
        await pressHeld(item);
        const container = containerOf(item);
        const [rest] = mixedValuesOf(container);
        const press = pressOf(item);
        seek(press, 0);
        const atRest = cornersOf(container);
        seek(press, Number(press.effect!.getComputedTiming().endTime));

        expect([
          selection === 'selected' || Math.abs(rest - pressed) >= 1,
          cornersNear(atRest, rest),
          pressValueOf(item),
          cornersNear(cornersOf(container), pressed),
        ]).toEqual([
          true,
          [true, true, true, true],
          1,
          [true, true, true, true],
        ]);
      },
    );
  });

  describe('repo:RD-164 properties 2 and 4: the course', () => {
    it.each([50, 139, 250])(
      'should be on the spring, and mix the corners by it, at %i ms',
      async (ms) => {
        const item = await mountItem(tag, { actions });
        // The focus moves away, so that the corner at rest is the hovered one
        // and not the focused one, which is the pressed one.
        await pressHeld(item);
        seek(pressOf(item), ms);
        const value = pressValueOf(item);
        const [rest, pressed] = mixedValuesOf(containerOf(item));

        expect([
          Math.abs(rest - pressed) >= 1,
          Math.abs(value - oracle(0, 0, 1, ms)) < BOUND,
          cornersNear(cornersOf(containerOf(item)), mix(rest, pressed, value)),
        ]).toEqual([true, true, [true, true, true, true]]);
      },
    );
  });

  describe('repo:RD-164 property 5: a press and a change of state', () => {
    it('should mix the selection’s transition at rest with the press, with no transition of the corner', async () => {
      const item = await mountItem(tag, { actions });
      await pressHeld(item);
      seek(pressOf(item), 100);
      item.toggleAttribute('selected', true);
      await nextFrame();
      const container = containerOf(item);
      const transition = transitionOf(container, '--_rest-container-shape');

      expect(transition, 'the corner’s transition at rest').toBeDefined();
      transition!.pause();
      transition!.currentTime =
        Number(transition!.effect!.getComputedTiming().duration) / 2;
      const [rest, pressed] = mixedValuesOf(container);

      // An engine reports a transition of `border-radius` as one per corner.
      expect([
        [
          'border-top-left-radius',
          'border-top-right-radius',
          'border-bottom-right-radius',
          'border-bottom-left-radius',
        ].map((corner) => transitionOf(container, corner)),
        cornersNear(
          cornersOf(container),
          mix(rest, pressed, pressValueOf(item)),
        ),
      ]).toEqual([
        [undefined, undefined, undefined, undefined],
        [true, true, true, true],
      ]);
    });
  });

  describe('repo:RD-269 properties 1 and 5: the public shape', () => {
    it.each([
      ['10px', { length: 10, percentage: 0 }],
      ['50%', { length: 0, percentage: 50 }],
    ])(
      'should draw a --md-list-item-container-shape of %s at every press value',
      async (shape, radius) => {
        const item = await mountItem(tag, { actions });
        await setShape(item, shape);
        finishTransitions(item);
        await pointerPress(implementationOf(item));
        const press = pressOf(item);
        const radii = [
          0,
          139,
          Number(press.effect!.getComputedTiming().endTime),
        ].map((ms) => {
          seek(press, ms);

          return radiiOf(containerOf(item));
        });

        expect(radii).toEqual(
          Array.from({ length: 3 }, () => [radius, radius, radius, radius]),
        );
      },
    );
  });

  describe('repo:RD-269 property 1: a public shape longer than the item', () => {
    it.each(['9999px', 'calc(infinity * 1px)'])(
      'should draw full corners for %s, at rest and pressed',
      async (shape) => {
        const item = await mountItem(tag, { actions });
        const container = containerOf(item);
        await setShape(item, shape);
        finishTransitions(item);
        const atRest = cornersOf(container);
        await pointerPress(implementationOf(item));
        const press = pressOf(item);
        seek(press, Number(press.effect!.getComputedTiming().endTime));

        expect(Math.min(...atRest)).toBeGreaterThan(container.offsetWidth);
        expect(Math.min(...cornersOf(container))).toBeGreaterThan(
          container.offsetWidth,
        );
      },
    );
  });

  describe('repo:RD-269 property 4: a change of the public shape', () => {
    it.each([
      ['12px', '50%'],
      ['50%', '12px'],
      [null, '30px'],
      ['30px', null],
      ['50%', null],
    ])('should move from %s to %s', async (from, to) => {
      const item = await mountItem(tag, { actions });
      const container = containerOf(item);
      const radius = () => radiiOf(container)[0]!;
      await setShape(item, to);
      finishTransitions(item);
      const last = radius();
      await setShape(item, from);
      finishTransitions(item);
      const first = radius();
      await setShape(item, to);
      await seekTransitions(container, 0);
      const start = radius();
      await seekTransitions(container, 50);
      const current = radius();
      const moving =
        first.percentage === last.percentage ? 'length' : 'percentage';
      const progress =
        (current[moving] - first[moving]) / (last[moving] - first[moving]);

      expect(start.length).toBeCloseTo(first.length, 1);
      expect(start.percentage).toBeCloseTo(first.percentage, 1);
      expect(progress).toBeGreaterThan(0.05);
      expect(progress).toBeLessThan(0.95);
      expect(current.length).toBeCloseTo(
        mix(first.length, last.length, progress),
        1,
      );
      expect(current.percentage).toBeCloseTo(
        mix(first.percentage, last.percentage, progress),
        1,
      );
    });

    it.each([
      ['a set shape is removed', null, '30px', null],
      ['a set percentage is removed', null, '50%', null],
      ['a removed shape is set again', '30px', null, '30px'],
      ['a removed percentage is set again', '50%', null, '50%'],
    ])(
      'should go on from the drawn corner when %s in motion',
      async (_, from, through, to) => {
        const item = await mountItem(tag, { actions });
        const container = containerOf(item);
        await setShape(item, through);
        finishTransitions(item);
        const interruptedEnd = drawnCornerOf(container);
        await setShape(item, from);
        finishTransitions(item);
        const end = drawnCornerOf(container);
        await setShape(item, through);
        await seekTransitions(container, 80);
        const before = drawnCornerOf(container);
        await setShape(item, to);
        await startNewTransitions(container);

        expectContinued(drawnCornerOf(container), before, [
          interruptedEnd,
          end,
        ]);
      },
    );

    it('should go on from the drawn corner when the shape is set in a selection’s motion', async () => {
      const item = await mountItem(tag, { actions });
      const container = containerOf(item);
      const unselected = drawnCornerOf(container);
      radiiOf(container);
      item.toggleAttribute('selected', true);
      await nextFrame();
      await seekTransitions(container, 80);
      const before = drawnCornerOf(container);
      await setShape(item, '30px');
      await startNewTransitions(container);

      const continued = drawnCornerOf(container);
      await setShape(item, null);
      finishTransitions(item);

      expectContinued(continued, before, [
        unselected,
        drawnCornerOf(container),
        30,
      ]);
    });

    it.each(['30px', '50%'])(
      'should go on from the drawn corner when a press starts in the motion to %s',
      async (shape) => {
        const item = await mountItem(tag, { actions });
        const container = containerOf(item);
        await setShape(item, shape);
        finishTransitions(item);
        const end = drawnCornerOf(container);
        await setShape(item, null);
        finishTransitions(item);
        const start = drawnCornerOf(container);
        await setShape(item, shape);
        await seekTransitions(container, 50);
        const before = drawnCornerOf(container);
        await pointerPress(implementationOf(item));
        seek(pressOf(item), 0);
        await nextFrame();
        const pressed = drawnCornerOf(container);
        await seekTransitions(container, 80);
        const later = drawnCornerOf(container);

        expectContinued(pressed, before, [start, end]);
        expect(later).toBeGreaterThan(pressed + 1);
      },
    );

    it.each(['30px', '50%'])(
      'should go on from the drawn corner when the shape changes to %s in a press',
      async (shape) => {
        const item = await mountItem(tag, { actions });
        const container = containerOf(item);
        await pressHeld(item);
        seek(pressOf(item), 70);
        await nextFrame();
        const before = drawnCornerOf(container);
        await setShape(item, shape);
        await startNewTransitions(container);
        const changed = drawnCornerOf(container);
        await seekTransitions(container, 50);
        const later = drawnCornerOf(container);
        finishTransitions(item);
        const end = drawnCornerOf(container);

        expectContinued(changed, before, [end]);
        expect(later).toBeGreaterThan(before + 1);
        expect(Math.abs(later - end)).toBeGreaterThan(1);
      },
    );
  });

  describe('repo:RD-164 property 5, repo:RD-269 property 3: the transitions', () => {
    it('should transition the corner at rest and pressed and the public percentage on the fast spatial row, and not the corner itself', async () => {
      const item = await mountItem(tag, { actions });
      const style = getComputedStyle(containerOf(item));
      const durations = style.transitionDuration.split(', ');
      const easings = style.transitionTimingFunction.split(/, (?![^(]*\))/u);
      // The host of an item with actions also transitions its elevation, which
      // the sortable list's rows read.
      const transitions = style.transitionProperty
        .split(', ')
        .map((property, i) => [property, durations[i], easings[i]])
        .filter(([property]) => property !== '--_level');
      const duration = resolveComputed(
        'transition-duration',
        motionEffects[`${CORNER_MOTION}.duration`],
      );
      const easing = resolveComputed(
        'transition-timing-function',
        motionEffects[CORNER_MOTION],
      );

      expect(transitions).toEqual([
        ['--_rest-container-shape', duration, easing],
        ['--_pressed-container-shape', duration, easing],
        ['--_container-shape-percentage', duration, easing],
      ]);
    });
  });
});

describe('repo:RD-164 property 2: a release mid-flight', () => {
  it('should continue from 1.0111 at +4.988 per second, with a continuous corner', async () => {
    const item = await mountItem('mx-list-button-item');
    const container = containerOf(item);
    // The focus moves away, so that the corner at rest is the hovered one and
    // not the focused one, which is the pressed one.
    await pressHeld(item);
    const press = pressOf(item);
    seek(press, 100);
    const [rest, pressed] = mixedValuesOf(container);
    const before = cornersOf(container);
    const at = pressValueOf(item);
    await commands.pointerRelease();
    const release = pressOf(item);
    seek(release, 0);
    const continued = [pressValueOf(item), cornersOf(container)] as const;
    const course = [5, 20, 60].map((ms) => {
      seek(release, ms);

      return Math.abs(pressValueOf(item) - oracle(1.0111, 4.988, 0, ms));
    });

    expect([
      Math.abs(rest - pressed) >= 1,
      Math.abs(at - 1.0111) < BOUND,
      release === press,
      Math.abs(continued[0] - at) < BOUND,
      continued[1].map(
        (corner, index) => Math.abs(corner - before[index]!) < PIXEL,
      ),
      course.map((error) => error < BOUND),
    ]).toEqual([
      true,
      true,
      false,
      true,
      [true, true, true, true],
      [true, true, true],
    ]);
  });
});

describe('repo:RD-164 property 2: the spring', () => {
  /**
   * The duration of a press of the element, whose press moves on `element`:
   * an item's host, or a button's `.host` (`repo:RD-168` property 2).
   */
  async function pressDuration(
    host: HTMLElement,
    element: Element = host,
  ): Promise<number> {
    await pointerPress(implementationOf(host));
    const duration = Number(
      pressOf(element).effect!.getComputedTiming().duration,
    );
    await commands.pointerRelease();

    return duration;
  }

  it('should take 348 ms on the system fast spatial spring', async () => {
    const item = await mountItem('mx-list-button-item');

    expect(await pressDuration(item)).toBe(348);
  });

  it('should take the duration of a private stiffness that the item’s sheet gives', async () => {
    const SPRING = ':host { --_press-stiffness: 200; --_press-damping: 0.6; }';
    const button = document.createElement('mx-button');
    button.textContent = 'Button';
    document.body.append(button);
    await nextFrame();
    const item = await mountItem('mx-list-button-item');

    for (const host of [button, item]) {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(SPRING);
      host.shadowRoot!.adoptedStyleSheets = [
        ...host.shadowRoot!.adoptedStyleSheets,
        sheet,
      ];
    }

    await nextFrame();
    const expected = await pressDuration(button, implementationOf(button));

    expect([expected === 348, await pressDuration(item)]).toEqual([
      false,
      expected,
    ]);
  });
});
