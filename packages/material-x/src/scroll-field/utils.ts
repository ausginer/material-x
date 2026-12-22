import type { Rows } from './hooks/useScrolling.ts';

/** What a list of numbers is made of. */
export type NumbersInit = Readonly<{
  min: number;
  max: number;
  step: number;
  isLooping: boolean;
  /** The least number of digits before the separator. */
  minDigits: number;
  /** The decimal separator that is drawn. */
  separator: string;
}>;

/** A text that some number of a list can begin with. */
export type TypedNumber = Readonly<{
  /** The text with the list's decimal separator. */
  text: string;
  /** The number's index, or null while the text is only a start. */
  index: number | null;
  /** Whether the text is as long as the list's longest number. */
  isFull: boolean;
}>;

/** Numbers at even distances, as rows to draw and to type. */
export type Numbers = Rows &
  Readonly<{
    step: number;
    decimals: number;
    /** The text of the longest number. */
    longest: string;
    /** The number at an index, equal to the number that its text gives. */
    at(index: number): number;
    /** The index of the number nearest to a value. */
    nearest(value: number): number;
    /** Reads a typed text, or returns null if no number begins with it. */
    parse(source: string): TypedNumber | null;
  }>;

const TYPED = /^(-?)(\d*)(?:[.,](\d*))?$/u;

function countDecimals(value: number): number {
  const [digits, exponent] = String(value).split('e');

  return Math.max(
    0,
    (digits!.split('.')[1]?.length ?? 0) - Number(exponent ?? 0),
  );
}

/**
 * The numbers from the least to the highest. They are counted in whole units of
 * their last decimal place, so no number is a sum of rounded steps.
 */
export function createNumbers({
  min,
  max,
  step,
  isLooping,
  minDigits,
  separator,
}: NumbersInit): Numbers {
  const decimals = Math.max(countDecimals(min), countDecimals(step));
  const scale = 10 ** decimals;
  const start = Math.round(min * scale);
  const distance = Math.round(step * scale);
  // The page can set the least number above the default highest one before it
  // sets the highest. The tolerance is for a product such as 0.57 * 100, which
  // is below 57.
  const count = Math.max(
    1,
    Math.floor((max * scale - start) / distance + 1e-9) + 1,
  );

  const at = (index: number) => (start + index * distance) / scale;
  const text = (index: number) => {
    const number = at(index);
    const [whole, fraction] = Math.abs(number).toFixed(decimals).split('.');

    return (
      (number < 0 ? '-' : '') +
      whole!.padStart(minDigits, '0') +
      (fraction ? separator + fraction : '')
    );
  };
  const wholeDigits = Math.max(
    minDigits,
    ...[at(0), at(count - 1)].map(
      (number) => String(Math.trunc(Math.abs(number))).length,
    ),
  );
  /** Whether a number of the list is between two numbers of units. */
  const hasBetween = (from: number, to: number) => {
    const index = Math.max(0, Math.ceil((from - start) / distance));

    return index < count && start + index * distance <= to;
  };

  return {
    count,
    isLooping,
    step,
    decimals,
    longest: [text(0), text(count - 1)].reduce((first, last) =>
      last.length > first.length ? last : first,
    ),
    at,
    text,
    nearest: (value) =>
      Math.min(
        count - 1,
        Math.max(0, Math.round((value * scale - start) / distance)),
      ),
    parse(source) {
      const match = TYPED.exec(source.trim().replace('−', '-'));

      if (!match) {
        return null;
      }

      const [, sign, whole = '', fraction] = match;
      const free = wholeDigits - whole.length;

      if (
        free < 0 ||
        (fraction !== undefined && (!decimals || fraction.length > decimals))
      ) {
        return null;
      }

      const digits = Number(whole + (fraction ?? ''));
      // How many units one more in the last typed digit is.
      const place = 10 ** (decimals - (fraction?.length ?? 0));
      let isStart = !sign && !whole && fraction === undefined;

      // The digits that can still come: decimals after a separator, and before
      // one each number of whole digits.
      for (let more = fraction === undefined ? free : 0; more >= 0; more -= 1) {
        const from = digits * place * 10 ** more;
        const to = from + place * 10 ** more - 1;
        isStart ||= sign ? hasBetween(-to, -from) : hasBetween(from, to);
      }

      if (!isStart) {
        return null;
      }

      const index = ((sign ? -digits : digits) * place - start) / distance;

      return {
        text:
          sign! + whole + (fraction === undefined ? '' : separator + fraction),
        index:
          (whole || fraction) &&
          Number.isInteger(index) &&
          index >= 0 &&
          index < count
            ? index
            : null,
        isFull: !free && (fraction?.length ?? 0) === decimals,
      };
    },
  };
}
