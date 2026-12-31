import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { server, userEvent } from 'vitest/browser';
import { onTypedComplete } from '../../src/scroll-field/hooks/useTyping.ts';
import type ScrollField from '../../src/scroll-field/scroll-field.ts';
import { nextFrame } from '../browser.ts';
import {
  createField,
  getRange,
  getScroller,
  getText,
  recordEvents,
  type Attributes,
} from './scroll-field.fixtures.ts';

const TAB = server.browser === 'safari' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';

/** What the text field shows, and the value. */
function read(field: ScrollField): readonly [string, number] {
  return [getText(field).value, field.value];
}

function isOpen(field: ScrollField): boolean {
  return !getText(field).hidden;
}

describe('A typed text', () => {
  const TO_12: Attributes = { min: '1', max: '12', value: '5' };
  const TO_250: Attributes = { min: '50', max: '250', value: '72' };
  const TENS: Attributes = { ...TO_250, step: '10', value: '70' };
  const HALVES: Attributes = {
    min: '30',
    max: '200',
    step: '0.5',
    value: '72',
    lang: 'en',
  };
  const NEGATIVE: Attributes = { min: '-30', max: '50', value: '4' };

  it.each<{
    list: string;
    attributes: Attributes;
    keys: string;
    text: string;
    value: number;
  }>([
    { list: '1 to 12', attributes: TO_12, keys: '1', text: '1', value: 1 },
    { list: '1 to 12', attributes: TO_12, keys: '12', text: '12', value: 12 },
    { list: '1 to 12', attributes: TO_12, keys: '19', text: '1', value: 1 },
    { list: '1 to 12', attributes: TO_12, keys: '07', text: '07', value: 7 },
    { list: '1 to 12', attributes: TO_12, keys: '00', text: '0', value: 5 },
    { list: '1 to 12', attributes: TO_12, keys: 'a-', text: '5', value: 5 },
    { list: '50 to 250', attributes: TO_250, keys: '2', text: '2', value: 72 },
    {
      list: '50 to 250',
      attributes: TO_250,
      keys: '251',
      text: '25',
      value: 72,
    },
    { list: '50 to 250', attributes: TO_250, keys: '3', text: '72', value: 72 },
    {
      list: '50 to 250',
      attributes: TO_250,
      keys: '120',
      text: '120',
      value: 120,
    },
    { list: 'tens', attributes: TENS, keys: '55', text: '5', value: 70 },
    { list: 'tens', attributes: TENS, keys: '125', text: '12', value: 70 },
    { list: 'tens', attributes: TENS, keys: '130', text: '130', value: 130 },
    {
      list: 'halves',
      attributes: HALVES,
      keys: '80.5',
      text: '80.5',
      value: 80.5,
    },
    {
      list: 'halves',
      attributes: HALVES,
      keys: '80,5',
      text: '80.5',
      value: 80.5,
    },
    {
      list: 'halves',
      attributes: HALVES,
      keys: '72.3',
      text: '72.',
      value: 72,
    },
    {
      list: 'halves',
      attributes: HALVES,
      keys: '200.5',
      text: '200.',
      value: 200,
    },
    {
      list: 'halves in German',
      attributes: { ...HALVES, lang: 'de' },
      keys: '80.5',
      text: '80,5',
      value: 80.5,
    },
    { list: '-30 to 50', attributes: NEGATIVE, keys: '-', text: '-', value: 4 },
    {
      list: '-30 to 50',
      attributes: NEGATIVE,
      keys: '-31',
      text: '-3',
      value: -3,
    },
    {
      list: '-30 to 50',
      attributes: NEGATIVE,
      keys: '-12',
      text: '-12',
      value: -12,
    },
  ])(
    'should be $text after $keys in a list of $list, with the value $value',
    async ({ attributes, keys, text, value }) => {
      const field = await createField({ ...attributes, mode: 'input' });
      field.focus();

      await userEvent.keyboard(keys);

      expect(read(field)).toStrictEqual([text, value]);
    },
  );

  it.each(['{Backspace}', '9'])(
    'should be the value again when the focus leaves only a start, after %s',
    async (keys) => {
      const field = await createField({ ...TO_250, mode: 'input' });
      field.focus();
      await userEvent.keyboard(keys);
      const typed = read(field);

      await userEvent.keyboard(TAB);

      expect([typed, read(field)]).toStrictEqual([
        [keys === '9' ? '9' : '', 72],
        ['72', 72],
      ]);
    },
  );

  it('should be drawn with all its digits when the focus leaves', async () => {
    const field = await createField({
      max: '59',
      mindigits: '2',
      mode: 'input',
    });
    field.focus();

    await userEvent.keyboard(`7${TAB}`);

    expect(read(field)).toStrictEqual(['07', 7]);
  });

  it('should fire input at each number and change when the focus leaves', async () => {
    const field = await createField({ ...TO_12, mode: 'input' });
    const log = recordEvents(field);
    field.focus();

    await userEvent.keyboard(`12${TAB}`);

    expect(log).toStrictEqual(['input 1', 'input 12', 'change 12']);
  });

  it('should allow a deletion that leaves a start of no number', async () => {
    const field = await createField({
      min: '1',
      max: '100',
      value: '100',
      mode: 'input',
    });
    field.focus();

    await userEvent.keyboard('{Home}{Delete}');

    expect(read(field)).toStrictEqual(['00', 100]);
  });

  it.each<{ kind: string; attributes: Attributes }>([
    { kind: 'numeric', attributes: {} },
    { kind: 'decimal', attributes: { step: '0.5' } },
    { kind: 'text', attributes: { min: '-5' } },
  ])('should have the $kind keyboard with %o', async ({ kind, attributes }) => {
    const field = await createField(attributes);

    expect(getText(field).inputMode).toBe(kind);
  });

  it('should be selected as a whole on focus', async () => {
    const field = await createField({ value: '72', mode: 'input' });

    field.focus();
    await nextFrame();

    const { selectionStart, selectionEnd } = getText(field);
    expect([selectionStart, selectionEnd]).toStrictEqual([0, 2]);
  });
});

describe('A field in a dialog that showModal() opens', () => {
  it('should have its whole number selected, and a digit replaces it', async () => {
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    onTestFinished(() => dialog.remove());
    const field = await createField({ value: '72', mode: 'input' }, dialog);

    dialog.showModal();
    await nextFrame();
    const { selectionStart, selectionEnd } = getText(field);
    await userEvent.keyboard('5');

    expect([selectionStart, selectionEnd]).toStrictEqual([0, 2]);
    expect(read(field)).toStrictEqual(['5', 5]);
  });
});

describe('A typing that a key opens', () => {
  it.each(['{Enter}', ' '])(
    'should open at "%s" and end at Enter, with the focus on the range again',
    async (key) => {
      const field = await createField({ value: '72' });
      const log = recordEvents(field);
      field.focus();
      await userEvent.keyboard(key);
      const opened = [isOpen(field), field.shadowRoot!.activeElement];

      await userEvent.keyboard('45{Enter}');

      expect(opened).toStrictEqual([true, getText(field)]);
      expect([
        isOpen(field),
        field.shadowRoot!.activeElement,
        field.value,
      ]).toStrictEqual([false, getRange(field), 45]);
      expect(log).toStrictEqual(['input 4', 'input 45', 'change 45']);
    },
  );

  it('should end when the focus leaves, and keep the number', async () => {
    const field = await createField({ value: '72' });
    field.focus();

    await userEvent.keyboard(`{Enter}45${TAB}`);

    expect([isOpen(field), field.value]).toStrictEqual([false, 45]);
  });

  it('should end when the field gets disabled', async () => {
    const field = await createField({ value: '72' });
    field.focus();
    await userEvent.keyboard('{Enter}45');

    field.disabled = true;

    expect([isOpen(field), field.value]).toStrictEqual([false, 45]);
  });

  it('should be taken back by Escape, with input and no change', async () => {
    const field = await createField({ value: '72' });
    const log = recordEvents(field);
    field.focus();

    await userEvent.keyboard('{Enter}45{Escape}');

    expect({
      isOpen: isOpen(field),
      active: field.shadowRoot!.activeElement,
      value: field.value,
      log,
    }).toStrictEqual({
      isOpen: false,
      active: getRange(field),
      value: 72,
      log: ['input 4', 'input 45', 'input 72'],
    });
  });

  it('should be taken back to the number that the page wrote since', async () => {
    const field = await createField({ value: '72' });
    field.focus();
    await userEvent.keyboard('{Enter}45');
    field.value = 20;

    await userEvent.keyboard('{Escape}');

    expect(field.value).toBe(20);
  });
});

describe('Escape in an open modal dialog', () => {
  async function createFieldInDialog(
    attributes: Attributes,
  ): Promise<Readonly<{ dialog: HTMLDialogElement; field: ScrollField }>> {
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    onTestFinished(() => dialog.remove());
    dialog.showModal();
    const field = await createField(attributes, dialog);
    field.focus();

    return { dialog, field };
  }

  it('should take back three typings and leave the dialog open, and then close it', async () => {
    const { dialog, field } = await createFieldInDialog({ value: '72' });
    const seen: unknown[] = [];

    for (const keys of ['45', '9', '100']) {
      // oxlint-disable-next-line no-await-in-loop -- each typing follows the last
      await userEvent.keyboard(`{Enter}${keys}{Escape}`);
      seen.push([field.value, dialog.open]);
    }

    await userEvent.keyboard('{Escape}');

    expect(seen).toStrictEqual([
      [72, true],
      [72, true],
      [72, true],
    ]);
    expect(dialog.open).toBe(false);
  });

  it('should close the dialog in input', async () => {
    const { dialog } = await createFieldInDialog({
      value: '72',
      mode: 'input',
    });

    await userEvent.keyboard('{Escape}');

    expect(dialog.open).toBe(false);
  });
});

describe('A component that has scroll fields', () => {
  it('should learn that a typed number is as long as the longest', async () => {
    const field = await createField({ min: '1', max: '12', mode: 'input' });
    const complete = vi.fn(() => field.value);
    onTypedComplete(field, () => {
      complete();
    });
    field.focus();

    await userEvent.keyboard('1');
    const after = complete.mock.calls.length;
    await userEvent.keyboard('2');

    expect(after).toBe(0);
    expect(complete.mock.results.map(({ value }) => value)).toStrictEqual([12]);
  });

  it('should set the distance between two numbers', async () => {
    const box = document.createElement('div');
    document.body.append(box);
    onTestFinished(() => box.remove());
    const root = box.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>mx-scroll-field { --_items-gap: 24px; }</style>';

    const field = await createField({ value: '40' }, root);

    expect(getScroller(field).scrollTop).toBe(40 * 60);
  });
});
