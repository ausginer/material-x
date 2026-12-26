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

/** What an open calendar draws. Every date has the ISO calendar. */
export type CalendarState = {
  readonly locale: DateLocale;
  readonly today: Temporal.PlainDate;
  /** The first and the last day that the calendar reaches. */
  readonly first: Temporal.PlainDate;
  readonly last: Temporal.PlainDate;
  /** The selection in progress. */
  selected: Temporal.PlainDate | null;
  /** The day with the tab stop. */
  cursor: Temporal.PlainDate;
};

export function isSameDate(
  a: Temporal.PlainDate | null,
  b: Temporal.PlainDate | null,
): boolean {
  return a && b ? a.equals(b) : a === b;
}

function isBefore(a: Temporal.PlainDate, b: Temporal.PlainDate): boolean {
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

/**
 * The state of a calendar as of now. `cursor` is the day that takes the tab
 * stop, or the nearest one that the calendar reaches.
 */
export function createCalendarState(
  host: DateBounds & Element,
  selected: Temporal.PlainDate | null,
  cursor?: Temporal.PlainDate,
): CalendarState {
  const today = Temporal.Now.plainDateISO();
  let first = host.min ?? Temporal.PlainDate.from('1900-01-01');
  let last = host.max ?? Temporal.PlainDate.from('2100-12-31');

  if (selected && isBefore(selected, first)) {
    first = selected;
  }

  if (selected && isBefore(last, selected)) {
    last = selected;
  }

  return {
    locale: getDateLocale(getLanguage(host)),
    today,
    first,
    last,
    selected,
    cursor: clampDate(cursor ?? selected ?? today, { first, last }),
  };
}
