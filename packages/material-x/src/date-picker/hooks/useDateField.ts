import type { ControlledElement } from '@ydinjs/core/element.js';
import type TextField from '../../text-field/text-field.ts';
import { isSelectable, type DateBounds } from '../CalendarState.ts';
import type { DateLocale } from '../getDateLocale.ts';

export type DateFieldElements = Readonly<{
  field: TextField;
  /** The field's two supporting texts, of which one is drawn. */
  hint: HTMLElement;
  error: HTMLElement;
}>;

export type DateFieldOptions = Readonly<{
  getLocale(): DateLocale;
  /** The user typed. */
  onInput(): void;
  /** The user pressed Enter. */
  confirm(): void;
}>;

export type DateField = Readonly<{
  /** Shows `date`, with no error. */
  show(date: Temporal.PlainDate | null): void;
  /**
   * Shows the hint of the present language. A text that is a date in
   * `previous` gets its format too, and another text stays as it was typed.
   */
  translate(previous: DateLocale): void;
  /** The date that the text gives, or `null` if it can't be selected. */
  read(): Temporal.PlainDate | null;
  /** Shows the error in place of the hint, or the hint. */
  setError(isWrong: boolean): void;
  focus(): void;
}>;

/** A text field for a date in a dialog's input view. */
export function useDateField(
  host: ControlledElement & DateBounds,
  { field, hint, error }: DateFieldElements,
  { getLocale, onInput, confirm }: DateFieldOptions,
): DateField {
  const setError = (isWrong: boolean) => {
    field.error = isWrong;
    hint.hidden = isWrong;
    error.hidden = !isWrong;
  };

  field.addEventListener('input', (event) => {
    // The page hears no date that isn't confirmed.
    event.stopPropagation();
    onInput();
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
    show(date) {
      field.value = date ? getLocale().formatField(date) : '';
      hint.textContent = getLocale().hint;
      setError(false);
    },
    translate(previous) {
      const date = previous.parse(field.value ?? '');

      hint.textContent = getLocale().hint;

      if (date) {
        field.value = getLocale().formatField(date);
      }
    },
    read() {
      const date = getLocale().parse(field.value ?? '');

      return date && isSelectable(host, date) ? date : null;
    },
    setError,
    focus: () => field.focus(),
  };
}
