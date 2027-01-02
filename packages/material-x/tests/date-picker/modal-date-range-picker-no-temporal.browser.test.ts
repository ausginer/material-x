/**
 * `repo:RD-217` property 5, DP-4 of `.plan/date-pickers-1/date-pickers-plan.md`
 * for the range, in a file of its own because it removes `Temporal` from its
 * page.
 */
import { expect, it } from 'vitest';

it('should define the element in a browser without Temporal (DP-4)', async () => {
  const isDeleted = Reflect.deleteProperty(globalThis, 'Temporal');
  const { default: ModalDateRangePicker } =
    await import('../../src/date-picker/modal-date-range-picker.ts');
  const picker = document.createElement('mx-modal-date-range-picker');
  document.body.append(picker);

  expect([
    isDeleted,
    'Temporal' in globalThis,
    picker instanceof ModalDateRangePicker,
    picker.open,
    picker.start,
    picker.end,
  ]).toEqual([true, false, true, false, null, null]);
});
