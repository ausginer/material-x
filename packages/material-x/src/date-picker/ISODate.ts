import type { ConverterOf } from '@ydinjs/core/attribute.js';

/** The same day in the ISO calendar, which every date that a picker gives has. */
export function toISO(date: Temporal.PlainDate): Temporal.PlainDate {
  return date.withCalendar('iso8601');
}

/**
 * Converter of an attribute that holds an ISO 8601 date, such as
 * `2025-08-17`. A text that isn't a date reads as `null`.
 */
export const ISODate: ConverterOf<Temporal.PlainDate> = {
  from(value) {
    if (!value) {
      return null;
    }

    try {
      return toISO(Temporal.PlainDate.from(value));
    } catch {
      return null;
    }
  },
  to: (value) => (value ? toISO(value).toString() : null),
};
