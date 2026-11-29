import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import '../../src/select/select.ts';
import type Select from '../../src/select/select.ts';
import { nextFrame, settleAnimations, whenFontsReady } from '../browser.ts';

function createFixture(name: string, blockSize?: string): HTMLDivElement {
  const fixture = document.createElement('div');
  fixture.className = 'mx-test-fixture';
  fixture.dataset['testid'] = name;
  fixture.style.cssText =
    'display: flex; gap: 16px; align-items: start; padding: 8px;';

  if (blockSize) {
    // The open menu is in the top layer, and the capture is the fixture's box.
    fixture.style.blockSize = blockSize;
  }

  document.body.append(fixture);
  return fixture;
}

type SelectInit = Readonly<{
  outlined?: boolean;
  value?: string;
  error?: boolean;
}>;

function appendSelect(
  fixture: HTMLElement,
  { outlined = false, value, error = false }: SelectInit = {},
): Select {
  const select = document.createElement('mx-select');
  select.innerHTML = `
    <span slot="label">Fruit</span>
    <span slot="support">${error ? 'Pick another fruit' : 'Supporting text'}</span>
    <mx-option>Apple</mx-option>
    <mx-option>Banana</mx-option>
    <mx-option disabled>Cherry</mx-option>
    <mx-option>Date</mx-option>`;
  select.style.inlineSize = '200px';
  select.toggleAttribute('outlined', outlined);
  select.toggleAttribute('error', error);

  if (value) {
    select.value = value;
  }

  fixture.append(select);
  return select;
}

async function capture(fixture: HTMLElement): Promise<void> {
  await whenFontsReady();
  await Promise.all(
    [...fixture.children].map((child) =>
      settleAnimations(child as HTMLElement),
    ),
  );
  await nextFrame();

  const name = fixture.dataset['testid']!;

  await expect.element(page.getByTestId(name)).toMatchScreenshot(`${name}.png`);
}

describe('select visual regression', () => {
  it.each([
    ['filled', false],
    ['outlined', true],
  ])(
    'should match the %s select empty, populated and with an error',
    async (name, outlined) => {
      const fixture = createFixture(`select-${name}`);
      appendSelect(fixture, { outlined });
      appendSelect(fixture, { outlined, value: 'Banana' });
      appendSelect(fixture, { outlined, value: 'Banana', error: true });

      await capture(fixture);
    },
  );

  it.each([
    ['filled', false],
    ['outlined', true],
  ])(
    'should match the open %s menu with a selected, an active and a disabled option',
    async (name, outlined) => {
      const fixture = createFixture(`select-${name}-open`, '320px');
      const select = appendSelect(fixture, { outlined, value: 'Banana' });

      select.focus();
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');

      await capture(fixture);
    },
  );
});
