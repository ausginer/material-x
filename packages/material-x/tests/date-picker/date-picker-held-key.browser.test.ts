/**
 * `repo:RD-218` property 21: a held Enter acts once in the date pickers'
 * dialogs, DP-77 (#1382) and DP-92 of
 * `.plan/date-pickers-2/date-pickers-2-plan.md`.
 */
import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import {
  createPicker,
  deepActiveElement,
  finish,
  holdKey,
  monthName,
  nativeButton,
  nativeInput,
  open,
  openPicker,
  part,
  scrolled,
  type Mounted,
  type PickerElement,
} from './modal-date-picker.fixtures.ts';
import {
  createRange,
  RANGE,
  type RangeElement,
} from './modal-date-range-picker.fixtures.ts';

type Opened = Readonly<{
  picker: Mounted<PickerElement | RangeElement>;
  /** The number of times that the page's button opened it. */
  opens: () => number;
}>;

/** Lets the page's button open `picker`. */
function openByButton(picker: Opened['picker']): Opened {
  let count = 0;
  picker.opener.addEventListener('click', () => {
    count += 1;
    picker.host.showModal();
  });

  return { picker, opens: () => count };
}

const PICKERS: ReadonlyArray<
  readonly [string, (mode: string) => Promise<Opened['picker']>]
> = [
  [
    'mx-modal-date-picker',
    async (mode) =>
      await createPicker({ attributes: { value: '2025-08-17', mode } }),
  ],
  [
    'mx-modal-date-range-picker',
    async (mode) => await createRange({ attributes: { ...RANGE, mode } }),
  ],
];

describe.each(PICKERS)('%s held Enter (DP-77)', (_name, create) => {
  it(
    'should close once when Enter is held in its text field, and open again at most once',
    { tags: ['playwright'] },
    async () => {
      const { picker, opens } = openByButton(await create('input'));
      await open(picker);
      await holdKey('Enter', 6);
      await finish(picker);

      expect(picker.events).toEqual(['close']);
      expect(opens()).toBeLessThanOrEqual(1);
    },
  );

  it(
    'should open once and stay open when Enter is held on the page’s button',
    { tags: ['playwright'] },
    async () => {
      const { picker, opens } = openByButton(await create('input'));
      picker.opener.focus();
      await holdKey('Enter', 6);
      await finish(picker);

      expect([
        opens(),
        picker.host.open,
        picker.events,
        deepActiveElement(),
      ]).toEqual([1, true, [], nativeInput(picker)]);
    },
  );
});

/** The view that the dialog draws. */
const viewOf = (picker: Opened['picker']) =>
  ['calendar', 'years', 'input'].find((_view, index) =>
    part(
      picker,
      ['.names, .month:not([inert])', '.years', '.inputs'][index]!,
    ).checkVisibility(),
  );

/** Presses Enter once on `button`. */
async function pressEnterOn(button: HTMLElement): Promise<void> {
  button.focus();
  await userEvent.keyboard('{Enter}');
}

describe.each(PICKERS)(
  '%s held Enter on its switch (DP-92)',
  (_name, create) => {
    it.each([
      ['calendar', 'input'],
      ['input', 'calendar'],
    ])(
      'should go from the view %s to %s once, and back at the next press',
      { tags: ['playwright'] },
      async (mode, other) => {
        const picker = await create(mode);
        await open(picker);
        const button = nativeButton(picker, '.switch');
        button.focus();
        await holdKey('Enter', 6);
        const held = viewOf(picker);
        await pressEnterOn(button);

        expect([held, viewOf(picker), picker.events]).toEqual([
          other,
          mode,
          [],
        ]);
      },
    );
  },
);

describe('mx-modal-date-picker held Enter in its toolbar (DP-92)', () => {
  it(
    'should open the years once, and close them once at the next press',
    { tags: ['playwright'] },
    async () => {
      const picker = await openPicker({ attributes: { value: '2025-08-17' } });
      const button = part(picker, '.year-button');
      button.focus();
      await holdKey('Enter', 6);
      const held = [viewOf(picker), deepActiveElement()?.textContent];
      button.focus();
      await holdKey('Enter', 6);

      expect([held, viewOf(picker)]).toEqual([['years', '2025'], 'calendar']);
    },
  );

  it(
    'should go on by a month at each repeat on the next button',
    { tags: ['playwright'] },
    async () => {
      const picker = await openPicker({ attributes: { value: '2025-08-17' } });
      nativeButton(picker, '.next').focus();
      await holdKey('Enter', 6);
      await scrolled(picker);

      expect(monthName(picker)).toBe('February 2026');
    },
  );
});
