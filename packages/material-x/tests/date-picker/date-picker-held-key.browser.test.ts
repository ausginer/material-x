/**
 * `repo:RD-218` property 21: a held Enter acts once in the date pickers'
 * dialogs, DP-77 of `.plan/date-pickers-2/date-pickers-2-plan.md` (#1382).
 */
import { describe, expect, it } from 'vitest';
import {
  createPicker,
  deepActiveElement,
  finish,
  holdKey,
  nativeInput,
  open,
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
  readonly [string, () => Promise<Opened['picker']>]
> = [
  [
    'mx-modal-date-picker',
    async () =>
      await createPicker({
        attributes: { value: '2025-08-17', mode: 'input' },
      }),
  ],
  [
    'mx-modal-date-range-picker',
    async () => await createRange({ attributes: { ...RANGE, mode: 'input' } }),
  ],
];

describe.each(PICKERS)('%s held Enter (DP-77)', (_name, create) => {
  it(
    'should close once when Enter is held in its text field, and open again at most once',
    { tags: ['playwright'] },
    async () => {
      const { picker, opens } = openByButton(await create());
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
      const { picker, opens } = openByButton(await create());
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
