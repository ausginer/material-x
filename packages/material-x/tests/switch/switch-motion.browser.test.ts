/**
 * The transitions of the switch's handle, with and without reduced motion. A
 * change of `checked` transitions the handle's place, on `.handle`, and its
 * size at rest, on its `::before`. A press moves the handle's size by the press
 * value's spring, which `switch-press.spec.browser.test.ts` reads, and runs no
 * transition of the handle (`repo:RD-165` properties 4 to 6).
 */
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, server } from 'vitest/browser';
import '../../src/switch/switch.ts';
import type Switch from '../../src/switch/switch.ts';
import { nextFrame } from '../browser.ts';

function createSwitch(): Switch {
  const element = document.createElement('mx-switch');
  element.setAttribute('aria-label', 'Wi-Fi');
  document.body.append(element);
  return element;
}

/** A switch that has drawn, so a change of its handle transitions. */
async function createRendered(): Promise<Switch> {
  const element = createSwitch();
  await nextFrame();
  await nextFrame();
  return element;
}

async function reduceMotion(): Promise<void> {
  await commands.emulateReducedMotion(true);
  onTestFinished(() => commands.emulateReducedMotion(false));
  await nextFrame();
  await nextFrame();
}

/**
 * The durations of the handle's CSS transitions, on the handle and its
 * `::before`. The ripple in the handle has transitions of its own, on its own
 * element, which a press or a hover starts.
 */
function transitionDurations(element: Switch): readonly unknown[] {
  const handle = element.shadowRoot!.querySelector('.handle');

  return element
    .shadowRoot!.getAnimations()
    .filter(
      (animation) =>
        animation instanceof CSSTransition &&
        (animation.effect as KeyframeEffect).target === handle,
    )
    .map((animation) => animation.effect!.getTiming().duration);
}

/** The durations of the handle's transitions after `checked` changes. */
async function durationsOnChange(element: Switch): Promise<unknown> {
  element.checked = true;
  await nextFrame();
  return transitionDurations(element);
}

/** The durations of the handle's transitions while a pointer presses it. */
async function durationsOnPress(element: Switch): Promise<unknown> {
  const { left, top, width, height } = element.getBoundingClientRect();

  await commands.pointerPress(left + width / 2, top + height / 2);
  onTestFinished(() => commands.pointerRelease());
  await nextFrame();

  return transitionDurations(element);
}

/** Tproc's `expressive.fast-spatial` duration, in ms. */
async function fastSpatialMs(): Promise<number> {
  const { values } = await commands.resolveTokenContract({
    contract: 'switch',
    state: 'default',
    tokens: ['handle.duration'],
  });
  const duration = String(values['handle.duration']);

  return duration.endsWith('ms')
    ? parseFloat(duration)
    : parseFloat(duration) * 1000;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('mx-switch motion', () => {
  // The handle's place and its two sizes at rest. An engine may name a logical
  // property by its physical one, so the rows read the durations.
  it('should move and resize the handle on the fast spatial duration when checked changes', async () => {
    const ms = await fastSpatialMs();

    expect(await durationsOnChange(await createRendered())).toStrictEqual(
      Array(3).fill(ms),
    );
  });

  it('should run no transition of the handle when pressed', async () => {
    expect(await durationsOnPress(await createRendered())).toStrictEqual([]);
  });

  describe.skipIf(server.provider !== 'playwright')(
    'under reduced motion',
    () => {
      it('should run no transition of the handle when checked changes', async () => {
        const element = await createRendered();
        await reduceMotion();

        expect(await durationsOnChange(element)).toStrictEqual([]);
      });

      it('should set the press value at once, with no running animation, when pressed', async () => {
        const element = await createRendered();
        await reduceMotion();
        await durationsOnPress(element);

        expect([
          getComputedStyle(element).getPropertyValue('--_press'),
          element
            .getAnimations()
            .filter(({ playState }) => playState === 'running'),
        ]).toStrictEqual(['1', []]);
      });

      // #401's sequence: a switch is drawn without reduced motion and removed,
      // so no switch is connected when the setting changes.
      it('should run no transition of the handle in a switch connected after reduced motion was turned on after a switch was drawn and removed (#401)', async () => {
        (await createRendered()).remove();
        await reduceMotion();

        expect(await durationsOnChange(await createRendered())).toStrictEqual(
          [],
        );
      });
    },
  );
});
