/**
 * `mx-text-field` that is higher than it is by itself (#1357): its value stays
 * beside its prefix and its icon, where it is in the same field at its own
 * height.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { server } from 'vitest/browser';
import '../../src/icon/icon.ts';
import '../../src/text-field/text-field.ts';
import { nextPaint, settleAnimations } from '../browser.ts';
import { enlargeText, restoreText } from '../enlarged-text.fixtures.ts';

type Field = HTMLElementTagNameMap['mx-text-field'];

async function renderField(
  outlined: boolean,
  style = '',
  parent: HTMLElement = document.body,
): Promise<Field> {
  const field = document.createElement('mx-text-field');
  field.toggleAttribute('outlined', outlined);
  field.style.cssText = `inline-size: 200px; ${style}`;
  field.innerHTML = `
    <span slot="label">Price</span>
    <mx-icon slot="lead">sell</mx-icon>
    <span slot="prefix">$</span>
    <span slot="support">Support</span>`;
  parent.append(field);
  field.value = '12345';
  await nextPaint();
  await settleAnimations(field);

  return field;
}

/** A field that its row stretches beside one whose supporting text wraps. */
async function renderStretched(outlined: boolean): Promise<Field> {
  const row = document.createElement('div');
  row.style.cssText = 'display: flex; inline-size: 420px;';
  document.body.append(row);
  const field = await renderField(outlined, '', row);
  const higher = await renderField(outlined, '', row);
  higher.querySelector('[slot=support]')!.textContent =
    'A supporting text that wraps to many more lines. '.repeat(4);
  await nextPaint();

  return field;
}

/** The middles of the control, the prefix and the icon, from the field's top. */
function middlesOf(field: Field) {
  const middleOf = (element: Element) => {
    const { top, bottom } = element.getBoundingClientRect();

    return (top + bottom) / 2 - field.getBoundingClientRect().top;
  };

  return {
    control: middleOf(field.shadowRoot!.querySelector('.input')!),
    prefix: middleOf(field.querySelector('[slot=prefix]')!),
    icon: middleOf(field.querySelector('mx-icon')!),
  };
}

function expectInPlace(field: Field, own: Field): void {
  const middles = middlesOf(field);
  const expected = middlesOf(own);

  expect(field.getBoundingClientRect().height).toBeGreaterThan(
    own.getBoundingClientRect().height,
  );
  // The prefix is an inline box, whose middle a browser may round otherwise.
  expect(Math.abs(middles.control - middles.prefix)).toBeLessThanOrEqual(1);

  for (const part of ['control', 'prefix', 'icon'] as const) {
    expect(middles[part], part).toBeCloseTo(expected[part], 1);
  }
}

describe.each([
  ['filled', false],
  ['outlined', true],
])('%s mx-text-field higher than it is by itself (#1357)', (_, outlined) => {
  it('should have its parts in their places at a height of 100px', async () => {
    const own = await renderField(outlined);

    expectInPlace(await renderField(outlined, 'block-size: 100px'), own);
  });

  it('should have its parts in their places where its row stretches it', async () => {
    const own = await renderField(outlined);

    expectInPlace(await renderStretched(outlined), own);
  });

  // Chromium alone enlarges the text here.
  describe.runIf(server.browser === 'chromium')('with enlarged text', () => {
    afterEach(restoreText);

    it('should have its parts in their places at 200% where its row stretches it', async () => {
      const own = await renderField(outlined);
      const field = await renderStretched(outlined);
      await enlargeText(200);

      expectInPlace(field, own);
    });
  });
});
