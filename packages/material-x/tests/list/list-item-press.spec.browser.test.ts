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
import { nextFrame, pixels, resolveComputed } from '../browser.ts';
import {
  containerOf,
  cornersOf,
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

  describe('repo:RD-266 property 2: the public shape', () => {
    it('should draw --md-list-item-container-shape at every press value', async () => {
      const item = await mountItem(tag, { actions });
      item.style.setProperty('--md-list-item-container-shape', '10px');
      await nextFrame();
      finishTransitions(item);
      await pointerPress(implementationOf(item));
      const press = pressOf(item);
      const corners = [
        0,
        139,
        Number(press.effect!.getComputedTiming().endTime),
      ].map((ms) => {
        seek(press, ms);

        return cornersOf(containerOf(item));
      });

      expect(corners).toEqual([
        [10, 10, 10, 10],
        [10, 10, 10, 10],
        [10, 10, 10, 10],
      ]);
    });
  });

  describe('repo:RD-266 property 1: a percentage in the public shape', () => {
    it('should draw a --md-list-item-container-shape of 50% at every press value', async () => {
      const item = await mountItem(tag, { actions });
      item.style.setProperty('--md-list-item-container-shape', '50%');
      await nextFrame();
      finishTransitions(item);
      await pointerPress(implementationOf(item));
      const press = pressOf(item);
      const corners = [
        0,
        139,
        Number(press.effect!.getComputedTiming().endTime),
      ].map((ms) => {
        seek(press, ms);
        const style = getComputedStyle(containerOf(item));

        return [
          style.borderTopLeftRadius,
          style.borderTopRightRadius,
          style.borderBottomRightRadius,
          style.borderBottomLeftRadius,
        ];
      });

      expect(corners).toEqual(
        Array.from({ length: 3 }, () => ['50%', '50%', '50%', '50%']),
      );
    });
  });

  describe('repo:RD-266 properties 3 and 5: a change of the public shape', () => {
    /** Changes the public shape, and stops its transitions at `ms`. */
    async function changeShapeAt(
      item: HTMLElement,
      from: string | null,
      to: string | null,
      ms: number,
    ): Promise<string> {
      item.style.setProperty('--md-list-item-container-shape', from);
      await nextFrame();
      finishTransitions(item);
      const style = getComputedStyle(containerOf(item));

      if (from) {
        expect(style.borderTopLeftRadius).toBe(from);
      }

      item.style.setProperty('--md-list-item-container-shape', to);
      await nextFrame();

      for (const animation of containerOf(item).getAnimations()) {
        animation.pause();
        animation.currentTime = ms;
      }

      return style.borderTopLeftRadius;
    }

    it.each([
      ['12px', '50%'],
      ['50%', '12px'],
      ['calc(10% + 4px)', '50%'],
    ])('should move from %s to %s through their calc()', async (from, to) => {
      const item = await mountItem(tag, { actions });
      const start = await changeShapeAt(item, from, to, 0);
      const middle = await changeShapeAt(item, from, to, 50);
      /** The percentage and the pixels of a radius. */
      const parts = (radius: string) => [
        Number(/([\d.]+)%/u.exec(radius)?.[1] ?? 0),
        Number(/([\d.]+)px/u.exec(radius)?.[1] ?? 0),
      ];
      const [first, last, current] = [from, to, middle].map(parts);
      const progress = first!.map(
        (value, index) => (current![index]! - value) / (last![index]! - value),
      );

      expect(parts(start)).toEqual(first);
      expect(progress[0]).toBeGreaterThan(0.05);
      expect(progress[0]).toBeLessThan(0.95);
      expect(progress[1]).toBeCloseTo(progress[0]!, 2);
    });

    it('should move from the corner of the state to a length when the page sets the shape', async () => {
      const item = await mountItem(tag, { actions });
      const [rest] = mixedValuesOf(containerOf(item));
      const start = pixels(await changeShapeAt(item, null, '30px', 0));
      const middle = pixels(await changeShapeAt(item, null, '30px', 50));

      expect(start).toBeCloseTo(rest, 1);
      expect(middle).toBeGreaterThan(rest + 1);
      expect(middle).toBeLessThan(29);
    });

    it('should move from a length to the corner of the state when the page removes the shape', async () => {
      const item = await mountItem(tag, { actions });
      const [rest] = mixedValuesOf(containerOf(item));
      const start = pixels(await changeShapeAt(item, '30px', null, 0));
      const middle = pixels(await changeShapeAt(item, '30px', null, 50));

      expect(start).toBeCloseTo(30, 1);
      expect(middle).toBeLessThan(29);
      expect(middle).toBeGreaterThan(rest + 1);
    });
  });

  describe('repo:RD-164 property 5: the transitions', () => {
    it('should transition the corner at rest and pressed on the fast spatial row, and the corner itself in no time without a public shape', async () => {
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
        ['border-radius', '0s', easing],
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
