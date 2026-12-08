/**
 * The select's reduced motion, in a file of its own. In WebKit, once a
 * popover's animation has run in a document, an element that the same sheet
 * styles afterwards keeps the animation's duration when `prefers-reduced-motion`
 * starts to match. A fresh document reads the host sheet's multiplier.
 */
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/select/select.ts';
import type Select from '../../src/select/select.ts';
import { nextFrame } from '../browser.ts';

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
  await commands.emulateReducedMotion(true);
  onTestFinished(() => commands.emulateReducedMotion(false));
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
  await commands.emulateReducedMotion(false);
  await nextFrame();
  await nextFrame();
  return await durations();
}

// The menu keeps its fade, `expressive.fast-effects`, and its presence, and
// its growth takes no time (`repo:RD-148` property 7).
describe('mx-select reduced motion', () => {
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

  // #401's sequence: an earlier select is drawn without reduced motion and
  // removed, so no select is connected when the setting changes.
  it('should open with its fade and no growth in a select connected after reduced motion was turned on after a select was drawn and removed (#401)', async () => {
    await commands.emulateReducedMotion(false);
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
});
