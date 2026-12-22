import { useResizeObserver } from '@ydinjs/core/controllers/useResizeObserver.js';
import type { ControlledElement } from '@ydinjs/core/element.js';

/** The numbers of a field: `count` of them, and the one that 0 is drawn as. */
export type FieldNumbers = Readonly<{ count: number; zero: number }>;

/** The number that a field draws for `value`, in two digits. */
export function drawNumber(value: number, { zero }: FieldNumbers): string {
  return String(value || zero).padStart(2, '0');
}

export type ScrollFieldElements = Readonly<{
  range: HTMLInputElement;
  scroller: HTMLElement;
}>;

export type ScrollFieldCallbacks = Readonly<{
  /** The user moved the field to `value`. */
  input(value: number): void;
  /** The user's movement came to rest. */
  change(): void;
}>;

export type ScrollField = Readonly<{
  /** Draws `value`, which isn't the user's. Reports nothing. */
  show(value: number, numbers: FieldNumbers): void;
}>;

const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');

/**
 * How long a field that goes to a row may stand still. WebKit can drop a smooth
 * scroll that replaces another one, with no `scrollend`.
 */
const REST_MS = 150;

const STEPS: Readonly<Record<string, number>> = {
  ArrowDown: 1,
  ArrowRight: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
};

/**
 * A native scroll container whose rows are the numbers around the value, so
 * the numbers repeat without an end. When the scrolling ends, the rows are
 * written again around the new value and the middle row is put back in the
 * middle. How many rows the template has bounds how far one fling goes.
 *
 * The user's own scrolling reads the value from the row in the middle. A key,
 * a press on a row and an assistive technology's adjustment set the value at
 * once, and the scrolling only shows it.
 */
export function useScrollField(
  host: ControlledElement,
  { range, scroller }: ScrollFieldElements,
  { input, change }: ScrollFieldCallbacks,
): ScrollField {
  const rows = scroller.children;
  let numbers: FieldNumbers = { count: 60, zero: 0 };
  let value = 0;
  // The value that the middle row draws.
  let base = 0;
  // The row that the field scrolls to by itself, or null.
  let target: number | null = null;
  let isMoved = false;
  // Places the field when it stops short of its target.
  let rest: ReturnType<typeof setTimeout> | undefined;
  let height = 0;
  let chosen: Element | undefined;

  const middle = () => (rows.length - 1) / 2;
  const valueAt = (row: number) => {
    const { count } = numbers;

    return (((base + row - middle()) % count) + count) % count;
  };
  const rowHeight = () => scroller.scrollHeight / rows.length;
  const rowInMiddle = () =>
    Math.round((scroller.scrollTop + height / 2) / rowHeight() - 0.5);

  const draw = (row: number) => {
    if (rows[row] !== chosen) {
      chosen?.classList.remove('chosen');
      chosen = rows[row];
      chosen?.classList.add('chosen');
    }
  };
  const scrollTo = (row: number, behavior: ScrollBehavior) => {
    scroller.scrollTo({
      top: (row + 0.5) * rowHeight() - height / 2,
      behavior,
    });
  };
  const writeRange = () => {
    range.value = String(value || numbers.zero);
  };
  const place = () => {
    base = value;
    target = null;
    clearTimeout(rest);

    for (let row = 0; row < rows.length; row += 1) {
      rows[row]!.textContent = drawNumber(valueAt(row), numbers);
    }

    draw(middle());
    scrollTo(middle(), 'instant');
  };
  const take = (next: number) => {
    if (next !== value) {
      value = next;
      writeRange();
      isMoved = true;
      input(value);
    }
  };
  const settle = () => {
    if (isMoved) {
      isMoved = false;
      change();
    }
  };
  const watch = () => {
    clearTimeout(rest);
    rest = setTimeout(() => {
      if (target !== null) {
        place();
      }
    }, REST_MS);
  };
  const goTo = (from: number, delta: number) => {
    let start = from;

    if (!rows[start + delta]) {
      place();
      start = middle();
    }

    target = start + delta;
    take(valueAt(target));
    watch();
    scrollTo(target, REDUCED_MOTION.matches ? 'instant' : 'smooth');
    settle();
  };

  // A scroll position can't be set without a box, so the field is placed when
  // it gets one: when it is first drawn, and each time it is shown again.
  useResizeObserver(
    host,
    () => {
      if (height !== scroller.clientHeight) {
        height = scroller.clientHeight;

        if (height) {
          place();
        } else {
          settle();
        }
      }
    },
    {},
    [scroller],
  );

  // An event of a scroll before the field lost its box can come after it.
  scroller.addEventListener('scroll', () => {
    if (target !== null) {
      watch();
    }

    if (scroller.clientHeight) {
      const row = rowInMiddle();
      draw(row);

      if (target === null) {
        take(valueAt(row));
      }
    }
  });
  scroller.addEventListener('scrollend', () => {
    const row = scroller.clientHeight ? rowInMiddle() : null;

    if (row === null) {
      return;
    }

    // An end short of the target is the end of a scroll that a later one
    // replaced.
    if (target !== null && target !== row) {
      return;
    }

    take(valueAt(row));

    if (row !== middle()) {
      place();
    }

    target = null;
    settle();
  });

  // From here the scrolling is the user's again.
  const release = () => {
    target = null;
  };
  scroller.addEventListener('wheel', release, { passive: true });
  scroller.addEventListener('touchstart', release, { passive: true });

  // The range has the focus and the keys, and not the scroll container.
  scroller.addEventListener('mousedown', (event) => {
    event.preventDefault();
    range.focus({ preventScroll: true });
  });
  scroller.addEventListener('click', ({ target: row }) => {
    const index = Array.prototype.indexOf.call(rows, row);
    const from = target ?? rowInMiddle();

    if (index >= 0 && index !== from) {
      goTo(from, index - from);
    }
  });
  range.addEventListener('keydown', (event) => {
    const step = STEPS[event.key];

    if (step) {
      event.preventDefault();
      goTo(target ?? rowInMiddle(), step);
    }
  });
  range.addEventListener('input', () => {
    const { count } = numbers;
    const delta = (range.valueAsNumber - value + count) % count;

    if (delta) {
      // The shorter way round.
      goTo(target ?? rowInMiddle(), delta > count / 2 ? delta - count : delta);
    }
  });

  return {
    show(next, nextNumbers) {
      // A page may write back the value that it was just told, which must not
      // stop the scrolling.
      if (next !== value || nextNumbers !== numbers) {
        value = next;
        numbers = nextNumbers;
        isMoved = false;
        range.min = numbers.zero ? '1' : '0';
        range.max = String(numbers.zero || numbers.count - 1);
        writeRange();

        if (height) {
          place();
        }
      }
    },
  };
}
