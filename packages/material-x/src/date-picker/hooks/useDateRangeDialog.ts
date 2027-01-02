import type IconButton from '../../button/icon-button.ts';
import type { OpenDialogLayer } from '../../core/utils/useDialogLayer.ts';
import {
  clampDate,
  getColumn,
  getMonth,
  getMonthIndex,
  isBefore,
  type DateSelection,
} from '../CalendarState.ts';
import { useDate } from './useDate.ts';
import {
  useDateRangeInput,
  type DateRangeInputElements,
} from './useDateRangeInput.ts';
import { useMonthGrid } from './useMonthGrid.ts';
import {
  usePickerDialog,
  type PickerDialogElements,
  type PickerDialogHost,
} from './usePickerDialog.ts';
import { useScrollPool } from './useScrollPool.ts';

/** The rows of a month: its title and six weeks. */
const MONTH_ROWS = 7;

/** The height of a month, in pixels. The sheet has it as `--_month-size`. */
const MONTH_SIZE = MONTH_ROWS * 48;

export type DateRangeDialogElements = PickerDialogElements &
  Readonly<{
    /** The row of weekdays over the months, for the eye alone. */
    weekdays: readonly HTMLElement[];
    /** The scroll container of the months, and the elements that it shows. */
    scroller: HTMLElement;
    sections: readonly HTMLElement[];
    dayRipple: HTMLElement;
    fields: DateRangeInputElements;
    closeButton: IconButton;
  }>;

export type DateRangeDialog = Readonly<{
  /** The dates that the user confirmed or the page set. */
  getValue(): DateSelection;
  /** The page's write. In an open dialog, another day is also selected. */
  setStart(value: Temporal.PlainDate | null): void;
  setEnd(value: Temporal.PlainDate | null): void;
  /** Opens the dialog, unless it is open. */
  showModal(): void;
  /** Draws an open dialog again, after what bounds its dates has changed. */
  update(): void;
}>;

/**
 * The dialog for a first and a last date, whose calendar is a list of months
 * that scrolls and stops anywhere.
 */
export function useDateRangeDialog(
  host: PickerDialogHost,
  {
    weekdays,
    scroller,
    sections,
    dayRipple,
    fields,
    closeButton,
    ...elements
  }: DateRangeDialogElements,
  openLayer: OpenDialogLayer,
): DateRangeDialog {
  const titles = new Map<HTMLElement, HTMLElement>();
  const grids = new Map<HTMLElement, HTMLElement>();

  for (const section of sections) {
    titles.set(section, section.querySelector<HTMLElement>('.title')!);
    grids.set(section, section.querySelector<HTMLElement>('.month')!);
  }

  const getState = () => picker.getState();
  const getFirstMonth = () => getMonth(getState().first, getState().locale);

  /** Where the day of `date` starts in the list, in months. */
  const getPlace = (date: Temporal.PlainDate) => {
    const state = getState();
    const offset = getColumn(getMonth(date, state.locale), state.locale);
    const { day } = date.withCalendar(state.locale.calendar);
    const week = Math.floor((offset + day - 1) / 7);

    return getMonthIndex(state, date) + (week + 1) / MONTH_ROWS;
  };

  const grid = useMonthGrid(host, scroller, [...grids.values()], dayRipple, {
    getState,
    select(date) {
      const { start, end } = getState();
      const isLast = start && !end && !isBefore(date, start);

      picker.select(
        isLast ? { start, end: date } : { start: date, end: null },
        date,
      );
    },
    move(date) {
      show(date, 'smooth');
      grid.focus(date);
    },
    openYears: () => picker.openYears(),
  });

  const pool = useScrollPool(host, scroller, sections, {
    rowSize: MONTH_SIZE,
    getCount: () => getMonthIndex(getState(), getState().last) + 1,
    render(section, index) {
      const month = getFirstMonth().add({ months: index });

      titles.get(section)!.textContent =
        getState().locale.formatMonthYear(month);
      grid.render(grids.get(section)!, month);
    },
    onShow(row, hadFocus) {
      const state = getState();

      if (pool.has(getMonthIndex(state, state.cursor))) {
        return;
      }

      // The user scrolled the day with the tab stop so far away that no element
      // draws it. The same day of the month at the top takes its place, or the
      // first day in view, when that one is above the view or below it. A day
      // that the view's upper edge cuts by a pixel counts as in view.
      const position = (scroller.scrollTop - 1) / MONTH_SIZE;
      const end = (scroller.scrollTop + scroller.clientHeight) / MONTH_SIZE;
      const month = getFirstMonth().add({ months: Math.floor(row) });
      let date = month
        .with({ day: state.cursor.withCalendar(state.locale.calendar).day })
        .withCalendar('iso8601');

      if (getPlace(date) + 1 / MONTH_ROWS > end) {
        date = month.withCalendar('iso8601');
      }

      while (getPlace(date) < position) {
        date = date.add({ days: 1 });
      }

      state.cursor = clampDate(date, state);
      pool.update();

      if (hadFocus) {
        grid.focus(state.cursor);
      }
    },
  });

  const show = (date: Temporal.PlainDate, behavior: ScrollBehavior) => {
    const state = getState();
    const row = getMonthIndex(state, date);
    const dayEnd = getPlace(date) + 1 / MONTH_ROWS;
    const height = scroller.clientHeight / MONTH_SIZE;
    const position = scroller.scrollTop / MONTH_SIZE;
    // In a window that is lower than a month, its day counts.
    const [from, to] = height < 1 ? [getPlace(date), dayEnd] : [row, row + 1];
    const isSmooth = behavior === 'smooth' && pool.has(row);

    state.cursor = date;

    // The months stay where they are when a key moves to what is in view.
    if (!isSmooth || from < position || to > position + height) {
      pool.scrollTo(
        Math.max(row, dayEnd - height),
        isSmooth ? 'smooth' : 'instant',
      );
    }

    pool.update();
  };

  const replace = () => picker.replace();
  const start = useDate(host, 'start', replace);
  const end = useDate(host, 'end', replace);
  const getValue = () => ({ start: start.get(), end: end.get() });
  const picker = usePickerDialog(host, elements, openLayer, {
    getValue,
    setValue(value) {
      const isNewStart = start.set(value.start);

      return end.set(value.end) || isNewStart;
    },
    formatHeadline: ({ formatRange }, first, last) =>
      formatRange(first, last ?? first),
    fallback: elements.switcher,
    months: {
      show,
      update: pool.update,
      focus: grid.focus,
      drawSurroundings() {
        weekdays.forEach((weekday, index) => {
          weekday.textContent = getState().locale.weekdays[index]!.narrow;
        });
      },
    },
    input: useDateRangeInput(host, fields, {
      getState,
      select: (selection) => picker.type(selection),
      confirm: () => picker.confirm(),
    }),
  });

  closeButton.addEventListener('click', () => {
    elements.dialog.requestClose();
  });

  return {
    getValue,
    setStart(value) {
      if (start.set(value)) {
        replace();
      }
    },
    setEnd(value) {
      if (end.set(value)) {
        replace();
      }
    },
    showModal: picker.showModal,
    update: picker.update,
  };
}
