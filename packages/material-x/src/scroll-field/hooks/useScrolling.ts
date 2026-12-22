import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { useResizeObserver } from '@ydinjs/core/controllers/useResizeObserver.js';
import type { ControlledElement } from '@ydinjs/core/element.js';

/** The rows of a list, of which one is chosen. */
export type Rows = Readonly<{
  count: number;
  /** Whether the first row follows the last one. */
  isLooping: boolean;
  /** What the row at an index draws. */
  text(index: number): string;
}>;

export type ScrollingElements = Readonly<{
  /** The scroll container. Each of its children draws one row. */
  scroller: HTMLElement;
  /** The area behind the scroll container that reaches outside it. */
  target: HTMLElement;
  /** The control that takes the focus at a press. */
  control: HTMLElement;
}>;

export type ScrollingCallbacks = Readonly<{
  /** The user chose the row at `index`. */
  input(index: number): void;
  /** The user's movement came to rest. */
  change(): void;
}>;

export type Scrolling = Readonly<{
  /** Draws a choice that isn't the user's scrolling. Reports nothing. */
  show(rows: Rows, index: number): void;
  /** Goes `delta` rows further for the user, up to the end of the list. */
  move(delta: number): void;
  /** Goes to the row at `index` for the user. */
  goTo(index: number): void;
}>;

const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');

/**
 * How long a field stands still before its movement has ended. An engine can
 * end the scroll after each notch of a wheel, and WebKit can drop a smooth
 * scroll that replaces another one, with no `scrollend`.
 */
const REST_MS = 200;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * A native scroll container that chooses one row of a list. Its children are a
 * window of the list around the chosen row, and they are written again around
 * the new one when the scrolling rests. Where a list ends, the children past
 * its end are hidden, so the container can't scroll there. The number of
 * children bounds how far one fling goes.
 *
 * The user's own scrolling chooses the row in the middle. A key, a press and an
 * assistive technology's adjustment choose their row at once, and the
 * scrolling only shows it.
 */
export function useScrolling(
  host: ControlledElement,
  { scroller, target, control }: ScrollingElements,
  { input, change }: ScrollingCallbacks,
): Scrolling {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  const cells = scroller.children as HTMLCollectionOf<HTMLElement>;
  let rows: Rows = { count: 1, isLooping: false, text: () => '' };
  let index = 0;
  // The index that the middle cell draws.
  let base = 0;
  // The cell that the field scrolls to by itself, or null.
  let destination: number | null = null;
  // Whether the scroll position is the field's. It isn't without a box, and it
  // is lost when the element moves in the document.
  let isPlaced = false;
  let isMoved = false;
  let isWheeled = false;
  let rest: ReturnType<typeof setTimeout> | undefined;
  let chosen: Element | undefined;

  const half = () => (cells.length - 1) / 2;
  const wrap = (next: number) =>
    rows.isLooping ? ((next % rows.count) + rows.count) % rows.count : next;
  const indexAt = (cell: number) => wrap(base + cell - half());
  /** The first and the last cell that aren't hidden. */
  const first = () => (rows.isLooping ? 0 : Math.max(0, half() - base));
  const last = () =>
    rows.isLooping
      ? cells.length - 1
      : Math.min(cells.length - 1, half() - base + rows.count - 1);
  const cellHeight = () => cells[half()]!.offsetHeight;
  /** The cell at a distance from the middle of the scroll container. */
  const cellAt = (distance: number) =>
    clamp(
      first() + Math.round((scroller.scrollTop + distance) / cellHeight()),
      first(),
      last(),
    );

  const draw = (cell: number) => {
    if (cells[cell] !== chosen) {
      chosen?.classList.remove('chosen');
      chosen = cells[cell];
      chosen?.classList.add('chosen');
    }
  };
  const scrollTo = (cell: number, behavior: ScrollBehavior) => {
    scroller.scrollTo({ top: (cell - first()) * cellHeight(), behavior });
  };
  const stopWaiting = () => {
    clearTimeout(rest);
    rest = undefined;
  };
  /** Writes the cells around `middle` and puts it in the middle. */
  const place = (middle: number) => {
    base = middle;
    destination = null;
    isPlaced = true;
    stopWaiting();

    for (let cell = 0; cell < cells.length; cell += 1) {
      const isInList = cell >= first() && cell <= last();
      cells[cell]!.hidden = !isInList;
      cells[cell]!.dataset['text'] = isInList ? rows.text(indexAt(cell)) : '';
    }

    draw(half());
    scrollTo(half(), 'instant');
  };
  const take = (next: number) => {
    if (next !== index) {
      index = next;
      isMoved = true;
      input(index);
    }
  };
  const settle = () => {
    if (isMoved) {
      isMoved = false;
      change();
    }
  };
  const wait = () => {
    stopWaiting();
    rest = setTimeout(() => {
      rest = undefined;

      if (!isPlaced) {
        return;
      }

      if (destination === null) {
        take(indexAt(cellAt(0)));
      }

      if (destination !== null || cellAt(0) !== half()) {
        place(index);
      }

      settle();
    }, REST_MS);
  };
  const isGoing = () => destination !== null;
  const go = (from: number, delta: number) => {
    if (!delta) {
      return;
    }

    const next = indexAt(from + delta);
    let cell = from + delta;

    if (!cells[cell]) {
      // Farther than the cells reach: the field scrolls the last part of the
      // way.
      const reach = clamp(delta, -half(), half());
      place(wrap(next - reach));
      cell = half() + reach;
    }

    destination = cell;
    take(next);

    // A listener can write another choice, which the field then shows.
    if (index === next && isGoing()) {
      wait();
      scrollTo(cell, REDUCED_MOTION.matches ? 'instant' : 'smooth');
      settle();
    }
  };
  /** The cell that the next step starts from. */
  const current = () => destination ?? cellAt(0);

  useConnected(host, () => {
    isPlaced = false;
  });
  // The observer runs after each connection, when the field gets a box or loses
  // it, and when its size changes.
  useResizeObserver(
    host,
    () => {
      if (scroller.clientHeight) {
        place(index);
      } else {
        isPlaced = false;
      }

      settle();
    },
    {},
    [scroller],
  );

  scroller.addEventListener('scroll', () => {
    // The event of a position that isn't the field's.
    if (!isPlaced || !scroller.clientHeight) {
      return;
    }

    stopWaiting();
    const cell = cellAt(0);
    draw(cell);

    if (destination !== null) {
      wait();
      return;
    }

    take(indexAt(cell));

    // A wheel goes on where the cells end and the list doesn't. The position
    // isn't changed under a finger.
    if (
      isWheeled &&
      ((cell === 0 && (rows.isLooping || index > 0)) ||
        (cell === cells.length - 1 &&
          (rows.isLooping || index < rows.count - 1)))
    ) {
      place(index);
      wait();
    }
  });
  scroller.addEventListener('scrollend', () => {
    // An end short of the destination is the end of a scroll that a later one
    // replaced.
    if (destination === null || destination === cellAt(0)) {
      wait();
    }
  });

  // From here the scrolling is the user's again.
  scroller.addEventListener(
    'wheel',
    () => {
      destination = null;
      isWheeled = true;

      if (rest !== undefined) {
        wait();
      }
    },
    { passive: true },
  );
  scroller.addEventListener(
    'touchstart',
    () => {
      destination = null;
      isWheeled = false;
      stopWaiting();
    },
    { passive: true },
  );
  scroller.addEventListener('touchend', wait);
  scroller.addEventListener('touchcancel', wait);

  for (const area of [scroller, target]) {
    // The control has the focus and the keys, and not the scroll container.
    area.addEventListener('mousedown', (event) => {
      event.preventDefault();
      control.focus({ preventScroll: true });
    });
    area.addEventListener('click', ({ clientY }) => {
      const { top, height } = scroller.getBoundingClientRect();
      const from = current();
      go(from, cellAt(clientY - top - height / 2) - from);
    });
  }

  return {
    show(nextRows, nextIndex) {
      // A page may write back the choice that it was just told, which must not
      // stop the scrolling.
      if (nextIndex !== index || nextRows !== rows) {
        rows = nextRows;
        index = nextIndex;
        isMoved = false;

        if (isPlaced) {
          place(index);
        }
      }
    },
    move(delta) {
      const from = current();
      const at = indexAt(from);

      go(
        from,
        rows.isLooping ? delta : clamp(at + delta, 0, rows.count - 1) - at,
      );
    },
    goTo(next) {
      const from = current();
      go(from, next - indexAt(from));
    },
  };
}
