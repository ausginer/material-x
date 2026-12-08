/**
 * The select's reduced motion: with `prefers-reduced-motion: reduce`, the menu
 * opens and closes and the arrow turns with no duration, also in a select
 * connected after the setting changed while no select was connected (#401).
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

describe('mx-select reduced motion', () => {
  // #401's sequences: an earlier select is drawn without reduced motion and
  // removed, so no select is connected when the setting changes. They come
  // first: in WebKit without #401's repair, a select drawn with reduced motion
  // earlier in the document keeps them from reading the fault.
  it('should open with no duration in a select connected after reduced motion was turned on after a select was drawn and removed (#401)', async () => {
    await commands.emulateReducedMotion(false);
    createSelect();
    await nextFrame();
    await nextFrame();
    document.body.replaceChildren();
    await reduceMotion();
    const select = createSelect();
    await nextFrame();
    await nextFrame();

    select.focus();
    await userEvent.keyboard('{ArrowDown}');
    const menu = getComputedStyle(menuOf(select));

    expect({
      menuAnimation: menu.animationDuration,
      menuTransition: menu.transitionDuration,
      arrowTransition: getComputedStyle(select, '::after').transitionDuration,
    }).toStrictEqual({
      menuAnimation: '0s',
      menuTransition: '0s',
      arrowTransition: '0s',
    });
  });

  it('should open with no duration in a select connected after reduced motion was turned on after a select had opened and closed its menu and was removed (#401)', async () => {
    await commands.emulateReducedMotion(false);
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
    const select = createSelect();
    await nextFrame();
    await nextFrame();

    select.focus();
    await userEvent.keyboard('{ArrowDown}');
    const menu = getComputedStyle(menuOf(select));

    expect({
      menuAnimation: menu.animationDuration,
      menuTransition: menu.transitionDuration,
      arrowTransition: getComputedStyle(select, '::after').transitionDuration,
    }).toStrictEqual({
      menuAnimation: '0s',
      menuTransition: '0s',
      arrowTransition: '0s',
    });
  });

  it('should open with no duration', async () => {
    await reduceMotion();
    const select = createSelect();

    select.focus();
    await userEvent.keyboard('{ArrowDown}');

    expect(getComputedStyle(menuOf(select)).animationDuration).toBe('0s');
  });

  it('should close with no duration', async () => {
    await reduceMotion();
    const select = createSelect();

    select.focus();
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Escape}');

    expect(getComputedStyle(menuOf(select)).transitionDuration).toBe('0s');
  });
});
