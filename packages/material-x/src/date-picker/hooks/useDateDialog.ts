import type IconButton from '../../button/icon-button.ts';
import { useRipple } from '../../core/animations/ripple/ripple.ts';
import type { OpenDialogLayer } from '../../core/utils/useDialogLayer.ts';
import { addViewButtonListeners } from '../addViewButtonListeners.ts';
import { clampDate, getMonth, getMonthIndex } from '../CalendarState.ts';
import { useDate } from './useDate.ts';
import { useDateInput, type DateInputElements } from './useDateInput.ts';
import { useLowLayout } from './useLowLayout.ts';
import { useMonthGrid } from './useMonthGrid.ts';
import {
  usePickerDialog,
  type PickerDialogElements,
  type PickerDialogHost,
} from './usePickerDialog.ts';
import { useScrollPool } from './useScrollPool.ts';

/**
 * The distance between the starts of two months, in pixels, which is the
 * calendar's widest size. The sheet has it as `--_month-distance`.
 */
const MONTH_DISTANCE = 360;

export type DateDialogElements = PickerDialogElements &
  DateInputElements &
  Readonly<{
    toolbar: HTMLElement;
    yearButton: HTMLButtonElement;
    yearButtonRipple: HTMLElement;
    monthLabel: HTMLElement;
    previous: IconButton;
    next: IconButton;
    /** The elements of `calendar` that show its months. */
    months: readonly HTMLElement[];
    dayRipple: HTMLElement;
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

/** The dialog for one date, whose calendar shows one month at a time. */
export function useDateDialog(
  host: PickerDialogHost,
  {
    toolbar,
    yearButton,
    yearButtonRipple,
    monthLabel,
    previous,
    next,
    months,
    dayRipple,
    ...elements
  }: DateDialogElements,
  openLayer: OpenDialogLayer,
): DateDialog {
  const readWindow = useLowLayout(host, elements.dialog);
  const getState = () => picker.getState();
  const getFirstMonth = () => getMonth(getState().first, getState().locale);
  const getLastRow = () => getMonthIndex(getState(), getState().last);

  const drawToolbar = () => {
    const { locale } = getState();
    const view = picker.getView();
    const month = getFirstMonth().add({ months: pool.shown });

    toolbar.hidden = view === 'input';
    monthLabel.textContent = locale.formatMonthYear(month);
    yearButton.setAttribute('aria-expanded', String(view === 'years'));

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

      button.hidden = view === 'years';
      button.disabled = isEnd;
      button.setAttribute(
        'aria-label',
        locale.formatMonthYear(isEnd ? month : month.add({ months: step })),
      );
    }
  };

  const grid = useMonthGrid(host, elements.calendar, months, dayRipple, {
    getState,
    select: (date) => picker.select({ start: date, end: date }, date),
    confirm: () => picker.confirm(),
    move(date) {
      show(date, 'smooth');
      grid.focus(date);
    },
    openYears: () => picker.openYears(),
  });

  const pool = useScrollPool(host, elements.calendar, months, {
    horizontal: true,
    rowSize: MONTH_DISTANCE,
    getCount: () => getLastRow() + 1,
    render(month, index) {
      grid.render(month, getFirstMonth().add({ months: index }));
      month.inert = index !== pool.shown;
    },
    onShow(row, hadFocus) {
      const state = getState();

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

  const show = (date: Temporal.PlainDate, behavior: ScrollBehavior) => {
    const state = getState();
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

  const value = useDate(host, 'value', () => picker.replace());
  const openInWindow = (modal: boolean) => {
    openLayer(modal);
    readWindow();
  };
  const picker = usePickerDialog(host, elements, openInWindow, {
    getValue: () => ({ start: value.get(), end: value.get() }),
    setValue: ({ start }) => value.set(start),
    formatHeadline: ({ formatHeadline }, date) => formatHeadline(date),
    fallback: yearButton,
    months: {
      show,
      update: pool.update,
      focus: grid.focus,
      drawSurroundings: drawToolbar,
    },
    input: useDateInput(host, elements, {
      getState,
      select: (selection) => picker.type(selection),
      confirm: () => picker.confirm(),
    }),
  });

  previous.addEventListener('click', () => {
    pool.scrollTo(pool.shown - 1, 'smooth');
  });
  next.addEventListener('click', () => {
    pool.scrollTo(pool.shown + 1, 'smooth');
  });
  useRipple(host, yearButtonRipple, yearButton, (event) =>
    event.composedPath().includes(yearButton),
  );
  addViewButtonListeners(yearButton, () => {
    if (picker.getView() === 'years') {
      picker.showView('calendar');
    } else {
      picker.openYears();
    }
  });

  return {
    getValue: value.get,
    setValue(date) {
      if (value.set(date)) {
        picker.replace();
      }
    },
    showModal: picker.showModal,
    update: picker.update,
  };
}
