import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import '../../src/radio/radio.ts';
import {
  nextFrame,
  nextPaint,
  settleAnimations,
  whenFontsReady,
} from '../browser.ts';

function createFixture(name: string): HTMLDivElement {
  const fixture = document.createElement('div');
  fixture.className = 'mx-test-fixture';
  fixture.dataset['testid'] = name;
  document.body.append(fixture);
  return fixture;
}

function appendRadio(
  fixture: HTMLElement,
  attributes: Readonly<Record<string, string>> = {},
): HTMLElement {
  const element = document.createElement('mx-radio');

  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }

  fixture.append(element);
  return element;
}

/**
 * Finishes the animations in each radio's shadow root, which the fixture's
 * rule doesn't reach. A row runs it before its input, and again after the
 * input. Hover on a checked radio starts the hover layer's `background-color`
 * and `opacity` transitions on `.ripple::before`. Tab starts the unchecked
 * icon's `color` transition and the focus layer's `opacity` transition.
 */
async function settleFixture(fixture: HTMLElement): Promise<void> {
  await whenFontsReady();
  await Promise.all(
    [...fixture.children].map((child) =>
      settleAnimations(child as HTMLElement),
    ),
  );
  await nextFrame();
}

describe('radio visual regression', () => {
  it('should match the selection state matrix', async () => {
    const fixture = createFixture('radio-states');
    appendRadio(fixture);
    appendRadio(fixture, { checked: '' });

    await settleFixture(fixture);
    await expect
      .element(page.getByTestId('radio-states'))
      .toMatchScreenshot('radio-states.png');
  });

  it('should match the disabled state matrix', async () => {
    const fixture = createFixture('radio-disabled');
    appendRadio(fixture, { disabled: '' });
    appendRadio(fixture, { checked: '', disabled: '' });

    await settleFixture(fixture);
    await expect
      .element(page.getByTestId('radio-disabled'))
      .toMatchScreenshot('radio-disabled.png');
  });

  it('should match the hovered radio', async () => {
    const fixture = createFixture('radio-hovered');
    const element = appendRadio(fixture, { checked: '' });

    await settleFixture(fixture);
    await nextPaint();
    await userEvent.hover(element);
    await settleFixture(fixture);

    await expect
      .element(page.getByTestId('radio-hovered'))
      .toMatchScreenshot('radio-hovered.png');
  });

  it('should match the keyboard-focused radio', async () => {
    const fixture = createFixture('radio-focused');
    appendRadio(fixture);

    await settleFixture(fixture);
    await nextPaint();
    await userEvent.tab();
    await settleFixture(fixture);

    await expect
      .element(page.getByTestId('radio-focused'))
      .toMatchScreenshot('radio-focused.png');
  });
});
