import { setAttribute } from '@ydinjs/core/attribute.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import {
  clampDate,
  getColumn,
  isBefore,
  isSameDate,
  isSelectable,
  type CalendarState,
  type DateBounds,
} from '../CalendarState.ts';
import { useItemRipple } from './useItemRipple.ts';

export type MonthGridOptions = Readonly<{
  getState(): CalendarState;
  /** The user pressed `date`, or selected it with a key. */
  select(date: Temporal.PlainDate): void;
  /**
   * The user pressed Enter on the selected day, which can be selected. Without
   * it, Enter selects that day as Space does.
   */
  confirm?(): void;
  /** A key moved the tab stop to `date`, which takes focus. */
  move(date: Temporal.PlainDate): void;
  openYears(): void;
}>;

export type MonthGrid = Readonly<{
  /** Draws the month that starts with `month` in an element of `months`. */
  render(element: HTMLElement, month: Temporal.PlainDate): void;
  /** Focuses the day of `date`, if an element of `months` draws it. */
  focus(date: Temporal.PlainDate): void;
}>;

type MonthParts = Readonly<{
  weekdays: readonly HTMLElement[];
  weeks: readonly HTMLElement[];
  days: readonly HTMLElement[];
}>;

/**
 * Draws months in `months`, elements of `container` with the markup of
 * `month.tpl.html`, whose six weeks hold every month of each calendar, and
 * handles the presses and the keys of their days. `ripple` draws the presses.
 */
export function useMonthGrid(
  host: ControlledElement & DateBounds,
  container: HTMLElement,
  months: readonly HTMLElement[],
  ripple: HTMLElement,
  { getState, select, confirm, move, openYears }: MonthGridOptions,
): MonthGrid {
  /** The date that each day's element shows. A cell beside the month has none. */
  const dates = new Map<EventTarget, Temporal.PlainDate>();
  const partsOf = new Map<HTMLElement, MonthParts>(
    months.map((month) => [
      month,
      {
        weekdays: [...month.querySelectorAll<HTMLElement>('.weekday')],
        weeks: [...month.querySelectorAll<HTMLElement>('.week')],
        days: [...month.querySelectorAll<HTMLElement>('.day')],
      },
    ]),
  );

  useItemRipple(host, container, ripple, (target) => {
    const date = dates.get(target);
    return !!date && isSelectable(host, date);
  });

  container.addEventListener('click', ({ target }) => {
    const date = dates.get(target!);

    if (date && isSelectable(host, date)) {
      select(date);
    }
  });

  container.addEventListener('keydown', (event) => {
    const date = dates.get(event.target!);

    if (!date || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    const state = getState();
    const own = date.withCalendar(state.locale.calendar);
    const column = getColumn(date, state.locale);
    const forward = host.matches(':dir(rtl)') ? -1 : 1;
    let next: Temporal.PlainDate | undefined;

    if (event.key === 'ArrowRight') {
      next = date.add({ days: forward });
    } else if (event.key === 'ArrowLeft') {
      next = date.subtract({ days: forward });
    } else if (event.key === 'ArrowDown') {
      next = date.add({ days: 7 });
    } else if (event.key === 'ArrowUp') {
      next = date.subtract({ days: 7 });
    } else if (event.key === 'Home') {
      next = date.subtract({ days: column });
    } else if (event.key === 'End') {
      next = date.add({ days: 6 - column });
    } else if (event.key === 'PageDown') {
      next = own.add(event.shiftKey ? { years: 1 } : { months: 1 });
    } else if (event.key === 'PageUp') {
      next = own.subtract(event.shiftKey ? { years: 1 } : { months: 1 });
    } else if (event.key === 'Enter' || event.key === ' ') {
      // A held key selects once, and doesn't go on to confirm.
      if (!event.repeat && isSelectable(host, date)) {
        if (confirm && event.key === 'Enter' && isSameDate(state.start, date)) {
          confirm();
        } else {
          select(date);
        }
      }
    } else if (event.shiftKey && event.code === 'KeyY') {
      openYears();
    } else {
      return;
    }

    // The key ends here, also an Enter that closed the dialog: its default
    // would act at the element that got the focus back.
    event.preventDefault();

    if (next) {
      move(clampDate(next.withCalendar('iso8601'), state));
    }
  });

  return {
    render(element, month) {
      const state = getState();
      const { weekdays, weeks, days } = partsOf.get(element)!;
      const { start, end } = state;
      /** The dates of a range of more than one day, or `null`. */
      const range =
        start && end && isBefore(start, end) ? { start, end } : null;
      const offset = getColumn(month, state.locale);
      // oxlint-disable-next-line ydin/no-alias -- a getter of the calendar, taken out of the loop over the days
      const { daysInMonth } = month;
      const firstDate = month
        .withCalendar('iso8601')
        .subtract({ days: offset });

      element.setAttribute('aria-label', state.locale.formatMonthYear(month));
      weekdays.forEach((weekday, index) => {
        const { narrow, long } = state.locale.weekdays[index]!;
        weekday.textContent = narrow;
        weekday.setAttribute('aria-label', long);
      });
      weeks.forEach((week, index) => {
        week.hidden = index * 7 >= offset + daysInMonth;
      });

      days.forEach((day, index) => {
        const number = index - offset + 1;

        if (number < 1 || number > daysInMonth) {
          dates.delete(day);
          day.className = 'day outside';
          day.textContent = '';

          for (const name of [
            'tabindex',
            'aria-label',
            'aria-selected',
            'aria-current',
            'aria-disabled',
          ]) {
            day.removeAttribute(name);
          }

          return;
        }

        const date = firstDate.add({ days: index });

        const isStart = isSameDate(date, start);
        const isEnd = isSameDate(date, end);
        const isBetween =
          !!range && isBefore(range.start, date) && isBefore(date, range.end);

        dates.set(day, date);
        day.className = 'day';
        day.classList.toggle('selected', isStart || isEnd);
        day.classList.toggle('range-start', !!range && isStart);
        day.classList.toggle('range-end', !!range && isEnd);
        day.classList.toggle('between', isBetween);
        day.textContent = state.locale.formatNumber(number);
        day.tabIndex = isSameDate(date, state.cursor) ? 0 : -1;
        day.setAttribute('aria-label', state.locale.formatFullDate(date));
        day.setAttribute(
          'aria-selected',
          String(isStart || isEnd || isBetween),
        );
        setAttribute(
          day,
          'aria-current',
          isSameDate(state.today, date) ? 'date' : null,
        );
        setAttribute(
          day,
          'aria-disabled',
          isSelectable(host, date) ? null : 'true',
        );
      });
    },
    focus(date) {
      for (const [day, shown] of dates) {
        if (isSameDate(shown, date)) {
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          (day as HTMLElement).focus({ preventScroll: true });
          return;
        }
      }
    },
  };
}
