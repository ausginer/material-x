import { useResizeObserver } from '@ydinjs/core/controllers/useResizeObserver.js';
import type { ControlledElement } from '@ydinjs/core/element.js';

export type ScrollPoolOptions = Readonly<{
  /** Whether the rows are columns, each as wide as the scroll container. */
  horizontal?: boolean;
  /** The items of a row. */
  columns?: number;
  /** The block size of a vertical row, in pixels. */
  rowSize?: number;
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
 * Makes `scroller` scroll over any number of items with the few elements of
 * `items`, which move to where the user looks. The sheet places an item by its
 * `--_row` and `--_column`, and sizes the content by the container's `--_rows`.
 *
 * A horizontal container snaps to a row that has an element. During a scroll
 * that code started, it has the class `free`, which turns the snapping off:
 * the row that several quick steps scroll to may have no element yet, and the
 * container would snap to a row before it. A new size of the container shows
 * that scroll's row at once, and a new width the shown row in any other case.
 */
export function useScrollPool(
  host: ControlledElement,
  scroller: HTMLElement,
  items: readonly HTMLElement[],
  {
    horizontal = false,
    columns = 1,
    rowSize = 0,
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

  const getRowSize = () => (horizontal ? scroller.clientWidth : rowSize);
  const getPosition = () =>
    Math.abs(horizontal ? scroller.scrollLeft : scroller.scrollTop) /
    (getRowSize() || 1);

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

    const offset = row * getRowSize();

    scroller.scrollTo({
      [horizontal ? 'left' : 'top']:
        horizontal && host.matches(':dir(rtl)') ? -offset : offset,
      behavior: isSmooth ? 'smooth' : 'instant',
    });
    show(row, false, hadFocus);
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

  scroller.addEventListener('scrollend', () => {
    if (!scroller.classList.contains('free')) {
      return;
    }

    const position = getPosition();

    if (target !== null && Math.abs(position - target) < 0.02) {
      target = null;
      scroller.classList.remove('free');
    } else {
      // The user took the scroll over, or something else ended it.
      scrollTo(target ?? Math.round(position), 'smooth');
    }
  });

  // The user's own scroll replaces the one that code started.
  const release = () => {
    target = null;
  };

  // A new width moves every column, and the scroll position stays in pixels. A
  // smooth scroll goes on to the old place of its row, and Firefox can snap to
  // another row. A new height alone moves no column, so the user's own scroll
  // goes on. The observer runs before the new size is painted.
  if (horizontal) {
    /** The width of a row when the container was last drawn. */
    let width = 0;

    useResizeObserver(
      host,
      () => {
        const size = getRowSize();

        // A container that isn't drawn has no place for a row, and the caller
        // may have no rows yet.
        if (!size) {
          return;
        }

        if (size !== width || target !== null) {
          scrollTo(target ?? shown, 'instant');
        }

        width = size;
      },
      {},
      [scroller],
    );
  }

  scroller.addEventListener('wheel', release, { passive: true });
  scroller.addEventListener('touchstart', release, { passive: true });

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
