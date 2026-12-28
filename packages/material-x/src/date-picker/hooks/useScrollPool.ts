import type { ControlledElement } from '@ydinjs/core/element.js';

export type ScrollPoolOptions = Readonly<{
  /** Whether the rows are columns, and the container snaps to each. */
  horizontal?: boolean;
  /** The items of a row. */
  columns?: number;
  /**
   * The distance from the start of a row to the start of the next, in pixels.
   * It is the sheet's, and no size of the container changes it.
   */
  rowSize: number;
  /** The number of items that the container scrolls over. */
  getCount(): number;
  /** Draws the item `index` in `element`. */
  render(element: HTMLElement, index: number): void;
  /**
   * The row at the container's start is `row`, or the elements show other
   * items. `hadFocus` tells whether the container had the focus before, which
   * an element that is drawn again may have lost.
   */
  onShow(row: number, hadFocus: boolean): void;
}>;

export type ScrollPool = Readonly<{
  /** The row at the container's start, or the one that it scrolls to. */
  readonly shown: number;
  /** Whether an element shows the item `index`. */
  has(index: number): boolean;
  /**
   * Scrolls to `row`. An instant scroll draws the row before it returns. A
   * smooth one draws it before it returns if the row is next to the shown one.
   */
  scrollTo(row: number, behavior: 'instant' | 'smooth'): void;
  /** Draws every element again. */
  update(): void;
}>;

const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');

/**
 * How long a scroll stands still before it counts as ended, in milliseconds. In
 * Chromium, a wheel stops the scroll more than 100ms before its event comes.
 */
const STILL_TIME = 200;

/**
 * Makes `scroller` scroll over any number of items with the few elements of
 * `items`, which move to where the user looks. The sheet places an item by its
 * `--_row` and `--_column`, and sizes the content by the container's `--_rows`.
 *
 * The place of a row depends on its index alone, so a new size of the container
 * moves no row and changes no scroll.
 *
 * A horizontal container snaps to a row that has an element. During a scroll
 * that code started, it has the class `free`, which turns the snapping off:
 * the row that several quick steps scroll to may have no element yet, and the
 * container would snap to a row before it. The class goes once the scroll
 * stands still at a row.
 */
export function useScrollPool(
  host: ControlledElement,
  scroller: HTMLElement,
  items: readonly HTMLElement[],
  {
    horizontal = false,
    columns = 1,
    rowSize,
    getCount,
    render,
    onShow,
  }: ScrollPoolOptions,
): ScrollPool {
  const poolRows = items.length / columns;
  /** The index of the item that each element shows. */
  let indexes: readonly number[] = [];
  let shown = 0;
  /** The row that a smooth scroll goes to, while it runs. */
  let target: number | null = null;
  /** The next step of `follow`. */
  let frame = 0;
  /** When a smooth scroll last moved, or the user last took part in it. */
  let movedAt = 0;
  /** Whether a finger is on the container. */
  let isTouched = false;

  const getPosition = () =>
    Math.abs(horizontal ? scroller.scrollLeft : scroller.scrollTop) / rowSize;

  const place = (position: number, isForced: boolean) => {
    const count = getCount();
    const rows = Math.ceil(count / columns);
    const start = Math.max(
      0,
      Math.min(Math.round(position) - 1, rows - poolRows),
    );
    const next = items.map((_, slot) => {
      const row = Math.floor(slot / columns);

      // The row of this element's place in the pool that is in the window.
      return (
        (start + ((((row - start) % poolRows) + poolRows) % poolRows)) *
          columns +
        (slot % columns)
      );
    });
    // What the elements showed before.
    const previous = indexes;
    const hasMoved = next.some((index, slot) => index !== previous[slot]);
    indexes = next;

    scroller.style.setProperty('--_rows', String(rows));
    items.forEach((item, slot) => {
      const index = next[slot]!;

      if (!isForced && previous[slot] === index) {
        return;
      }

      item.hidden = index >= count;
      item.style.setProperty('--_row', String(Math.floor(index / columns)));
      item.style.setProperty('--_column', String(index % columns));

      if (index < count) {
        render(item, index);
      }
    });

    return hasMoved;
  };

  const show = (row: number, hasMoved: boolean, hadFocus: boolean) => {
    if (row !== shown || hasMoved) {
      shown = row;
      onShow(row, hadFocus);
    }
  };

  const hasFocus = () => scroller.matches(':focus-within');

  const scrollTo = (row: number, behavior: 'instant' | 'smooth') => {
    const isSmooth =
      behavior === 'smooth' &&
      !REDUCED_MOTION.matches &&
      Math.abs(getPosition() - row) > 0.01;
    const hadFocus = hasFocus();
    target = isSmooth ? row : null;
    scroller.classList.toggle('free', isSmooth);

    if (!isSmooth) {
      place(row, false);
    }

    const offset = row * rowSize;

    scroller.scrollTo({
      [horizontal ? 'left' : 'top']:
        horizontal && host.matches(':dir(rtl)') ? -offset : offset,
      behavior: isSmooth ? 'smooth' : 'instant',
    });
    show(row, false, hadFocus);
    cancelAnimationFrame(frame);

    if (isSmooth) {
      follow();
    }
  };

  /**
   * Waits until the smooth scroll stands still, and scrolls on to its row, or to
   * the nearest one if the user took the scroll over. At that row, the scroll
   * ends. No event tells it: Chromium fires no `scrollend` when a wheel that
   * can't scroll the container stops the scroll.
   */
  const follow = () => {
    let previous = getPosition();
    movedAt = performance.now();

    const step = (now: number) => {
      // A container that isn't drawn has no position, and is scrolled again
      // when it is drawn.
      if (!scroller.clientHeight) {
        return;
      }

      const position = getPosition();

      if (isTouched || position !== previous) {
        previous = position;
        movedAt = now;
      } else if (now - movedAt >= STILL_TIME) {
        scrollTo(target ?? Math.round(position), 'smooth');
        return;
      }

      frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
  };

  scroller.addEventListener('scroll', () => {
    // A container that isn't drawn has no position.
    if (!scroller.clientHeight) {
      return;
    }

    const position = getPosition();
    const row = horizontal ? Math.round(position) : Math.floor(position + 0.01);
    const hadFocus = hasFocus();

    // A column that leaves is inert once another is shown, so the shown one
    // takes the focus before an element is drawn again.
    if (horizontal && target === null) {
      show(row, false, hadFocus);
    }

    const hasMoved = place(position, false);

    if (!horizontal && target === null) {
      show(row, hasMoved, hadFocus);
    }
  });

  // The user's own scroll replaces the one that code started. A wheel that turns
  // downward over columns scrolls none of them, unless Shift turns it across.
  scroller.addEventListener(
    'wheel',
    ({ deltaX, shiftKey }) => {
      if (deltaX || shiftKey) {
        target = null;
        movedAt = performance.now();
      }
    },
    { passive: true },
  );
  scroller.addEventListener(
    'touchstart',
    () => {
      isTouched = true;
      target = null;
    },
    { passive: true },
  );

  const releaseTouch = ({ touches }: TouchEvent) => {
    isTouched = touches.length > 0;
  };
  scroller.addEventListener('touchend', releaseTouch);
  scroller.addEventListener('touchcancel', releaseTouch);

  return {
    get shown() {
      return shown;
    },
    has: (index) => indexes.includes(index),
    scrollTo,
    update() {
      place(target === null ? shown : getPosition(), true);
    },
  };
}
