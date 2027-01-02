import { setAttribute } from '@ydinjs/core/attribute.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import type { CalendarState } from '../CalendarState.ts';
import { useItemRipple } from './useItemRipple.ts';
import { useScrollPool } from './useScrollPool.ts';

export type YearList = Readonly<{
  /** Draws the years with the marked one in view, and gives it the tab stop. */
  show(): void;
  /** Focuses the year with the tab stop. */
  focus(): void;
}>;

const COLUMNS = 3;

/**
 * The rows: pills of 36px, 16px apart (`components/date-pickers`, specs-15).
 * The sheet has it as `--_row-size`.
 */
const ROW_SIZE = 52;

/**
 * A listbox of the calendar's years, whose few elements, `options`, show the
 * years around its scroll position. `list` is its scroll container. The year of
 * the day with the tab stop is marked, and `choose` gets the chosen year.
 * `ripple` draws the presses on the years.
 */
export function useYearList(
  host: ControlledElement,
  list: HTMLElement,
  options: readonly HTMLElement[],
  ripple: HTMLElement,
  getState: () => CalendarState,
  choose: (year: number) => void,
): YearList {
  /** The index of the year that each element shows. */
  const indexes = new Map<EventTarget, number>();
  /** The index of the year with the tab stop. */
  let active = 0;

  const getYear = (date: Temporal.PlainDate) =>
    date.withCalendar(getState().locale.calendar).year;
  const getFirst = () => getYear(getState().first);
  const getCount = () => getYear(getState().last) - getFirst() + 1;
  const getMarked = () => getYear(getState().cursor) - getFirst();
  const getVisibleRows = () => Math.floor(list.clientHeight / ROW_SIZE);

  const activate = (index: number) => {
    active = index;

    for (const option of options) {
      option.tabIndex = indexes.get(option) === index ? 0 : -1;
    }
  };

  const focus = () => {
    options
      .find((option) => !option.hidden && indexes.get(option) === active)
      ?.focus({ preventScroll: true });
  };

  const pool = useScrollPool(host, list, options, {
    columns: COLUMNS,
    rowSize: ROW_SIZE,
    getCount,
    render(option, index) {
      indexes.set(option, index);
      option.textContent = getState().locale.formatNumber(getFirst() + index);
      option.tabIndex = index === active ? 0 : -1;
      option.setAttribute('aria-selected', String(index === getMarked()));
      setAttribute(option, 'aria-posinset', String(index + 1));
      setAttribute(option, 'aria-setsize', String(getCount()));
    },
    onShow(row, hadFocus) {
      // The active year scrolled away with its element, so the first year in
      // view takes its place, and its focus.
      if (!pool.has(active)) {
        activate(Math.min(row * COLUMNS, getCount() - 1));

        if (hadFocus) {
          focus();
        }
      }
    },
  });

  /** Scrolls by the least that brings the active year in view. */
  const reveal = () => {
    const row = Math.floor(active / COLUMNS);
    const visibleRows = getVisibleRows();
    const position = list.scrollTop / ROW_SIZE;

    if (row < position) {
      pool.scrollTo(row, 'instant');
    } else if (row > position + visibleRows - 1) {
      pool.scrollTo(row - visibleRows + 1, 'instant');
    }
  };

  useItemRipple(host, list, ripple, (target) => indexes.has(target));

  list.addEventListener('click', ({ target }) => {
    const index = indexes.get(target!);

    if (index != null) {
      choose(getFirst() + index);
    }
  });

  list.addEventListener('keydown', (event) => {
    const index = indexes.get(event.target!);

    if (index == null || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    const last = getCount() - 1;
    const forward = host.matches(':dir(rtl)') ? -1 : 1;
    const page = getVisibleRows() * COLUMNS;
    let next = index;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();

      // A held key can arrive from the button that opened the years.
      if (!event.repeat) {
        choose(getFirst() + index);
      }

      return;
    }

    if (event.key === 'ArrowDown') {
      next += COLUMNS;
    } else if (event.key === 'ArrowUp') {
      next -= COLUMNS;
    } else if (event.key === 'ArrowRight') {
      next += forward;
    } else if (event.key === 'ArrowLeft') {
      next -= forward;
    } else if (event.key === 'PageDown') {
      next = Math.min(index + page, last);
    } else if (event.key === 'PageUp') {
      next = Math.max(index - page, 0);
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = last;
    } else {
      return;
    }

    event.preventDefault();

    if (next >= 0 && next <= last) {
      activate(next);
      reveal();
      focus();
    }
  });

  return {
    show() {
      const visibleRows = getVisibleRows();

      list.setAttribute('aria-label', getState().locale.yearField);
      active = getMarked();
      pool.scrollTo(
        Math.max(
          0,
          Math.min(
            Math.floor(active / COLUMNS) - Math.floor(visibleRows / 2),
            Math.ceil(getCount() / COLUMNS) - visibleRows,
          ),
        ),
        'instant',
      );
      pool.update();
    },
    focus,
  };
}
