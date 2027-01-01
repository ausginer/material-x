import type { ControlledElement } from '@ydinjs/core/element.js';
import type TextField from '../../text-field/text-field.ts';
import {
  isSelectable,
  type CalendarState,
  type DateBounds,
} from '../CalendarState.ts';
import type { DateLocale } from '../getDateLocale.ts';

export type DateInputElements = Readonly<{
  field: TextField;
  /** The field's label, which takes the text of `labelSlot`. */
  label: HTMLElement;
  labelSlot: HTMLSlotElement;
  /** The field's two supporting texts, of which one is drawn. */
  hint: HTMLElement;
  error: HTMLElement;
}>;

export type DateInputOptions = Readonly<{
  getState(): CalendarState;
  /** The user typed, and the text gives `date`, or no date to select. */
  select(date: Temporal.PlainDate | null): void;
  /** The user pressed Enter. */
  confirm(): void;
}>;

export type DateInputView = Readonly<{
  /** Shows the selected date, with no error. */
  show(): void;
  /**
   * Shows the hint of the present language. A text that is a date in
   * `previous` gets its format too, and another text stays as it was typed.
   */
  translate(previous: DateLocale): void;
  /** The date that the text gives, or `null` if it can't be selected. */
  read(): Temporal.PlainDate | null;
  /** Shows the error, and focuses the field. */
  fail(): void;
  focus(): void;
}>;

/** The text field of the dialog's input view. */
export function useDateInput(
  host: ControlledElement & DateBounds,
  { field, label, labelSlot, hint, error }: DateInputElements,
  { getState, select, confirm }: DateInputOptions,
): DateInputView {
  const drawError = (isWrong: boolean) => {
    field.error = isWrong;
    hint.hidden = isWrong;
    error.hidden = !isWrong;
  };

  const read = () => {
    const date = getState().locale.parse(field.value ?? '');

    return date && isSelectable(host, date) ? date : null;
  };

  field.addEventListener('input', (event) => {
    // The page hears no date that isn't confirmed.
    event.stopPropagation();
    drawError(false);
    select(read());
  });

  // One press of the key confirms once, however long it is held. Without the
  // default, a repeat gives no `keypress`. A held key can also arrive from the
  // page's button that opened the dialog.
  field.addEventListener('keydown', (event) => {
    if (event.repeat && event.key === 'Enter') {
      event.preventDefault();
    }
  });

  // A `keypress`, because the browser fires none for an Enter that only
  // confirms a word of an input method. A native field submits its form at the
  // same ones, by `charCode`.
  field.addEventListener('keypress', (event) => {
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- no other property tells them apart
    if (event.charCode === 13) {
      // The key ends here. Its default would act at the element that gets the
      // focus back when the dialog closes.
      event.preventDefault();
      confirm();
    }
  });

  return {
    show() {
      const state = getState();

      field.value = state.selected
        ? state.locale.formatField(state.selected)
        : '';
      hint.textContent = state.locale.hint;
      label.textContent = labelSlot
        .assignedNodes({ flatten: true })
        .map(({ textContent }) => textContent)
        .join(' ')
        .trim();
      drawError(false);
    },
    translate(previous) {
      const state = getState();
      const date = previous.parse(field.value ?? '');

      hint.textContent = state.locale.hint;

      if (date) {
        field.value = state.locale.formatField(date);
      }
    },
    read,
    fail() {
      drawError(true);
      field.focus();
    },
    focus: () => field.focus(),
  };
}
