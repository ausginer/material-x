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
   * smooth one draws rows only on its way, so the row may have no element when
   * it returns. Ask `has` first when the row needs one at once.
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

/** How far from its place a row counts as being in it, in pixels. */
const TOLERANCE = 0.5;

/**
 * Makes `scroller` scroll over any number of items with the few elements of
 * `items`, which move to where the user looks. The sheet places an item by its
 * `--_row` and `--_column`, and sizes the content by the container's `--_rows`.
 *
 * The place of a row depends on its index alone, so a new size of the container
 * moves no row and changes no scroll. A container that is drawn again, after a
 * view or the page hid it, gets its row placed again.
 *
 * A horizontal container keeps its row when the direction changes: a browser
 * then counts the scroll position from the other side, and can't keep it.
 *
 * A horizontal container snaps to a row that has an element, and one rule ends
 * its every scroll, whoever started it and whatever stopped it: rows that stand
 * still off a row's place go on to one. From a scroll that code started until
 * the rows stand still at their place, the container has the class `free`,
 * which turns the snapping off: the row that several quick steps scroll to may
 * have no element yet, and the container would snap to a row before it.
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
  /** The scroll position that the elements are placed for, in rows. */
  let placed = 0;
  /**
   * The row that code named last, until the rows stand still at it or the user
   * scrolls them. A jump keeps it too, because a browser that still ends an
   * earlier scroll moves the rows once more after the jump.
   */
  let target: number | null = null;
  /** Where the rows stood when they were last sent on to a row. */
  let sentFrom = NaN;
  /** Ends the time of standing still. */
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** Whether a finger is on the container. */
  let isTouched = false;
  /** Whether the container is drawn, and its row placed since then. */
  let isDrawn = false;
  /**
   * Whether the container had the focus when its elements were drawn for a
   * place that isn't the target's, which can take the focus away.
   */
  let isFocusLost = false;
  /**
   * Whether the columns have come to rest at the shown one, and since then
   * nothing is known to scroll them.
   */
  let isResting = false;
  /** Whether the scroll that is under way started from right to left. */
  let isRTL = false;

  const isRightToLeft = () => host.matches(':dir(rtl)');

  const getPosition = () =>
    Math.abs(horizontal ? scroller.scrollLeft : scroller.scrollTop) / rowSize;

  const place = (position: number, isForced: boolean) => {
    placed = position;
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

  const moveTo = (row: number, behavior: 'instant' | 'smooth') => {
    const offset = row * rowSize;
    isRTL = horizontal && isRightToLeft();

    scroller.scrollTo({
      [horizontal ? 'left' : 'top']: isRTL ? -offset : offset,
      behavior,
    });
  };

  const scrollTo = (row: number, behavior: 'instant' | 'smooth') => {
    const isSmooth = behavior === 'smooth' && !REDUCED_MOTION.matches;
    const hadFocus = hasFocus();

    if (horizontal) {
      target = row;
      isResting = false;
      scroller.classList.add('free');
    }

    if (!isSmooth) {
      place(row, false);
    }

    moveTo(row, isSmooth ? 'smooth' : 'instant');
    show(row, false, hadFocus);
    watch();
  };

  /** A scroll that code didn't start begins. */
  const leaveRest = () => {
    if (isResting) {
      isResting = false;
      isRTL = isRightToLeft();
    }
  };

  /** Starts the time of standing still again. The rows of a list can stop anywhere. */
  const watch = () => {
    if (horizontal) {
      clearTimeout(timer);
      timer = setTimeout(settle, STILL_TIME);
    }
  };

  /**
   * The rows have stood still. Off its place, the row that code named, or else
   * the nearest one, is scrolled to. No event tells that a scroll has ended:
   * Chromium fires no `scrollend` when a wheel that can't scroll the container
   * stops the scroll.
   */
  const settle = () => {
    // The end of the touch starts the time again, and so does the next drawing
    // of a container that isn't drawn.
    if (isTouched || !isDrawn) {
      return;
    }

    // What `content-visibility` hides has no position either, and neither an
    // event nor the observer tells when it is back.
    if (!scroller.clientHeight) {
      watch();
      return;
    }

    const position = getPosition();
    const row = target ?? Math.round(position);
    const distance = Math.abs(position - row);

    // A browser can't reach each place exactly, as at some page zooms. Rows that
    // didn't move when they were sent on are as near as they get.
    if (distance * rowSize > TOLERANCE && position !== sentFrom) {
      sentFrom = position;
      // Only the rows beside the present place have an element.
      scrollTo(row, distance < 2 ? 'smooth' : 'instant');
      return;
    }

    target = null;
    isResting = true;
    scroller.classList.remove('free');

    if (isFocusLost) {
      isFocusLost = false;

      // The user may have moved the focus meanwhile.
      if (!host.shadowRoot!.activeElement) {
        onShow(shown, true);
      }
    }
  };

  // A browser can forget the scroll position of what isn't drawn, and code can
  // name a row meanwhile. The observer looks only at whether there is a size,
  // and a new size places nothing.
  new ResizeObserver(() => {
    const wasDrawn = isDrawn;
    isDrawn = scroller.clientHeight > 0;

    if (isDrawn && !wasDrawn) {
      const position = horizontal ? (target ?? shown) : placed;
      place(position, false);
      moveTo(position, 'instant');
      watch();
    }
  }).observe(scroller);

  scroller.addEventListener('scroll', () => {
    // A container that isn't drawn has no position, and the one that a browser
    // gives it when it is drawn again isn't a scroll's.
    if (!isDrawn || !scroller.clientHeight) {
      return;
    }

    watch();
    sentFrom = NaN;
    const position = getPosition();

    if (isResting) {
      const distance = Math.abs(position - shown);

      // No wheel and no finger moved the columns this far, so the browser lost
      // their place, as when the page changes the direction, also when it
      // changes it back in the same task. A scroll that starts in smaller steps
      // is the user's, such as one by an assistive technology.
      if (distance > 0.5) {
        moveTo(shown, 'instant');
        return;
      }

      if (distance * rowSize > TOLERANCE) {
        leaveRest();
      }
    } else if (horizontal && isRTL !== isRightToLeft()) {
      // The direction changed during the scroll, which ends here.
      scrollTo(target ?? shown, 'instant');
      return;
    }

    const row = horizontal ? Math.round(position) : Math.floor(position + 0.01);
    const hadFocus = hasFocus();

    // A column that leaves is inert once another is shown, so the shown one
    // takes the focus before an element is drawn again.
    if (horizontal && target === null) {
      placed = position;
      show(row, false, hadFocus);
    }

    const hasMoved = place(position, false);

    if (!horizontal) {
      show(row, hasMoved, hadFocus);
    } else if (target !== null && hasMoved && hadFocus) {
      isFocusLost = true;
    }
  });

  // The user's own scroll replaces the one that code started. A wheel that turns
  // downward over columns scrolls none of them, unless Shift turns it across.
  scroller.addEventListener(
    'wheel',
    ({ deltaX, shiftKey }) => {
      if (deltaX || shiftKey) {
        target = null;
        leaveRest();
        watch();
      }
    },
    { passive: true },
  );
  scroller.addEventListener(
    'touchstart',
    () => {
      isTouched = true;
      target = null;
      leaveRest();
    },
    { passive: true },
  );

  const releaseTouch = ({ touches }: TouchEvent) => {
    // A finger elsewhere on the screen holds no rows.
    isTouched = [...touches].some(({ target: touched }) =>
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a finger is on a node
      scroller.contains(touched as Node),
    );
    watch();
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
      place(placed, true);
    },
  };
}
