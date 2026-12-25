import { setAttribute } from '@ydinjs/core/attribute.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useMutationObserver } from '@ydinjs/core/controllers/useMutationObserver.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import type Button from '../../button/button.ts';
import type IconButton from '../../button/icon-button.ts';
import type TextField from '../../text-field/text-field.ts';
import {
  clampDate,
  createCalendarState,
  getMonth,
  getMonthIndex,
  isBefore,
  isSameDate,
  isSelectable,
  type CalendarState,
  type DateBounds,
} from '../CalendarState.ts';
import type { DatePickerMode } from '../date-dialog-like.ts';
import { useMonthGrid } from './useMonthGrid.ts';
import { useScrollPool } from './useScrollPool.ts';
import { useYearList } from './useYearList.ts';

/** The first and the last date. A picker of one date has no last one. */
export type DateSelection = readonly [
  start: Temporal.PlainDate | null,
  end: Temporal.PlainDate | null,
];

export type DateDialogOptions = Readonly<{
  /** The block size of a month that scrolls vertically, for a range. */
  rangeMonthSize?: number;
  read(): DateSelection;
  write(selection: DateSelection): void;
}>;

/** The selection and the day with the tab stop of a calendar of one date. */
export type DateProgress = Pick<CalendarState, 'start' | 'cursor'>;

export type DateDialog = Readonly<{
  readonly isOpen: boolean;
  /** Opens the dialog, with a selection in progress if there is one. */
  showModal(progress?: DateProgress): void;
  close(): void;
  /** Draws an open dialog again, after the page changed what it reads. */
  update(): void;
}>;

/** The dialog of each picker, for an element that has the picker in its tree. */
export const dateDialogs: WeakMap<Element, DateDialog> = new WeakMap<
  Element,
  DateDialog
>();

type View = 'calendar' | 'years' | 'input';

/** The years' rows: 36px pills, 16px apart (`components/date-pickers`, specs-15). */
const YEAR_ROW = 52;

/** The behavior that the two dialogs share. `root` is the host's shadow root. */
export function useDateDialog(
  host: ControlledElement &
    DateBounds &
    Readonly<{ mode: DatePickerMode | null }>,
  root: ShadowRoot,
  { rangeMonthSize, read, write }: DateDialogOptions,
): DateDialog {
  const isRange = rangeMonthSize != null;
  const dialog = root.querySelector<HTMLDialogElement>('.host')!;
  const empty = root.querySelector<HTMLElement>('.empty')!;
  const headline = root.querySelector<HTMLElement>('.date')!;
  const switcher = root.querySelector<IconButton>('.switch')!;
  const calendar = root.querySelector<HTMLElement>('.calendar')!;
  const scroller = root.querySelector<HTMLElement>('.months')!;
  const months = [...root.querySelectorAll<HTMLElement>('.month')];
  const years = root.querySelector<HTMLElement>('.years')!;
  const inputs = root.querySelector<HTMLElement>('.inputs')!;
  const fields = [...root.querySelectorAll<TextField>('mx-text-field')];
  const hints = [...root.querySelectorAll<HTMLElement>('.hint')];
  const errors = [...root.querySelectorAll<HTMLElement>('.error')];
  const confirmButton = root.querySelector<Button>('.confirm')!;
  // The toolbar of the picker of one date.
  const toolbar = root.querySelector<HTMLElement>('.toolbar');
  const yearButton = root.querySelector<HTMLButtonElement>('.menu-button');
  const monthLabel = root.querySelector<HTMLElement>('.month-label');
  const previous = root.querySelector<IconButton>('.previous');
  const next = root.querySelector<IconButton>('.next');
  const labelSlot = root.querySelector<HTMLSlotElement>('slot[name=label]')!;
  // The range's one row of weekdays, over its months.
  const names = [...root.querySelectorAll<HTMLElement>('.name')];

  let state: CalendarState;
  let view: View = 'calendar';

  const getState = () => state;
  const canSelect = (date: Temporal.PlainDate) => isSelectable(host, date);
  const getFirstMonth = () => getMonth(state.first, state.locale);
  const getMonthCount = () => getMonthIndex(state, state.last) + 1;

  const grid = useMonthGrid(scroller, months, {
    getState,
    isSelectable: canSelect,
    select(date) {
      const { start, end } = state;

      if (isRange && start && !end && !isBefore(date, start)) {
        state.end = date;
      } else {
        state.start = date;
        state.end = null;
      }

      state.cursor = date;
      pool.update();
      grid.focus(date);
      drawHeader();
    },
    confirm: isRange ? undefined : () => commit(),
    move(date) {
      showDate(date, 'smooth');
      grid.focus(date);
    },
    openYears: () => showView('years'),
  });

  const pool = useScrollPool(scroller, months, {
    horizontal: !isRange,
    rowSize: rangeMonthSize,
    getCount: getMonthCount,
    render(month, index) {
      grid.render(month, getFirstMonth().add({ months: index }));

      if (!isRange) {
        month.inert = index !== pool.shown;
      }
    },
    onShow(row, hadFocus) {
      // The user scrolled the day with the tab stop away: the same day of the
      // shown month takes the tab stop, and the focus if the day had it. In the
      // range, that is once no element draws its month.
      const cursorRow = getMonthIndex(state, state.cursor);

      if (isRange ? !pool.has(cursorRow) : cursorRow !== row) {
        const { day } = state.cursor.withCalendar(state.locale.calendar);
        state.cursor = clampDate(
          getFirstMonth()
            .add({ months: row })
            .with({ day })
            .withCalendar('iso8601'),
          state,
        );
        pool.update();

        if (hadFocus) {
          grid.focus(state.cursor);
        }
      } else {
        pool.update();
      }

      drawToolbar();
    },
  });

  const yearList = useYearList(
    years,
    [...years.querySelectorAll<HTMLElement>('.option')],
    { columns: 3, rowSize: YEAR_ROW },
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

  const drawToolbar = () => {
    if (!toolbar) {
      return;
    }

    const { locale } = state;
    const isYears = view === 'years';
    const row = pool.shown;
    const month = getFirstMonth().add({ months: row });
    const lastRow = getMonthCount() - 1;

    monthLabel!.textContent = locale.formatMonthYear(month);
    yearButton!.setAttribute('aria-expanded', String(isYears));

    for (const [button, step] of [
      [previous!, -1],
      [next!, 1],
    ] as const) {
      const isEnd = row + step < 0 || row + step > lastRow;

      // A disabled button loses the focus, and the page would have it.
      if (isEnd && button.matches(':focus-within')) {
        yearButton!.focus();
      }

      button.hidden = isYears;
      button.disabled = isEnd;
      button.setAttribute(
        'aria-label',
        locale.formatMonthYear(isEnd ? month : month.add({ months: step })),
      );
    }
  };

  const drawHeader = () => {
    const { locale, start, end } = state;

    empty.hidden = !!start;
    headline.hidden = !start;
    headline.textContent =
      start &&
      (isRange
        ? locale.formatRange(start, end ?? start)
        : locale.formatHeadline(start));
    confirmButton.disabled = view !== 'input' && (!start || (isRange && !end));
  };

  /** Scrolls to `date`, which takes the tab stop. */
  const showDate = (date: Temporal.PlainDate, behavior: ScrollBehavior) => {
    const row = getMonthIndex(state, date);
    state.cursor = date;

    if (isRange) {
      // A month that is wholly in view stays where it is.
      const top = row * rangeMonthSize - scroller.scrollTop;

      if (
        behavior === 'smooth' &&
        pool.has(row) &&
        top >= 0 &&
        top + rangeMonthSize <= scroller.clientHeight
      ) {
        pool.update();
        return;
      }
    }

    // A smooth scroll draws the months beside the shown one alone.
    pool.scrollTo(
      row,
      behavior === 'smooth' && pool.has(row) ? 'smooth' : 'instant',
    );
    pool.update();
  };

  const showErrors = (index: number | null) => {
    fields.forEach((field, position) => {
      const isWrong = position === index;
      field.error = isWrong;
      hints[position]!.hidden = isWrong;
      errors[position]!.hidden = !isWrong;
      // One slot takes the page's text, so the wrong field has it.
      setAttribute(
        errors[position]!.querySelector('slot')!,
        'name',
        isWrong || index === null ? 'error' : 'other-error',
      );
    });
  };

  const drawFields = () => {
    const { locale, start, end } = state;

    fields.forEach((field, index) => {
      const date = index === 0 ? start : end;
      field.value = date ? locale.formatField(date) : '';
    });
    hints.forEach((hint) => {
      hint.textContent = locale.hint;
    });

    if (!isRange) {
      // The label is in the header, so the field takes its text.
      root.querySelector('.field-label')!.textContent = labelSlot
        .assignedNodes()
        .map(({ textContent }) => textContent)
        .join(' ')
        .trim();
    }
  };

  /** The date of each field that can be selected, or `null`. */
  const readFields = (): ReadonlyArray<Temporal.PlainDate | null> => {
    const dates = fields.map(({ value }) => {
      const date = state.locale.parse(value ?? '');

      return date && canSelect(date) ? date : null;
    });
    const [start, end] = dates;

    return isRange && start && end && isBefore(end, start)
      ? [start, null]
      : dates;
  };

  const showView = (value: View) => {
    view = value;
    names.forEach((name, index) => {
      name.textContent = state.locale.weekdays[index]!.narrow;
    });
    calendar.hidden = value !== 'calendar';
    years.hidden = value !== 'years';
    inputs.hidden = value !== 'input';
    dialog.classList.toggle('input', value === 'input');

    if (toolbar) {
      toolbar.hidden = value === 'input';
    }

    switcher.classList.toggle('to-calendar', value === 'input');
    setAttribute(
      switcher,
      'aria-label',
      host.getAttribute(value === 'input' ? 'pickerlabel' : 'inputlabel'),
    );

    if (value === 'calendar') {
      showDate(state.cursor, 'instant');
    } else if (value === 'years') {
      yearList.open(state.locale.yearField);
    } else {
      showErrors(null);
      drawFields();
    }

    drawHeader();
    drawToolbar();
  };

  const commit = () => {
    if (view === 'input') {
      const wrong = readFields().indexOf(null);

      if (wrong !== -1) {
        showErrors(wrong);
        fields[wrong]!.focus();
        return;
      }
    } else if (confirmButton.disabled) {
      return;
    }

    const { start, end } = state;
    const [oldStart, oldEnd] = read();
    write([start, end]);

    if (!isSameDate(oldStart, start) || !isSameDate(oldEnd, end)) {
      host.dispatchEvent(new Event('change', { bubbles: true }));
    }

    dialog.close();
  };

  previous?.addEventListener('click', () => {
    pool.scrollTo(pool.shown - 1, 'smooth');
  });
  next?.addEventListener('click', () => {
    pool.scrollTo(pool.shown + 1, 'smooth');
  });
  yearButton?.addEventListener('click', () => {
    showView(view === 'years' ? 'calendar' : 'years');
  });
  switcher.addEventListener('click', () => {
    if (view === 'input') {
      state.cursor = clampDate(state.start ?? state.cursor, state);
      showView('calendar');
    } else {
      showView('input');
      fields[0]!.focus();
    }
  });
  confirmButton.addEventListener('click', commit);
  root.querySelector('.cancel')!.addEventListener('click', () => {
    dialog.requestClose();
  });
  root.querySelector('.close')?.addEventListener('click', () => {
    dialog.requestClose();
  });

  inputs.addEventListener('input', (event) => {
    // The page hears no date that isn't confirmed.
    event.stopPropagation();
    [state.start = null, state.end = null] = readFields();
    showErrors(null);
    drawHeader();
  });
  inputs.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      commit();
    }
  });

  // A dialog's `cancel` and `close` don't bubble and aren't composed, so the
  // host fires its own. The page prevents the host's `cancel`.
  dialog.addEventListener('cancel', (event) => {
    if (
      !host.dispatchEvent(new Event('cancel', { cancelable: event.cancelable }))
    ) {
      event.preventDefault();
    }
  });
  dialog.addEventListener('close', () => {
    host.dispatchEvent(new Event('close'));
  });

  const update = () => {
    if (!dialog.open) {
      return;
    }

    const { start, end, cursor } = state;
    const typed = fields.map(({ value }) => value ?? '');
    const dates = typed.map((text) => state.locale.parse(text));
    state = createCalendarState(host, start, end);
    state.cursor = clampDate(cursor, state);
    const hadFocus = scroller.matches(':focus-within');
    showView(view);

    // The days may have moved to other cells.
    if (hadFocus) {
      grid.focus(state.cursor);
    }

    if (view === 'input') {
      // A text that isn't a date stays as it was typed.
      fields.forEach((field, index) => {
        const date = dates[index];
        field.value = date ? state.locale.formatField(date) : typed[index]!;
      });
    }
  };

  const updateLabel = () => {
    setAttribute(
      switcher,
      'aria-label',
      host.getAttribute(view === 'input' ? 'pickerlabel' : 'inputlabel'),
    );
  };

  useAttributes(host, {
    min: update,
    max: update,
    inputlabel: updateLabel,
    pickerlabel: updateLabel,
  });
  useMutationObserver(host, update, { attributeFilter: ['lang'] });

  const result: DateDialog = {
    get isOpen() {
      return dialog.open;
    },
    showModal(progress) {
      if (dialog.open) {
        return;
      }

      const [start, end] = read();
      state = createCalendarState(host, progress ? progress.start : start, end);

      if (progress) {
        state.cursor = clampDate(progress.cursor, state);
      }

      dialog.showModal();
      showView(host.mode === 'input' ? 'input' : 'calendar');

      if (view === 'input') {
        fields[0]!.focus();
      } else {
        grid.focus(state.cursor);
      }
    },
    close: () => dialog.close(),
    update,
  };
  dateDialogs.set(host, result);

  return result;
}
