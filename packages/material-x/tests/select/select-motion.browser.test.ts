/**
 * The select's reduced motion, in a file of its own. In WebKit, once a
 * popover's animation has run in a document, an element that the same sheet
 * styles afterwards keeps the animation's duration when `prefers-reduced-motion`
 * starts to match. A fresh document reads the select's own rule.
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

describe('mx-select reduced motion', () => {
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

  // #401's sequence: an earlier select is drawn without reduced motion and
  // removed, so no select is connected when the setting changes.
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
});
