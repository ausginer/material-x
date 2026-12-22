import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import { ISODate, toISO } from '../ISODate.ts';

/** A date that the user and the page change. */
export type DateCell = Readonly<{
  get(): Temporal.PlainDate | null;
  /** Sets the date, which the attribute then no longer changes. */
  set(date: Temporal.PlainDate | null): void;
  /** Takes the attribute's date again. */
  reset(): void;
}>;

/**
 * Holds a date whose initial value is the attribute `name`. It follows the
 * attribute until the user or a script sets it. `onChange` runs after each
 * change that the attribute makes.
 */
export function useDate(
  host: ControlledElement,
  name: string,
  onChange?: () => void,
): DateCell {
  let date: Temporal.PlainDate | null = null;
  let isDirty = false;

  useAttributes(host, {
    [name]: via(ISODate, (_, value) => {
      if (!isDirty) {
        date = value;
        onChange?.();
      }
    }),
  });

  return {
    get: () => date,
    set(value) {
      date = value && toISO(value);
      isDirty = true;
    },
    reset() {
      date = ISODate.from(host.getAttribute(name));
      isDirty = false;
    },
  };
}
