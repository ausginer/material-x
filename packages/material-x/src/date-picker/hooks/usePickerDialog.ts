import { setAttribute } from '@ydinjs/core/attribute.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import type Button from '../../button/button.ts';
import type IconButton from '../../button/icon-button.ts';
import type { OpenDialogLayer } from '../../core/utils/useDialogLayer.ts';
import { addViewButtonListeners } from '../addViewButtonListeners.ts';
import {
  clampDate,
  createCalendarState,
  getReach,
  isSameDate,
  isSelectable,
  type CalendarState,
  type DateBounds,
  type DateSelection,
} from '../CalendarState.ts';
import type { DatePickerMode } from '../date-picker-like.ts';
import type { DateLocale } from '../getDateLocale.ts';
import { useYearList } from './useYearList.ts';

/** What a dialog for dates reads of its host. */
export type PickerDialogHost = ControlledElement &
  DateBounds &
  Readonly<{
    mode: DatePickerMode | null;
    pickerlabel: string | null;
    inputlabel: string | null;
  }>;

export type PickerDialogElements = Readonly<{
  dialog: HTMLDialogElement;
  /** The headline's two texts, of which one is drawn. */
  empty: HTMLElement;
  headline: HTMLElement;
  /** The button that changes between the calendar and the text fields. */
  switcher: IconButton;
  /**
   * The view with the months. In the dialog for one date, it is also their
   * scroll container. The dialog for a range has that inside it.
   */
  calendar: HTMLElement;
  /** The scroll container of the years, and the elements that it shows. */
  years: HTMLElement;
  yearOptions: readonly HTMLElement[];
  yearRipple: HTMLElement;
  /** The view with the text fields. */
  inputs: HTMLElement;
  cancelButton: Button;
  confirmButton: Button;
}>;

export type PickerView = 'calendar' | 'years' | 'input';

/** The months of a dialog's calendar. */
export type CalendarMonths = Readonly<{
  /** Scrolls to the month of `date`, which takes the tab stop. */
  show(date: Temporal.PlainDate, behavior: ScrollBehavior): void;
  /** Draws the days again. */
  update(): void;
  /** Focuses the day of `date`, if it is drawn. */
  focus(date: Temporal.PlainDate): void;
  /** Draws what stands beside the months, for the present view. */
  drawSurroundings(): void;
}>;

/** The text fields of a dialog's input view. */
export type DateInputView = Readonly<{
  /** Shows the selection, with no error. */
  show(): void;
  /** Shows the texts that are dates in `previous` in the present language. */
  translate(previous: DateLocale): void;
  /** The dates that the texts give, and `null` for one that can't be selected. */
  read(): DateSelection;
  /** Shows the error of the first wrong text, and focuses its field. */
  fail(): void;
  focus(): void;
}>;

export type PickerDialogOptions = Readonly<{
  /** The dates that the user confirmed or the page set. */
  getValue(): DateSelection;
  /** Takes the confirmed dates. Returns whether one of them is another day. */
  setValue(value: DateSelection): boolean;
  /** The headline, while there is a first date. */
  formatHeadline(
    locale: DateLocale,
    start: Temporal.PlainDate,
    end: Temporal.PlainDate | null,
  ): string;
  /** Takes the focus from the confirm action when that gets disabled. */
  fallback: HTMLElement;
  months: CalendarMonths;
  input: DateInputView;
}>;

export type PickerDialog = Readonly<{
  /** The state of the open dialog. An opening makes it. */
  getState(): CalendarState;
  getView(): PickerView;
  showView(view: PickerView): void;
  /** Shows the years, with the marked one in focus. */
  openYears(): void;
  /** The user typed these dates. */
  type(selection: DateSelection): void;
  /** The user pressed a day, `cursor`, which gives this selection. */
  select(selection: DateSelection, cursor: Temporal.PlainDate): void;
  /** Makes the selection the value and closes, or shows what is wrong. */
  confirm(): void;
  /** Opens the dialog, unless it is open. */
  showModal(): void;
  /** Draws an open dialog again, after what bounds its dates has changed. */
  update(): void;
  /** Selects the value in an open dialog, after the page has changed it. */
  replace(): void;
}>;

/**
 * What the dialogs for one date and for a range share: the selection in
 * progress, the three views, the header, the years and the actions.
 */
export function usePickerDialog(
  host: PickerDialogHost,
  {
    dialog,
    empty,
    headline,
    switcher,
    calendar,
    years,
    yearOptions,
    yearRipple,
    inputs,
    cancelButton,
    confirmButton,
  }: PickerDialogElements,
  openLayer: OpenDialogLayer,
  {
    getValue,
    setValue,
    formatHeadline,
    fallback,
    months,
    input,
  }: PickerDialogOptions,
): PickerDialog {
  /** An opening makes it, and nothing reads it before the first. */
  let state: CalendarState;
  let view: PickerView = 'calendar';

  const getState = () => state;

  const drawHeader = () => {
    const { locale, start, end } = state;

    empty.hidden = !!start;
    headline.hidden = !start;
    headline.textContent = start && formatHeadline(locale, start, end);

    const isRefused =
      view !== 'input' &&
      !(start && end && isSelectable(host, start) && isSelectable(host, end));

    // A disabled button loses the focus, and the page would have it.
    if (isRefused && confirmButton.matches(':focus-within')) {
      fallback.focus();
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
      months.focus(state.cursor);
    },
  );

  const showView = (value: PickerView) => {
    view = value;
    calendar.hidden = value !== 'calendar';
    years.hidden = value !== 'years';
    inputs.hidden = value !== 'input';
    dialog.classList.toggle('input', value === 'input');

    if (value === 'calendar') {
      months.show(state.cursor, 'instant');
    } else if (value === 'years') {
      yearList.show();
    } else {
      input.show();
    }

    // What the header focuses may be drawn here.
    months.drawSurroundings();
    drawHeader();
    drawSwitcher();
  };

  const confirm = () => {
    if (view === 'input') {
      Object.assign(state, input.read());

      if (!state.start || !state.end) {
        drawHeader();
        input.fail();
        return;
      }
    }

    if (setValue(state)) {
      host.dispatchEvent(new Event('change', { bubbles: true }));
    }

    dialog.close();
  };

  /**
   * Makes the state of an open dialog again, with this selection and this day
   * with the tab stop. A view that shows the same days as before stays as it
   * is, also in a scroll.
   */
  const refresh = (selection: DateSelection, cursor: Temporal.PlainDate) => {
    // The state before this change.
    const old = state;
    const hadDayFocus = calendar.matches(':focus-within');
    const hadYearFocus = years.matches(':focus-within');

    state = createCalendarState(host, selection, cursor);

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
        months.show(state.cursor, 'instant');
      } else if (view === 'years') {
        yearList.show();
      }
    } else if (view === 'calendar') {
      months.update();
    }

    // The days and the years may have moved to other elements.
    if (hadDayFocus) {
      months.focus(state.cursor);
    } else if (hadYearFocus) {
      yearList.focus();
    }

    drawHeader();
    months.drawSurroundings();
  };

  const update = () => {
    if (dialog.open) {
      refresh(state, state.cursor);
    }
  };

  addViewButtonListeners(switcher, () => {
    if (view === 'input') {
      // A typed date may be outside the days that the calendar reached.
      Object.assign(state, getReach(host, state));
      state.cursor = clampDate(state.start ?? state.end ?? state.cursor, state);
      showView('calendar');
    } else {
      showView('input');
      input.focus();
    }
  });
  confirmButton.addEventListener('click', confirm);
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
    getState,
    getView: () => view,
    showView,
    openYears() {
      showView('years');
      yearList.focus();
    },
    type(selection) {
      Object.assign(state, selection);
      drawHeader();
    },
    select(selection, cursor) {
      Object.assign(state, selection, { cursor });
      months.update();
      months.focus(cursor);
      drawHeader();
    },
    confirm,
    showModal() {
      if (dialog.open) {
        return;
      }

      // It throws while another popover opens or closes. A dialog whose closing
      // is still drawn then keeps what it shows.
      openLayer(true);
      state = createCalendarState(host, getValue());

      if (host.mode === 'input') {
        showView('input');
        input.focus();
      } else {
        showView('calendar');
        months.focus(state.cursor);
      }
    },
    update,
    replace() {
      if (dialog.open) {
        const value = getValue();
        refresh(value, value.start ?? value.end ?? state.cursor);

        if (view === 'input') {
          input.show();
        }
      }
    },
  };
}
