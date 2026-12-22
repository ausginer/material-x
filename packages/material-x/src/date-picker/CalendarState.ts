import type { DateRule } from './date-picker-like.ts';
import {
  getDateLocale,
  getLanguage,
  type DateLocale,
} from './getDateLocale.ts';

/** What an open calendar draws. Every date has the ISO calendar. */
export type CalendarState = {
  locale: DateLocale;
  today: Temporal.PlainDate;
  /** The first and the last day that the calendar reaches. */
  first: Temporal.PlainDate;
  last: Temporal.PlainDate;
  /** The selection in progress. A picker of one date has no `end`. */
  start: Temporal.PlainDate | null;
  end: Temporal.PlainDate | null;
  /** The day with the tab stop. */
  cursor: Temporal.PlainDate;
};

/** The parts of a picker that bound its dates. */
export type DateBounds = Readonly<{
  min: Temporal.PlainDate | null;
  max: Temporal.PlainDate | null;
  isDateDisabled: DateRule | null;
}>;

export function isSameDate(
  a: Temporal.PlainDate | null,
  b: Temporal.PlainDate | null,
): boolean {
  return a && b ? a.equals(b) : a === b;
}

export function isBefore(
  a: Temporal.PlainDate,
  b: Temporal.PlainDate,
): boolean {
  return Temporal.PlainDate.compare(a, b) < 0;
}

export function clampDate(
  date: Temporal.PlainDate,
  { first, last }: Pick<CalendarState, 'first' | 'last'>,
): Temporal.PlainDate {
  if (isBefore(date, first)) {
    return first;
  }

  return isBefore(last, date) ? last : date;
}

/** Whether the user can select `date`. */
export function isSelectable(
  { min, max, isDateDisabled }: DateBounds,
  date: Temporal.PlainDate,
): boolean {
  const isOutside =
    (min !== null && isBefore(date, min)) ||
    (max !== null && isBefore(max, date));

  return !isOutside && isDateDisabled?.(date) !== true;
}

/** The first day of the month that holds `date`, in the locale's calendar. */
export function getMonth(
  date: Temporal.PlainDate,
  { calendar }: DateLocale,
): Temporal.PlainDate {
  return date.withCalendar(calendar).with({ day: 1 });
}

/** The number of months from the calendar's first one to `date`'s. */
export function getMonthIndex(
  { first, locale }: CalendarState,
  date: Temporal.PlainDate,
): number {
  return getMonth(first, locale).until(getMonth(date, locale), {
    largestUnit: 'months',
  }).months;
}

/** The state of a calendar that opens now, with a selection. */
export function createCalendarState(
  host: DateBounds & Element,
  start: Temporal.PlainDate | null,
  end: Temporal.PlainDate | null,
): CalendarState {
  const today = Temporal.Now.plainDateISO();
  let first = host.min ?? Temporal.PlainDate.from('1900-01-01');
  let last = host.max ?? Temporal.PlainDate.from('2100-12-31');

  for (const date of [start, end]) {
    if (date && isBefore(date, first)) {
      first = date;
    }

    if (date && isBefore(last, date)) {
      last = date;
    }
  }

  return {
    locale: getDateLocale(getLanguage(host)),
    today,
    first,
    last,
    start,
    end,
    cursor: clampDate(start ?? today, { first, last }),
  };
}
