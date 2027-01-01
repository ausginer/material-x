import { setAttribute } from '@ydinjs/core/attribute.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import type Button from '../../button/button.ts';
import type IconButton from '../../button/icon-button.ts';
import { useRipple } from '../../core/animations/ripple/ripple.ts';
import type { OpenDialogLayer } from '../../core/utils/useDialogLayer.ts';
import {
  clampDate,
  createCalendarState,
  getMonth,
  getMonthIndex,
  getReach,
  isSameDate,
  isSelectable,
  type CalendarState,
  type DateBounds,
} from '../CalendarState.ts';
import type { DatePickerMode } from '../date-picker-like.ts';
import { useDate } from './useDate.ts';
import { useDateInput, type DateInputElements } from './useDateInput.ts';
import { useLowLayout } from './useLowLayout.ts';
import { useMonthGrid } from './useMonthGrid.ts';
import { useScrollPool } from './useScrollPool.ts';
import { useYearList } from './useYearList.ts';

/**
 * The distance between the starts of two months, in pixels, which is the
 * calendar's widest size. The sheet has it as `--_month-distance`.
 */
const MONTH_DISTANCE = 360;

export type DateDialogElements = DateInputElements &
  Readonly<{
    dialog: HTMLDialogElement;
    /** The headline's two texts, of which one is drawn. */
    empty: HTMLElement;
    headline: HTMLElement;
    /** The button that changes between the calendar and the text field. */
    switcher: IconButton;
    toolbar: HTMLElement;
    yearButton: HTMLButtonElement;
    yearButtonRipple: HTMLElement;
    monthLabel: HTMLElement;
    previous: IconButton;
    next: IconButton;
    /** The scroll container of the months, and the elements that it shows. */
    scroller: HTMLElement;
    months: readonly HTMLElement[];
    dayRipple: HTMLElement;
    /** The scroll container of the years, and the elements that it shows. */
    years: HTMLElement;
    yearOptions: readonly HTMLElement[];
    yearRipple: HTMLElement;
    /** The view with the text field. */
    inputs: HTMLElement;
    cancelButton: Button;
    confirmButton: Button;
  }>;

export type DateDialog = Readonly<{
  /** The date that the user confirmed or the page set. */
  getValue(): Temporal.PlainDate | null;
  /** The page's write. In an open dialog, another day is also selected. */
  setValue(value: Temporal.PlainDate | null): void;
  /** Opens the dialog, unless it is open. */
  showModal(): void;
  /** Draws an open dialog again, after what bounds its dates has changed. */
  update(): void;
}>;

type View = 'calendar' | 'years' | 'input';

/**
 * The dialog for one date: its value, the selection in progress of an open
 * dialog, and its three views.
 */
export function useDateDialog(
  host: ControlledElement &
    DateBounds &
    Readonly<{
      mode: DatePickerMode | null;
      pickerlabel: string | null;
      inputlabel: string | null;
    }>,
  {
    dialog,
    empty,
    headline,
    switcher,
    toolbar,
    yearButton,
    yearButtonRipple,
    monthLabel,
    previous,
    next,
    scroller,
    months,
    dayRipple,
    years,
    yearOptions,
    yearRipple,
    inputs,
    cancelButton,
    confirmButton,
    ...inputElements
  }: DateDialogElements,
  openLayer: OpenDialogLayer,
): DateDialog {
  /** An opening makes it, and nothing reads it before the first. */
  let state: CalendarState;
  let view: View = 'calendar';

  const readWindow = useLowLayout(host, dialog);
  const getState = () => state;
  const getFirstMonth = () => getMonth(state.first, state.locale);
  const getLastRow = () => getMonthIndex(state, state.last);

  const drawHeader = () => {
    empty.hidden = !!state.selected;
    headline.hidden = !state.selected;
    headline.textContent =
      state.selected && state.locale.formatHeadline(state.selected);

    const isRefused =
      view !== 'input' &&
      !(state.selected && isSelectable(host, state.selected));

    // A disabled button loses the focus, and the page would have it.
    if (isRefused && confirmButton.matches(':focus-within')) {
      yearButton.focus();
    }

    confirmButton.disabled = isRefused;
  };

  const drawSwitcher = () => {
    setAttribute(
      switcher,
      'aria-label',
      view === 'input' ? host.pickerlabel : host.inputlabel,
    );
  };

  const drawToolbar = () => {
    const isYears = view === 'years';
    const month = getFirstMonth().add({ months: pool.shown });

    monthLabel.textContent = state.locale.formatMonthYear(month);
    yearButton.setAttribute('aria-expanded', String(isYears));

    for (const [button, step] of [
      [previous, -1],
      [next, 1],
    ] as const) {
      const row = pool.shown + step;
      const isEnd = row < 0 || row > getLastRow();

      // A disabled button loses the focus, and the page would have it.
      if (isEnd && button.matches(':focus-within')) {
        yearButton.focus();
      }

      button.hidden = isYears;
      button.disabled = isEnd;
      button.setAttribute(
        'aria-label',
        state.locale.formatMonthYear(
          isEnd ? month : month.add({ months: step }),
        ),
      );
    }
  };

  const grid = useMonthGrid(host, scroller, months, dayRipple, {
    getState,
    select(date) {
      state.selected = date;
      state.cursor = date;
      pool.update();
      grid.focus(date);
      drawHeader();
    },
    confirm: () => commit(),
    move(date) {
      showDate(date, 'smooth');
      grid.focus(date);
    },
    openYears() {
      showView('years');
      yearList.focus();
    },
  });

  const pool = useScrollPool(host, scroller, months, {
    horizontal: true,
    rowSize: MONTH_DISTANCE,
    getCount: () => getLastRow() + 1,
    render(month, index) {
      grid.render(month, getFirstMonth().add({ months: index }));
      month.inert = index !== pool.shown;
    },
    onShow(row, hadFocus) {
      // The user scrolled to another month: its same day takes the tab stop.
      if (getMonthIndex(state, state.cursor) !== row) {
        state.cursor = clampDate(
          getFirstMonth()
            .add({ months: row })
            .with({ day: state.cursor.withCalendar(state.locale.calendar).day })
            .withCalendar('iso8601'),
          state,
        );
      }

      pool.update();

      if (hadFocus) {
        grid.focus(state.cursor);
      }

      drawToolbar();
    },
  });

  /** Scrolls to the month of `date`, which takes the tab stop. */
  const showDate = (date: Temporal.PlainDate, behavior: ScrollBehavior) => {
    const row = getMonthIndex(state, date);

    state.cursor = date;
    // The focus may go to the day next, and a smooth scroll draws no month before
    // it returns. So the scroll is smooth only to a month that has an element.
    pool.scrollTo(
      row,
      behavior === 'smooth' && pool.has(row) ? 'smooth' : 'instant',
    );
    pool.update();
  };

  const yearList = useYearList(
    host,
    years,
    yearOptions,
    yearRipple,
    getState,
    (year) => {
      state.cursor = clampDate(
        state.cursor
          .withCalendar(state.locale.calendar)
          .with({ year })
          .withCalendar('iso8601'),
        state,
      );
      showView('calendar');
      grid.focus(state.cursor);
    },
  );

  const input = useDateInput(host, inputElements, {
    getState,
    select(date) {
      state.selected = date;
      drawHeader();
    },
    confirm: () => commit(),
  });

  const showView = (value: View) => {
    view = value;
    scroller.hidden = value !== 'calendar';
    years.hidden = value !== 'years';
    inputs.hidden = value !== 'input';
    toolbar.hidden = value === 'input';
    dialog.classList.toggle('input', value === 'input');

    if (value === 'calendar') {
      showDate(state.cursor, 'instant');
    } else if (value === 'years') {
      yearList.show();
    } else {
      input.show();
    }

    drawHeader();
    drawSwitcher();
    drawToolbar();
  };

  const commit = () => {
    if (view === 'input') {
      state.selected = input.read();

      if (!state.selected) {
        drawHeader();
        input.fail();
        return;
      }
    }

    if (date.set(state.selected)) {
      host.dispatchEvent(new Event('change', { bubbles: true }));
    }

    dialog.close();
  };

  /**
   * Makes the state of an open dialog again, with this selection and this day
   * with the tab stop. A view that shows the same days as before stays as it
   * is, also in a scroll.
   */
  const refresh = (
    selected: Temporal.PlainDate | null,
    cursor: Temporal.PlainDate,
  ) => {
    // The state before this change.
    const old = state;
    const hadDayFocus = scroller.matches(':focus-within');
    const hadYearFocus = years.matches(':focus-within');

    state = createCalendarState(host, selected, cursor);

    if (old.locale !== state.locale) {
      input.translate(old.locale);
    }

    if (
      old.locale !== state.locale ||
      !isSameDate(old.first, state.first) ||
      !isSameDate(old.last, state.last) ||
      !isSameDate(old.cursor, state.cursor)
    ) {
      if (view === 'calendar') {
        showDate(state.cursor, 'instant');
      } else if (view === 'years') {
        yearList.show();
      }
    } else if (view === 'calendar') {
      pool.update();
    }

    // The days and the years may have moved to other elements.
    if (hadDayFocus) {
      grid.focus(state.cursor);
    } else if (hadYearFocus) {
      yearList.focus();
    }

    drawHeader();
    drawToolbar();
  };

  const update = () => {
    if (dialog.open) {
      refresh(state.selected, state.cursor);
    }
  };

  const replace = () => {
    if (dialog.open) {
      refresh(date.get(), date.get() ?? state.cursor);

      if (view === 'input') {
        input.show();
      }
    }
  };

  const date = useDate(host, replace);

  previous.addEventListener('click', () => {
    pool.scrollTo(pool.shown - 1, 'smooth');
  });
  next.addEventListener('click', () => {
    pool.scrollTo(pool.shown + 1, 'smooth');
  });
  useRipple(host, yearButtonRipple, yearButton, (event) =>
    event.composedPath().includes(yearButton),
  );
  yearButton.addEventListener('click', () => {
    if (view === 'years') {
      showView('calendar');
    } else {
      showView('years');
      yearList.focus();
    }
  });
  switcher.addEventListener('click', () => {
    if (view === 'input') {
      // The typed date may be outside the days that the calendar reached.
      Object.assign(state, getReach(host, state.selected));
      state.cursor = clampDate(state.selected ?? state.cursor, state);
      showView('calendar');
    } else {
      showView('input');
      input.focus();
    }
  });
  confirmButton.addEventListener('click', commit);
  cancelButton.addEventListener('click', () => {
    dialog.requestClose();
  });

  useAttributes(host, {
    min: update,
    max: update,
    lang: update,
    pickerlabel: drawSwitcher,
    inputlabel: drawSwitcher,
  });

  return {
    getValue: () => date.get(),
    setValue(value) {
      if (date.set(value)) {
        replace();
      }
    },
    showModal() {
      if (dialog.open) {
        return;
      }

      // It throws while another popover opens or closes. A dialog whose closing
      // is still drawn then keeps what it shows.
      openLayer(true);
      state = createCalendarState(host, date.get());
      readWindow();

      if (host.mode === 'input') {
        showView('input');
        input.focus();
      } else {
        showView('calendar');
        grid.focus(state.cursor);
      }
    },
    update,
  };
}
