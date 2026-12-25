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
 * How long a field stands still after a wheel before it goes to a number, and
 * before its movement has ended. An engine can end the scroll after each notch
 * of a wheel, and WebKit can drop a smooth scroll that replaces another one,
 * with no `scrollend`.
 */
const REST_MS = 200;

/**
 * A field of `goesOnAfterWheel` goes on to the next number when the glide of a
 * notch has slowed down to `GLIDE_END` pixels in one scroll event. An engine can
 * drop the glide, and a quick swipe on a trackpad has steps of more than a row
 * and no glide, so without one the field goes on when it has stood still for
 * `GLIDE_MS`.
 */
const GLIDE_END = 6;
const GLIDE_MS = 50;

/**
 * The fields that go on after a notch of a wheel: to the next number in the
 * wheel's direction, without a stop and never back. The prototype's story is
 * the only place that adds one.
 */
export const goesOnAfterWheel: WeakSet<HTMLElement> =
  new WeakSet<HTMLElement>();

/**
 * The most rows that the scroll container has a place for. An engine limits how
 * high a box can be, and a list that loops has no height of its own.
 */
const MAX_PLACES = 20_000;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function modulo(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

/**
 * A native scroll container that chooses one row of a list. It is as high as
 * the list, and each row has its own place in it. The container's children are
 * given to the rows around the middle as it scrolls, and a row keeps its child
 * for as long as it can be seen, so a size that is in transition goes on.
 *
 * The user's own scrolling chooses the row in the middle, and when it has ended
 * the field goes to the nearest row. A key, a press and an assistive
 * technology's adjustment choose their row at once, and the scrolling only shows
 * it.
 */
export function useScrolling(
  host: ControlledElement,
  { scroller, target, control }: ScrollingElements,
  { input, change }: ScrollingCallbacks,
): Scrolling {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  const cells = scroller.children as HTMLCollectionOf<HTMLElement>;
  /** How many rows are drawn on each side of the middle. */
  const reach = (cells.length - 1) / 2;
  /** The place that each cell draws. */
  const drawn: number[] = [];
  let rows: Rows = { count: 1, isLooping: false, text: () => '' };
  let index = 0;
  // How many places there are, and the index that the first one has.
  let places = 1;
  let base = 0;
  // The place in the middle, and the one where the last movement ended. The
  // event of a wheel can come after its scroll has begun, so the place at the
  // event is too late.
  let middle = 0;
  let rested = 0;
  // The place that the first cell draws, give or take a number of all cells.
  let origin = 0;
  // The place that the field scrolls to by itself, or null.
  let destination: number | null = null;
  // Whether the scroll position is the field's. It isn't without a box, and it
  // is lost when the element moves in the document.
  let isPlaced = false;
  let isMoved = false;
  let isTouched = false;
  let isWheeled = false;
  // Where the last wheel went: 1 is towards the end of the list.
  let direction = 0;
  // In a field that goes on after a wheel: the scroll position that the notches
  // of this movement ask for, or null, and whether the last one was a row or
  // more. An engine can drop a glide, and the position asked for stays.
  let asked: number | null = null;
  let isGoingOn = false;
  // The scroll position at the last event, and how far it was from the one
  // before. A wheel sets the second to 0, because a glide starts slowly too.
  let top = 0;
  let moved = 0;
  let rest: ReturnType<typeof setTimeout> | undefined;
  let chosen: HTMLElement | undefined;

  const indexAt = (place: number) =>
    rows.isLooping ? modulo(base + place, rows.count) : base + place;
  const rowHeight = () => chosen!.offsetHeight;
  /** The place at a distance from the middle of the scroll container. */
  const placeAt = (distance: number) =>
    clamp(
      Math.round((scroller.scrollTop + distance) / rowHeight()),
      0,
      places - 1,
    );

  /** Gives the cells to the rows around the place in the middle. */
  const draw = () => {
    for (let place = middle - reach; place <= middle + reach; place += 1) {
      const at = modulo(place - origin, cells.length);

      if (drawn[at] !== place) {
        const cell = cells[at]!;
        drawn[at] = place;
        cell.hidden = place < 0 || place >= places;
        cell.dataset['text'] = cell.hidden ? '' : rows.text(indexAt(place));
        cell.style.translate = `0 calc(${place} * var(--_row-height))`;
      }
    }

    const next = cells[modulo(middle - origin, cells.length)]!;

    if (next !== chosen) {
      chosen?.classList.remove('chosen');
      chosen = next;
      chosen.classList.add('chosen');
    }
  };
  const scrollTo = (place: number, behavior: ScrollBehavior) => {
    scroller.scrollTo({ top: place * rowHeight(), behavior });
  };
  /** Whether a place isn't in the middle. An engine can round the position. */
  const isOff = (place: number) =>
    Math.abs(scroller.scrollTop - place * rowHeight()) >= 1;
  const stopWaiting = () => {
    clearTimeout(rest);
    rest = undefined;
  };
  const forgetNotches = () => {
    asked = null;
    isGoingOn = false;
  };
  /**
   * Puts the row at `next` in the middle at once, as far from both ends of the
   * container as the list allows. The cell in the middle stays there.
   */
  const place = (next: number) => {
    const half = MAX_PLACES / 2;
    const previous = middle;
    places = rows.isLooping ? MAX_PLACES : Math.min(rows.count, MAX_PLACES);
    base = rows.isLooping
      ? next - half
      : clamp(next - half, 0, rows.count - places);
    middle = next - base;
    rested = middle;
    origin += middle - previous;
    destination = null;
    isPlaced = true;
    stopWaiting();
    forgetNotches();

    scroller.style.setProperty('--_places', String(places));
    drawn.length = 0;
    draw();
    scrollTo(middle, 'instant');
  };
  /** Shows a choice that isn't the user's, at its full size at once. */
  const present = () => {
    place(index);

    for (const animation of scroller.getAnimations({ subtree: true })) {
      animation.finish();
    }
  };
  const take = (next: number) => {
    if (next !== index) {
      index = next;
      isMoved = true;
      input(index);
    }
  };
  const report = () => {
    if (isMoved) {
      isMoved = false;
      change();
    }
  };
  /** Waits until the field stands still, and ends the movement. */
  const wait = () => {
    stopWaiting();
    const time = isGoingOn ? GLIDE_MS : REST_MS;
    rest = setTimeout(() => {
      rest = undefined;

      if (!isPlaced || isTouched) {
        return;
      }

      if (destination === null && (isGoingOn || isOff(placeAt(0)))) {
        settle();
        return;
      }

      // The scroll to the destination was dropped, or the container's end is
      // near and the list's may not be.
      if (
        (destination !== null && isOff(destination)) ||
        (places === MAX_PLACES &&
          Math.abs(middle - MAX_PLACES / 2) > MAX_PLACES / 4)
      ) {
        place(index);
      }

      destination = null;
      rested = middle;
      forgetNotches();
      report();
    }, time);
  };
  /** Scrolls to a place and chooses its row. */
  const travel = (next: number) => {
    destination = next;
    forgetNotches();
    take(indexAt(next));

    // A listener can write another choice, which the field then shows.
    if (destination === next) {
      wait();
      scrollTo(next, REDUCED_MOTION.matches ? 'instant' : 'smooth');
    }
  };
  /**
   * Goes to the nearest row, and after a wheel one row at least. A field that
   * goes on after a wheel goes to the first row that isn't before the position
   * asked for. An engine can round that position by a pixel.
   */
  const settle = () => {
    if (isGoingOn) {
      travel(
        direction > 0
          ? Math.ceil((asked! - 1) / rowHeight())
          : Math.floor((asked! + 1) / rowHeight()),
      );
      return;
    }

    const nearest = placeAt(0);

    travel(
      isWheeled && nearest === rested
        ? clamp(nearest + direction, 0, places - 1)
        : nearest,
    );
  };
  /** The place that the next step starts from. */
  const current = () => destination ?? placeAt(0);
  /** Goes `delta` rows further for the user. */
  const go = (delta: number) => {
    if (!delta) {
      return;
    }

    let next = current() + delta;
    const way = next - middle;

    if (Math.abs(way) > reach) {
      // Farther than the cells reach: the field scrolls the last part of the
      // way.
      const last = clamp(way, -reach, reach);
      place(indexAt(next - last));
      next = middle + last;
    }

    travel(next);
    report();
  };
  /** Stops where it is when the field was scrolling by itself. */
  const stop = () => {
    if (destination !== null) {
      destination = null;
      scroller.scrollTo({ top: scroller.scrollTop, behavior: 'instant' });
    }
  };

  useConnected(host, () => {
    isPlaced = false;
  });
  // The observer runs after each connection, when the field gets a box or loses
  // it, and when its size changes. The position holds for each height.
  useResizeObserver(
    host,
    () => {
      if (!scroller.clientHeight) {
        isPlaced = false;
        report();
      } else if (!isPlaced) {
        present();
        report();
      }
    },
    {},
    [scroller],
  );

  scroller.addEventListener('scroll', () => {
    // The event of a position that isn't the field's.
    if (!isPlaced || !scroller.clientHeight) {
      return;
    }

    const before = moved;
    moved = Math.abs(scroller.scrollTop - top);
    top = scroller.scrollTop;
    middle = placeAt(0);
    draw();
    wait();

    if (destination === null) {
      take(indexAt(middle));

      // The glide of the notch is about to end, and the field goes on at once.
      if (
        isGoingOn &&
        moved <= GLIDE_END &&
        (moved < before || Math.abs(top - asked!) < 2)
      ) {
        settle();
      }
    }
  });
  scroller.addEventListener('scrollend', () => {
    // A finger has left. A wheel may go on.
    if (
      isPlaced &&
      !isTouched &&
      !isWheeled &&
      destination === null &&
      isOff(placeAt(0))
    ) {
      settle();
    }
  });

  // From here the scrolling is the user's again.
  scroller.addEventListener(
    'wheel',
    ({ ctrlKey, deltaY }) => {
      // With the control key, the wheel zooms the page.
      if (goesOnAfterWheel.has(host) && !ctrlKey) {
        const height = rowHeight();
        // A fling that is still under way has no row to start from.
        const isFlung =
          !isWheeled && destination === null && rest !== undefined;
        asked = clamp(
          (asked ??
            (isFlung ? scroller.scrollTop : (destination ?? rested) * height)) +
            deltaY,
          0,
          (places - 1) * height,
        );
        isGoingOn = Math.abs(deltaY) >= height;
        moved = 0;
      }

      // The movement goes on from the row that the field was going to.
      rested = destination ?? rested;
      stop();
      isWheeled = true;
      direction = Math.sign(deltaY) || direction;
      wait();
    },
    { passive: true },
  );
  scroller.addEventListener(
    'touchstart',
    () => {
      isTouched = true;
      isWheeled = false;
      forgetNotches();
      stop();
      stopWaiting();
    },
    { passive: true },
  );

  const release = ({ targetTouches }: TouchEvent) => {
    isTouched = targetTouches.length > 0;
    wait();
  };
  scroller.addEventListener('touchend', release);
  scroller.addEventListener('touchcancel', release);

  for (const area of [scroller, target]) {
    // The control has the focus and the keys, and not the scroll container.
    area.addEventListener('mousedown', (event) => {
      event.preventDefault();
      control.focus({ preventScroll: true });
    });
    area.addEventListener('click', ({ clientY }) => {
      const { top, height } = scroller.getBoundingClientRect();
      go(placeAt(clientY - top - height / 2) - current());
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
          present();
        }
      }
    },
    move(delta) {
      const at = indexAt(current());

      go(rows.isLooping ? delta : clamp(at + delta, 0, rows.count - 1) - at);
    },
    goTo(next) {
      go(next - indexAt(current()));
    },
  };
}
