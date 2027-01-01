import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import { isSameDate } from '../CalendarState.ts';
import { ISODate } from '../ISODate.ts';

/** A date that the user and the page change. */
export type DateCell = Readonly<{
  get(): Temporal.PlainDate | null;
  /**
   * Sets the date, which the attribute then no longer changes. Returns whether
   * it is another day.
   */
  set(date: Temporal.PlainDate | null): boolean;
}>;

/**
 * Holds the date whose initial value is the attribute `name`. It follows the
 * attribute until the user or a script sets it. `onChange` runs after the
 * attribute has changed it to another day.
 */
export function useDate(
  host: ControlledElement,
  name: string,
  onChange: () => void,
): DateCell {
  let date: Temporal.PlainDate | null = null;
  let isDirty = false;

  const write = (value: Temporal.PlainDate | null) => {
    if (isSameDate(date, value)) {
      return false;
    }

    date = value;
    return true;
  };

  useAttributes(host, {
    [name]: via(ISODate, (_, value) => {
      if (!isDirty && write(value)) {
        onChange();
      }
    }),
  });

  return {
    get: () => date,
    set(value) {
      isDirty = true;
      return write(value);
    },
  };
}
