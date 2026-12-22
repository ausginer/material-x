import { drawNumber, type FieldNumbers } from './useScrollField.ts';

export type TypedFieldCallbacks = Readonly<{
  input(value: number): void;
  change(): void;
  /** The user typed the field's second digit. */
  complete?(): void;
}>;

export type TypedField = Readonly<{
  show(value: number, numbers: FieldNumbers): void;
}>;

/**
 * A native text field of at most two digits, which refuses a digit that would
 * make a number outside `numbers`. While its text isn't a number of the clock,
 * the value stays, and the field shows it again when it is left.
 */
export function useTypedField(
  field: HTMLInputElement,
  { input, change, complete }: TypedFieldCallbacks,
): TypedField {
  let numbers: FieldNumbers = { count: 60, zero: 0 };
  let value = 0;
  let text = '';
  let isMoved = false;

  const write = () => {
    text = drawNumber(value, numbers);
    field.value = text;
  };

  // The digits are replaced as a whole, so a press selects them too.
  const select = () => field.select();
  field.addEventListener('focus', select);
  field.addEventListener('click', select);
  // WebKit puts the caret at the press after its `click` otherwise.
  field.addEventListener('mouseup', (event) => event.preventDefault());

  field.addEventListener('input', () => {
    const { count, zero } = numbers;
    const digits = field.value.replaceAll(/\D/gu, '').slice(0, 2);
    const number = Number(digits);
    const isRefused = number > (zero || count - 1) || (zero && digits === '00');
    const isLonger = !isRefused && digits.length > text.length;

    if (!isRefused) {
      text = digits;
    }

    field.value = text;

    if (text && (number || !zero) && !isRefused) {
      const next = number % count;

      if (next !== value) {
        value = next;
        isMoved = true;
        input(value);
      }

      if (isLonger && digits.length === 2) {
        complete?.();
      }
    }
  });
  field.addEventListener('blur', () => {
    write();

    if (isMoved) {
      isMoved = false;
      change();
    }
  });

  return {
    show(next, nextNumbers) {
      if (next !== value || nextNumbers !== numbers || !text) {
        value = next;
        numbers = nextNumbers;
        write();
      }
    },
  };
}
