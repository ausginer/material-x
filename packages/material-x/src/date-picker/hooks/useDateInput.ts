import type { ControlledElement } from '@ydinjs/core/element.js';
import type {
  CalendarState,
  DateBounds,
  DateSelection,
} from '../CalendarState.ts';
import { useDateField, type DateFieldElements } from './useDateField.ts';
import type { DateInputView } from './usePickerDialog.ts';

export type DateInputElements = DateFieldElements &
  Readonly<{
    /** The field's label, which takes the text of `labelSlot`. */
    label: HTMLElement;
    labelSlot: HTMLSlotElement;
  }>;

export type DateInputOptions = Readonly<{
  getState(): CalendarState;
  /**
   * The user typed. One text field gives its date as both ends of the
   * selection, and two give an end each. An end is `null` while its text gives
   * no date that can be selected, and the last one also while it is before the
   * first.
   */
  select(selection: DateSelection): void;
  /** The user pressed Enter. */
  confirm(): void;
}>;

/** The input view for one date. */
export function useDateInput(
  host: ControlledElement & DateBounds,
  { label, labelSlot, ...fieldElements }: DateInputElements,
  { getState, select, confirm }: DateInputOptions,
): DateInputView {
  const field = useDateField(host, fieldElements, {
    getLocale: () => getState().locale,
    onInput() {
      field.setError(false);
      select(read());
    },
    confirm,
  });

  const read = () => {
    const date = field.read();

    return { start: date, end: date };
  };

  return {
    show() {
      field.show(getState().start);
      label.textContent = labelSlot
        .assignedNodes({ flatten: true })
        .map(({ textContent }) => textContent)
        .join(' ')
        .trim();
    },
    translate: field.translate,
    read,
    fail() {
      field.setError(true);
      field.focus();
    },
    focus: field.focus,
  };
}
