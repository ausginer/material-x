import { getDateLocale, type DateLocale } from './getDateLocale.ts';
import { getLanguage } from './getLanguage.ts';

/** Whether a page's rule disables a date. */
export type DateRule = (date: Temporal.PlainDate) => boolean;

/** The parts of a picker that bound its dates. */
export type DateBounds = Readonly<{
  min: Temporal.PlainDate | null;
  max: Temporal.PlainDate | null;
  isDateDisabled: DateRule | null;
}>;

/**
 * The first and the last date of a selection or of a value. A picker of one date
 * has the same date as both.
 */
export type DateSelection = Readonly<{
  start: Temporal.PlainDate | null;
  end: Temporal.PlainDate | null;
}>;

/** What an open calendar draws. Every date has the ISO calendar. */
export type CalendarState = {
  readonly locale: DateLocale;
  readonly today: Temporal.PlainDate;
  /** The first and the last day that the calendar reaches. */
  first: Temporal.PlainDate;
  last: Temporal.PlainDate;
  /** The selection in progress. */
  start: Temporal.PlainDate | null;
  end: Temporal.PlainDate | null;
  /** The day with the tab stop. */
  cursor: Temporal.PlainDate;
};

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

/** The column of `date` in its week, from 0. */
export function getColumn(
  { dayOfWeek }: Temporal.PlainDate,
  { firstDay }: DateLocale,
): number {
  return (dayOfWeek - firstDay + 7) % 7;
}

/**
 * The first and the last day that a calendar reaches: those of the page, or of
 * the years 1900 to 2100, and further where a selected date is outside them.
 */
export function getReach(
  { min, max }: DateBounds,
  { start, end }: DateSelection,
): Pick<CalendarState, 'first' | 'last'> {
  let first = min ?? Temporal.PlainDate.from('1900-01-01');
  let last = max ?? Temporal.PlainDate.from('2100-12-31');

  for (const date of [start, end]) {
    if (date) {
      first = isBefore(date, first) ? date : first;
      last = isBefore(last, date) ? date : last;
    }
  }

  return { first, last };
}

/**
 * The state of a calendar as of now. `cursor` is the day that takes the tab
 * stop, or the nearest one that the calendar reaches.
 */
export function createCalendarState(
  host: DateBounds & Element,
  { start, end }: DateSelection,
  cursor?: Temporal.PlainDate,
): CalendarState {
  const today = Temporal.Now.plainDateISO();
  const reach = getReach(host, { start, end });

  return {
    locale: getDateLocale(getLanguage(host)),
    today,
    ...reach,
    start,
    end,
    cursor: clampDate(cursor ?? start ?? end ?? today, reach),
  };
}
