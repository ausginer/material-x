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
  type Picker,
} from './modal-date-picker.fixtures.ts';

const INPUT = { value: '2025-08-17', mode: 'input' };

/** A picker whose button opens it, and the number of times that it did. */
async function createOpenedByButton(): Promise<
  Readonly<{ picker: Picker; opens: () => number }>
> {
  const picker = await createPicker({ attributes: INPUT });
  let count = 0;
  picker.opener.addEventListener('click', () => {
    count += 1;
    picker.host.showModal();
  });

  return { picker, opens: () => count };
}

describe('mx-modal-date-picker held Enter (DP-77)', () => {
  it(
    'should close once when Enter is held in its text field, and open again at most once',
    { tags: ['playwright'] },
    async () => {
      const { picker, opens } = await createOpenedByButton();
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
      const { picker, opens } = await createOpenedByButton();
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
