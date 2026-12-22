import { setAttribute } from '@ydinjs/core/attribute.js';
import { definePart, type Part } from '@ydinjs/core/parts.js';
import {
  clampDate,
  isBefore,
  isSameDate,
  type CalendarState,
} from '../CalendarState.ts';
import monthTemplate from '../month.tpl.html' with { type: 'html' };

/**
 * A month: its title, its column headers and six weeks of days, which hold
 * every month of each calendar. A template places it with `<!--#month-->`.
 */
export const $month: Part<'month'> = definePart('month', monthTemplate);

export type MonthGridOptions = Readonly<{
  /** Whether the days of the months beside it are drawn. */
  drawsOutside?: boolean;
  getState(): CalendarState;
  isSelectable(date: Temporal.PlainDate): boolean;
  /** The user pressed `date`, or selected it with a key. */
  select(date: Temporal.PlainDate): void;
  /** The user pressed Enter on the selected day of a picker of one date. */
  confirm?(): void;
  /** A key moved the tab stop to `date`, which takes focus. */
  move(date: Temporal.PlainDate): void;
  openMonths?(): void;
  openYears(): void;
}>;

export type MonthGrid = Readonly<{
  /** Draws the month that starts with `month` in a month's element. */
  render(element: HTMLElement, month: Temporal.PlainDate): void;
  /** Focuses the day of `date`, if a month's element draws it. */
  focus(date: Temporal.PlainDate): void;
}>;

type MonthParts = Readonly<{
  title: HTMLElement;
  weekdays: readonly HTMLElement[];
  weeks: readonly HTMLElement[];
  days: readonly HTMLElement[];
}>;

/** Draws months in `months`, elements of `container`, and handles their keys. */
export function useMonthGrid(
  container: HTMLElement,
  months: readonly HTMLElement[],
  options: MonthGridOptions,
): MonthGrid {
  const { getState } = options;
  /** The date that each day's element shows. A day beside the month has none. */
  const dates = new Map<EventTarget, Temporal.PlainDate>();
  const partsOf = new Map<HTMLElement, MonthParts>(
    months.map((month) => [
      month,
      {
        title: month.querySelector<HTMLElement>('.title')!,
        weekdays: [...month.querySelectorAll<HTMLElement>('.weekday')],
        weeks: [...month.querySelectorAll<HTMLElement>('.week')],
        days: [...month.querySelectorAll<HTMLElement>('.day')],
      },
    ]),
  );

  container.addEventListener('click', (event) => {
    const date = dates.get(event.target!);

    if (date && options.isSelectable(date)) {
      options.select(date);
    }
  });

  container.addEventListener('keydown', (event) => {
    const date = dates.get(event.target!);
    const { key, code, shiftKey } = event;

    if (!date || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    const state = getState();
    const { locale } = state;
    const own = date.withCalendar(locale.calendar);
    const column = (date.dayOfWeek - locale.firstDay + 7) % 7;
    const forward = container.matches(':dir(rtl)') ? -1 : 1;
    let next: Temporal.PlainDate | undefined;

    if (key === 'ArrowRight') {
      next = date.add({ days: forward });
    } else if (key === 'ArrowLeft') {
      next = date.subtract({ days: forward });
    } else if (key === 'ArrowDown') {
      next = date.add({ days: 7 });
    } else if (key === 'ArrowUp') {
      next = date.subtract({ days: 7 });
    } else if (key === 'Home') {
      next = date.subtract({ days: column });
    } else if (key === 'End') {
      next = date.add({ days: 6 - column });
    } else if (key === 'PageDown') {
      next = own.add(shiftKey ? { years: 1 } : { months: 1 });
    } else if (key === 'PageUp') {
      next = own.subtract(shiftKey ? { years: 1 } : { months: 1 });
    } else if (key === 'Enter' || key === ' ') {
      // A held key selects once, and doesn't go on to confirm.
      if (!event.repeat) {
        if (
          key === 'Enter' &&
          options.confirm &&
          isSameDate(state.start, date)
        ) {
          options.confirm();
        } else if (options.isSelectable(date)) {
          options.select(date);
        }
      }
    } else if (shiftKey && code === 'KeyY') {
      options.openYears();
    } else if (shiftKey && code === 'KeyM' && options.openMonths) {
      options.openMonths();
    } else {
      return;
    }

    event.preventDefault();

    if (next) {
      options.move(clampDate(next.withCalendar('iso8601'), state));
    }
  });

  return {
    render(element, month) {
      const { locale, today, start, end, cursor } = getState();
      const { title, weekdays, weeks, days } = partsOf.get(element)!;
      const name = locale.formatMonthYear(month);
      const offset = (month.dayOfWeek - locale.firstDay + 7) % 7;
      const { daysInMonth } = month;
      const firstDate = month
        .withCalendar('iso8601')
        .subtract({ days: offset });

      element.setAttribute('aria-label', name);
      title.textContent = name;
      weekdays.forEach((weekday, index) => {
        const { narrow, long } = locale.weekdays[index]!;
        weekday.textContent = narrow;
        weekday.setAttribute('aria-label', long);
      });
      weeks.forEach((week, index) => {
        week.hidden = index * 7 >= offset + daysInMonth;
      });

      days.forEach((day, index) => {
        const date = firstDate.add({ days: index });
        const number = index - offset + 1;
        const isInside = number > 0 && number <= daysInMonth;
        const isStart = isInside && isSameDate(start, date);
        const isEnd = isInside && isSameDate(end, date);
        const isInRange =
          isInside &&
          !!start &&
          !!end &&
          !isBefore(date, start) &&
          !isBefore(end, date);

        day.classList.toggle('outside', !isInside);
        day.classList.toggle('selected', isStart || isEnd);
        // A range of one day has no indicator.
        day.classList.toggle('in-range', isInRange && !start.equals(end));
        day.classList.toggle('range-start', isStart);
        day.classList.toggle('range-end', isEnd);

        if (isInside) {
          dates.set(day, date);
          day.textContent = locale.formatNumber(number);
          day.tabIndex = isSameDate(date, cursor) ? 0 : -1;
        } else {
          dates.delete(day);
          day.textContent = options.drawsOutside
            ? locale.formatNumber(date.withCalendar(locale.calendar).day)
            : '';
          day.removeAttribute('tabindex');
        }

        setAttribute(
          day,
          'aria-label',
          isInside ? locale.formatFullDate(date) : null,
        );
        setAttribute(
          day,
          'aria-selected',
          isInside ? String(isStart || isInRange) : null,
        );
        setAttribute(
          day,
          'aria-current',
          isInside && date.equals(today) ? 'date' : null,
        );
        setAttribute(
          day,
          'aria-disabled',
          isInside && options.isSelectable(date) ? null : 'true',
        );
        setAttribute(day, 'aria-hidden', isInside ? null : 'true');
      });
    },
    focus(date) {
      for (const [day, shown] of dates) {
        if (shown.equals(date)) {
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          (day as HTMLElement).focus({ preventScroll: true });
          return;
        }
      }
    },
  };
}
