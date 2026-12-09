/**
 * The select's reduced motion (`repo:RD-148` property 7): with
 * `prefers-reduced-motion: reduce`, the menu opens and closes with its fade and
 * no growth, and the arrow turns with no duration, also in a select connected
 * after the setting changed while no select was connected (#401). Each change
 * of the preference waits until the page has delivered it.
 */
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { server, userEvent } from 'vitest/browser';
import '../../src/select/select.ts';
import type Select from '../../src/select/select.ts';
import { nextFrame, setReducedMotion } from '../browser.ts';

function createSelect(): Select {
  const select = document.createElement('mx-select');

  for (const label of ['Apple', 'Banana']) {
    const option = document.createElement('mx-option');
    option.textContent = label;
    select.append(option);
  }

  document.body.append(select);

  return select;
}

function menuOf(select: Select): HTMLElement {
  return select.shadowRoot!.querySelector<HTMLElement>('[part=menu]')!;
}

async function reduceMotion(): Promise<void> {
  await setReducedMotion(true);
  onTestFinished(async () => {
    await setReducedMotion(false);
  });
}

/**
 * Waits until the element and its shadow tree run no animation or transition,
 * including one that starts when another ends.
 */
async function settled(element: Element): Promise<void> {
  for (
    let animations = element.getAnimations({ subtree: true });
    animations.length > 0;
    animations = element.getAnimations({ subtree: true })
  ) {
    // oxlint-disable-next-line no-await-in-loop -- one that ends can start another
    await Promise.all(
      animations.map(
        async (animation) => await animation.finished.catch(() => {}),
      ),
    );
  }
}

afterEach(() => {
  document.body.replaceChildren();
});

/**
 * A fresh select's durations: the open menu's animations, its arrow's
 * transition, and the menu's transition once it has closed.
 */
async function durations(): Promise<
  Readonly<{ open: string[]; arrow: string; close: string[] }>
> {
  const select = createSelect();

  select.focus();
  await userEvent.keyboard('{ArrowDown}');
  const open = getComputedStyle(menuOf(select)).animationDuration.split(', ');
  const arrow = getComputedStyle(select, '::after').transitionDuration;
  await userEvent.keyboard('{Escape}');
  const close = getComputedStyle(menuOf(select)).transitionDuration.split(', ');
  select.remove();

  return { open, arrow, close };
}

/** The durations without reduced motion, read after the rows' own. */
async function withoutPreference(): ReturnType<typeof durations> {
  await setReducedMotion(false);
  return await durations();
}

// The menu keeps its fade, `expressive.fast-effects`, and its presence, and
// its growth takes no time (`repo:RD-148` property 7).
describe.skipIf(server.provider !== 'playwright')(
  'mx-select reduced motion',
  () => {
    // #401's sequences: an earlier select is drawn without reduced motion and
    // removed, so no select is connected when the setting changes. They come
    // first: in WebKit without #401's repair, a select drawn with reduced motion
    // earlier in the document keeps them from reading the fault.
    it('should open with its fade and no growth in a select connected after reduced motion was turned on after a select was drawn and removed (#401)', async () => {
      await setReducedMotion(false);
      createSelect();
      await nextFrame();
      await nextFrame();
      document.body.replaceChildren();
      await reduceMotion();
      const reduced = await durations();
      const without = await withoutPreference();

      expect(without.arrow).not.toBe('0s');
      expect(reduced).toStrictEqual({
        open: [without.open[0], '0s'],
        arrow: '0s',
        close: [without.close[0], '0s', without.close[2], without.close[3]],
      });
    });

    it('should open with its fade and no growth in a select connected after reduced motion was turned on after a select had opened and closed its menu and was removed (#401)', async () => {
      await setReducedMotion(false);
      const earlier = createSelect();
      const earlierMenu = menuOf(earlier);
      await nextFrame();
      earlier.focus();
      await userEvent.keyboard('{ArrowDown}');
      await settled(earlierMenu);
      const closed = new Promise((resolve) => {
        earlierMenu.addEventListener('toggle', resolve, { once: true });
      });
      await userEvent.keyboard('{Escape}');
      await closed;
      await settled(earlierMenu);
      earlier.remove();
      await reduceMotion();
      const reduced = await durations();
      const without = await withoutPreference();

      expect(without.arrow).not.toBe('0s');
      expect(reduced).toStrictEqual({
        open: [without.open[0], '0s'],
        arrow: '0s',
        close: [without.close[0], '0s', without.close[2], without.close[3]],
      });
    });

    it('should open with its fade and no growth', async () => {
      await reduceMotion();
      const reduced = await durations();
      const { open } = await withoutPreference();
      const [fade, grow] = open;

      expect(grow).not.toBe('0s');
      expect(reduced.open).toEqual([fade, '0s']);
    });

    it('should close with its fade and its presence, and no growth', async () => {
      await reduceMotion();
      const reduced = await durations();
      const { close } = await withoutPreference();
      const [fade, scale, display, overlay] = close;

      expect(scale).not.toBe('0s');
      expect(reduced.close).toEqual([fade, '0s', display, overlay]);
    });
  },
);
