import { afterEach, describe, expect, it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import type ScrollField from '../../src/scroll-field/scroll-field.ts';
import { nextFrame, settleAnimations, whenFontsReady } from '../browser.ts';
import { createField, type Attributes } from './scroll-field.fixtures.ts';

/** Adds a captured box with a field for each of `cases`. */
async function createFields(
  name: string,
  cases: readonly Attributes[],
): Promise<Readonly<{ box: HTMLElement; fields: readonly ScrollField[] }>> {
  await whenFontsReady();
  const box = document.createElement('div');
  box.className = 'mx-test-fixture';
  box.dataset['testid'] = name;
  // The container is white, and the numbers stand on a page that isn't.
  box.style.background = 'rgb(230 230 230)';
  document.body.append(box);
  const fields: ScrollField[] = [];

  for (const attributes of cases) {
    // oxlint-disable-next-line no-await-in-loop -- in the order of the cases
    fields.push(await createField({ 'aria-label': name, ...attributes }, box));
  }

  return { box, fields };
}

async function capture(box: HTMLElement): Promise<void> {
  for (const field of box.children) {
    // oxlint-disable-next-line no-await-in-loop, typescript/no-unsafe-type-assertion -- one field at a time
    await settleAnimations(field as HTMLElement);
  }

  await nextFrame();
  const name = box.dataset['testid']!;

  await expect.element(page.getByTestId(name)).toMatchScreenshot(`${name}.png`);
}

const TYPED = { mode: 'input', value: '40' };

afterEach(async () => {
  await commands.emulateForcedColors(false);
});

describe('scroll field visual regression', () => {
  it.each<[description: string, name: string, cases: readonly Attributes[]]>([
    [
      'the widths of two, three and four digits',
      'scroll-field-widths',
      [
        { max: '59', value: '7', mindigits: '2' },
        { max: '200', value: '172' },
        { min: '1900', max: '2100', value: '2026' },
      ],
    ],
    [
      'the ends of a list, and one with loop',
      'scroll-field-ends',
      [{ value: '0' }, { value: '100' }, { value: '0', loop: '' }],
    ],
    [
      'the disabled fields',
      'scroll-field-disabled',
      [
        { value: '40', disabled: '' },
        { ...TYPED, disabled: '' },
      ],
    ],
    [
      'the typed fields at rest and with an error',
      'scroll-field-typed',
      [TYPED, { ...TYPED, error: '' }],
    ],
  ])('should match %s', async (_, name, cases) => {
    const { box } = await createFields(name, cases);

    await capture(box);
  });

  it.each(['scroll', 'input'])(
    'should match the keyboard-focused field in %s',
    async (mode) => {
      const { box } = await createFields(`scroll-field-focused-${mode}`, [
        { value: '40', mode },
      ]);
      await userEvent.tab();

      await capture(box);
    },
  );

  it('should match a field with a larger height', async () => {
    const { box, fields } = await createFields('scroll-field-high', [
      { value: '40' },
    ]);
    fields[0]!.style.blockSize = '240px';
    await nextFrame();
    await nextFrame();

    await capture(box);
  });
});

describe('scroll field visual regression in forced colors', () => {
  it('should match a field at rest, disabled, typed and with an error', async () => {
    const { box } = await createFields('scroll-field-forced-colors', [
      { value: '40' },
      { value: '40', disabled: '' },
      TYPED,
      { ...TYPED, disabled: '' },
      { ...TYPED, error: '' },
    ]);
    await commands.emulateForcedColors(true);

    await capture(box);
  });
});
