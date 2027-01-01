import type { ControlledElement } from '@ydinjs/core/element.js';
import { isBefore, type DateBounds } from '../CalendarState.ts';
import { useDateField, type DateFieldElements } from './useDateField.ts';
import type { DateInputOptions } from './useDateInput.ts';
import type { DateInputView } from './usePickerDialog.ts';

export type DateRangeInputElements = Readonly<{
  /** The two fields. The `error` of each holds a slot for the page's text. */
  start: DateFieldElements;
  end: DateFieldElements;
}>;

/**
 * The input view for a first and a last date. A last date before the first one
 * is an error of the last one's field.
 */
export function useDateRangeInput(
  host: ControlledElement & DateBounds,
  { start, end }: DateRangeInputElements,
  { getState, select, confirm }: DateInputOptions,
): DateInputView {
  const options = {
    getLocale: () => getState().locale,
    onInput() {
      first.setError(false);
      last.setError(false);
      select(read());
    },
    confirm,
  };
  const first = useDateField(host, start, options);
  const last = useDateField(host, end, options);

  const read = () => {
    const from = first.read();
    const to = last.read();

    return { start: from, end: from && to && isBefore(to, from) ? null : to };
  };

  return {
    show() {
      first.show(getState().start);
      last.show(getState().end);
    },
    translate(previous) {
      first.translate(previous);
      last.translate(previous);
    },
    read,
    fail() {
      const isFirst = !read().start;

      // The page's text goes to one slot of its name alone, so the other field's
      // slot has a name that no page uses.
      start.error.querySelector('slot')!.name = isFirst ? 'error' : 'no-error';
      end.error.querySelector('slot')!.name = isFirst ? 'no-error' : 'error';
      first.setError(isFirst);
      last.setError(!isFirst);
      (isFirst ? first : last).focus();
    },
    focus: first.focus,
  };
}
