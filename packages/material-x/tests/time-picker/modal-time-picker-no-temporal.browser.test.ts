/**
 * `repo:RD-217` property 5, T17 of `.plan/time-pickers-1/time-pickers-plan.md`,
 * in a file of its own because it removes `Temporal` from its page.
 */
import { expect, it } from 'vitest';

it('should define the element in a browser without Temporal (T17)', async () => {
  const isDeleted = Reflect.deleteProperty(globalThis, 'Temporal');
  const { default: ModalTimePicker } =
    await import('../../src/time-picker/modal-time-picker.ts');
  const picker = document.createElement('mx-modal-time-picker');
  document.body.append(picker);

  expect([
    isDeleted,
    'Temporal' in globalThis,
    picker instanceof ModalTimePicker,
    picker.isConnected,
  ]).toEqual([true, false, true, true]);
});
