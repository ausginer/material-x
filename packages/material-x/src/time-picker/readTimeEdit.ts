import type ScrollField from '../scroll-field/scroll-field.ts';
import { NOON, type Minutes } from './utils.ts';

/**
 * The time that the user entered in the page's picker before the picker
 * upgraded, from the declarative root, or `undefined` without an edit. The two
 * fields upgrade first and keep the user's number, and the serialized attributes
 * have the picker's initial time and its clock. Call it before the host attaches
 * its own root, which discards these elements.
 */
export function readTimeEdit(
  root: ShadowRoot | null,
): Readonly<{ time: Minutes }> | undefined {
  const hour = root?.querySelector<ScrollField>('.hour');
  const minute = root?.querySelector<ScrollField>('.minute');

  if (!hour || !minute) {
    return undefined;
  }

  const radios = [...root!.querySelectorAll<HTMLInputElement>('.radio')];

  if (
    [hour, minute].every(
      (field) => field.value === Number(field.getAttribute('value')),
    ) &&
    radios.every(({ checked, defaultChecked }) => checked === defaultChecked)
  ) {
    return undefined;
  }

  return {
    time:
      (hour.max === 12
        ? (hour.value % 12) * 60 + (radios[1]!.checked ? NOON : 0)
        : hour.value * 60) + minute.value,
  };
}
