import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import '../../src/icon/icon.ts';
import '../../src/switch/switch.ts';
import type Switch from '../../src/switch/switch.ts';
import {
  nextFrame,
  nextPaint,
  settleAnimations,
  whenFontsReady,
} from '../browser.ts';
import switchIconsFontUrl from '../support/fonts/switch-icons.ttf?url';

/** The family of `switch-icons.ttf`, which holds `check` and `close`. */
const ICON_FAMILY = 'Switch Icons';

const ICONS =
  '<mx-icon slot="selected-icon">check</mx-icon><mx-icon slot="unselected-icon">close</mx-icon>';

/**
 * A row of switches with room around each for its state layer and its focus
 * ring, which reach past its box.
 */
function createFixture(name: string, dir = 'ltr'): HTMLDivElement {
  const fixture = document.createElement('div');
  fixture.className = 'mx-test-fixture';
  fixture.dataset['testid'] = name;
  fixture.dir = dir;
  fixture.style.cssText = `display: flex; gap: 16px; padding: 12px; --md-icon-font: ${ICON_FAMILY};`;
  document.body.append(fixture);
  return fixture;
}

function appendSwitch(
  fixture: HTMLElement,
  attributes: Readonly<Record<string, string>> = {},
  withIcons = false,
): Switch {
  const element = document.createElement('mx-switch');
  element.setAttribute('aria-label', 'Wi-Fi');

  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }

  if (withIcons) {
    element.innerHTML = ICONS;
  }

  fixture.append(element);
  return element;
}

/** Unselected and selected, without icons and with them. */
function appendMatrix(
  fixture: HTMLElement,
  attributes: Readonly<Record<string, string>> = {},
): void {
  for (const withIcons of [false, true]) {
    appendSwitch(fixture, attributes, withIcons);
    appendSwitch(fixture, { ...attributes, checked: '' }, withIcons);
  }
}

async function settleFixture(fixture: HTMLElement): Promise<void> {
  await whenFontsReady();
  await Promise.all(
    [...fixture.children].map((child) =>
      settleAnimations(child as HTMLElement),
    ),
  );
  await nextFrame();
}

async function capture(fixture: HTMLElement): Promise<void> {
  await settleFixture(fixture);

  const name = fixture.dataset['testid']!;

  await expect.element(page.getByTestId(name)).toMatchScreenshot(`${name}.png`);
}

beforeAll(async () => {
  const icons = new FontFace(ICON_FAMILY, `url(${switchIconsFontUrl})`);
  document.fonts.add(await icons.load());
});

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  await commands.emulateForcedColors(false);
});

describe('switch visual regression', () => {
  it.each(['ltr', 'rtl'])(
    'should match the selection matrix, %s',
    async (dir) => {
      const fixture = createFixture(`switch-states-${dir}`, dir);
      appendMatrix(fixture);

      await capture(fixture);
    },
  );

  it('should match the disabled selection matrix', async () => {
    const fixture = createFixture('switch-disabled');
    appendMatrix(fixture, { disabled: '' });

    await capture(fixture);
  });

  it.each(['unselected', 'selected'])(
    'should match the hovered %s switch',
    async (selection) => {
      const fixture = createFixture(`switch-hovered-${selection}`);
      const element = appendSwitch(
        fixture,
        selection === 'selected' ? { checked: '' } : {},
        true,
      );

      await settleFixture(fixture);
      await nextPaint();
      await userEvent.hover(element);

      await capture(fixture);
    },
  );

  it.each(['unselected', 'selected'])(
    'should match the keyboard-focused %s switch',
    async (selection) => {
      const fixture = createFixture(`switch-focused-${selection}`);
      appendSwitch(
        fixture,
        selection === 'selected' ? { checked: '' } : {},
        true,
      );

      await settleFixture(fixture);
      await nextPaint();
      await userEvent.tab();

      await capture(fixture);
    },
  );

  it.each(['unselected', 'selected'])(
    'should match the pressed %s switch',
    async (selection) => {
      const fixture = createFixture(`switch-pressed-${selection}`);
      const element = appendSwitch(
        fixture,
        selection === 'selected' ? { checked: '' } : {},
        true,
      );

      await settleFixture(fixture);
      await nextPaint();
      const { left, top, width, height } = element.getBoundingClientRect();
      await commands.pointerPress(left + width / 2, top + height / 2);

      await capture(fixture);
    },
  );

  it('should match the switches in forced colors', async () => {
    await commands.emulateForcedColors(true);
    const fixture = createFixture('switch-forced-colors');
    appendMatrix(fixture);
    appendMatrix(fixture, { disabled: '' });

    await capture(fixture);
  });
});
