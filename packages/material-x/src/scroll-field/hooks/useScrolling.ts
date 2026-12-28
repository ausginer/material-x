import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { useResizeObserver } from '@ydinjs/core/controllers/useResizeObserver.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import { createCells, modulo, type Rows } from '../rows.ts';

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

/** What the wheel asked for since the field last went to a row or rested. */
type Turn = Readonly<{
  /** The place where the turn began. */
  start: number;
  /** The scroll position that its steps ask for together. */
  asked: number;
  /** The pixels of its last step, negative towards the start of the list. */
  delta: number;
  /** Whether the browser may still be on the field's own way. */
  isOnOwnWay: boolean;
}>;

const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');

/**
 * How long the field stands still before its movement has ended, and before it
 * goes to a row where no other sign says that the user's scrolling is over. An
 * engine can end the scroll after each step of a wheel, and WebKit can drop a
 * smooth scroll that replaces another one, with no `scrollend`.
 */
const REST_MS = 200;

/**
 * A scroll that was faster than this at its last event, in pixels per
 * millisecond, hasn't run out: something stopped it. Firefox doesn't give the
 * page a finger that lands in a fast fling, and ends the scroll.
 */
const RUN_OUT_SPEED = 1;

/**
 * The longest time between two scroll events of one movement, for its speed. A
 * leap after a rest would otherwise be a slow scroll.
 */
const FRAME_MS = 17;

/** The glide of a notch is about to end at this many pixels in one event. */
const GLIDE_END = 6;

/**
 * The most rows that the scroll container has a place for. An engine limits how
 * high a box can be, and a list that loops has no height of its own.
 */
const MAX_PLACES = 20_000;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * A native scroll container that chooses one row of a list. It is as high as
 * the list, and each row has its own place in it.
 *
 * The user's scrolling chooses the row in the middle, and when it has ended the
 * field goes to a row by itself. A key, a press and an assistive technology's
 * adjustment choose their row at once, and the scrolling only shows it.
 */
export function useScrolling(
  host: ControlledElement,
  { scroller, target, control }: ScrollingElements,
  { input, change }: ScrollingCallbacks,
): Scrolling {
  let rows: Rows = { count: 1, isLooping: false, text: () => '' };
  let index = 0;
  // How many places there are, and the index that the first one has.
  let places = 1;
  let base = 0;
  // The place in the middle, and the one where the last movement ended.
  let middle = 0;
  let rested = 0;
  // The place that the field scrolls to by itself, or null while a scroll is
  // the user's, and how near to it the scroll position has come.
  let destination: number | null = null;
  let nearest = 0;
  let turn: Turn | undefined;
  // Whether the scroll position is the field's. It isn't without a box, and it
  // is lost when the element moves in the document.
  let isPlaced = false;
  let isTouched = false;
  // Whether an `input` waits for its `change`.
  let isMoved = false;
  // The scroll position, the time and the way of the last scroll event.
  let top = 0;
  let time = 0;
  let way = 0;
  let speed = 0;
  let rest: ReturnType<typeof setTimeout> | undefined;

  const indexAt = (place: number) =>
    rows.isLooping ? modulo(base + place, rows.count) : base + place;
  const { reach, rowHeight, draw, redraw } = createCells(scroller, (place) =>
    place < 0 || place >= places ? null : rows.text(indexAt(place)),
  );
  const hasPosition = () => isPlaced && scroller.clientHeight > 0;
  /** The place at a distance from the middle of the scroll container. */
  const placeAt = (distance: number) =>
    clamp(
      Math.round((scroller.scrollTop + distance) / rowHeight()),
      0,
      places - 1,
    );
  const distanceTo = (place: number) =>
    Math.abs(scroller.scrollTop - place * rowHeight());
  const scrollTo = (place: number, behavior: ScrollBehavior) => {
    scroller.scrollTo({ top: place * rowHeight(), behavior });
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

  /**
   * Draws the rows around the one at an index, whose place is as far from both
   * ends of the container as the list allows. It needs no box, so a field that
   * is prerendered in a hidden part of a page has its rows too.
   */
  const lay = (at: number) => {
    const half = MAX_PLACES / 2;
    places = rows.isLooping ? MAX_PLACES : Math.min(rows.count, MAX_PLACES);
    base = rows.isLooping
      ? at - half
      : clamp(at - half, 0, rows.count - places);
    middle = at - base;

    scroller.style.setProperty('--_places', String(places));
    scroller.style.setProperty('--_middle', String(middle));
    redraw(middle);
  };
  /** Puts the row at an index in the middle at once. */
  const place = (at: number) => {
    lay(at);
    rested = middle;
    destination = null;
    turn = undefined;
    isPlaced = true;
    clearTimeout(rest);
    scrollTo(middle, 'instant');
    top = scroller.scrollTop;
  };
  /** Shows a choice that isn't the user's, at its full size at once. */
  const present = () => {
    place(index);

    for (const animation of scroller.getAnimations({ subtree: true })) {
      animation.finish();
    }
  };

  /** Scrolls to a place and chooses its row. */
  const travel = (next: number) => {
    destination = next;
    nearest = distanceTo(next);
    turn = undefined;
    take(indexAt(next));

    // A listener can write another choice, which the field then shows.
    if (destination === next) {
      wait();
      scrollTo(next, REDUCED_MOTION.matches ? 'instant' : 'smooth');
    }
  };
  /** Whether the last step asked for a row or more, as a notch does. */
  const isNotch = ({ delta }: Turn) => Math.abs(delta) >= rowHeight();
  /** Whether the last scroll event is a notch that the browser didn't glide. */
  const isLeap = (current: Turn) =>
    isNotch(current) && way >= Math.abs(current.delta) - 1;
  /**
   * Whether the last scroll event is the glide of a notch, less than a row from
   * the place that the notches asked for. The field's own way, which a notch can
   * interrupt, ends a row or more before that place.
   */
  const isGlideNearEnd = (current: Turn) =>
    isNotch(current) &&
    !isLeap(current) &&
    Math.abs(top - current.asked) < rowHeight();
  /** The place that the user's scrolling ends at. */
  const aim = () => {
    const closest = placeAt(0);

    if (!turn) {
      return closest;
    }

    const { start, asked, delta } = turn;

    if (isNotch(turn)) {
      // The first row that isn't before the position asked for, nor behind the
      // one that is reached. An engine can round either by a pixel.
      const next =
        delta > 0
          ? Math.ceil((Math.max(asked, scroller.scrollTop) - 1) / rowHeight())
          : Math.floor((Math.min(asked, scroller.scrollTop) + 1) / rowHeight());

      return clamp(next, 0, places - 1);
    }

    // No step is without an effect.
    return closest === start
      ? clamp(start + Math.sign(delta), 0, places - 1)
      : closest;
  };
  /** Goes to a row, or ends the movement on the one in the middle. */
  const end = () => {
    if (!hasPosition() || isTouched) {
      return;
    }

    if (destination === null) {
      const next = aim();

      if (next !== middle || distanceTo(next) >= 1) {
        travel(next);
        return;
      }
    }

    // The scroll to the destination was dropped, or the container's end is
    // near and the list's may not be.
    if (
      (destination !== null && distanceTo(destination) >= 1) ||
      (places === MAX_PLACES &&
        Math.abs(middle - MAX_PLACES / 2) > MAX_PLACES / 4)
    ) {
      place(index);
    }

    destination = null;
    turn = undefined;
    rested = middle;
    report();
  };
  const wait = () => {
    clearTimeout(rest);
    rest = setTimeout(end, REST_MS);
  };

  /** The place that the next step starts from. */
  const current = () => destination ?? placeAt(0);
  /** Goes `delta` rows further for the user. */
  const go = (delta: number) => {
    if (!delta) {
      return;
    }

    let next = current() + delta;
    const last = clamp(next - middle, -reach, reach);

    if (last !== next - middle) {
      // Farther than the cells reach: the field scrolls the last part of the
      // way.
      place(indexAt(next - last));
      next = middle + last;
    }

    travel(next);
    report();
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
    if (!hasPosition()) {
      return;
    }

    const now = performance.now();
    const previous = way;
    way = Math.abs(scroller.scrollTop - top);
    speed = way / clamp(now - time, 1, FRAME_MS);
    top = scroller.scrollTop;
    time = now;
    middle = placeAt(0);
    draw(middle);
    wait();

    if (destination !== null) {
      const left = distanceTo(destination);
      nearest = Math.min(nearest, left);

      if (left - nearest < rowHeight() / 2) {
        return;
      }

      // The position leaves the field's way, so the scroll is the user's,
      // whether or not the engine tells of a finger or a wheel. A smooth scroll
      // that replaces one the other way goes on for a few pixels first.
      rested = destination;
      destination = null;
    }

    // Chromium goes on with the field's own way after such a step, and back to
    // it. A scroll of the field's ends that way. It would also end a glide.
    if (turn?.isOnOwnWay && isLeap(turn)) {
      turn = { ...turn, isOnOwnWay: false };
      scroller.scrollTo({ top, behavior: 'instant' });
    }

    take(indexAt(middle));

    // The glide slows down, or has reached its place, also with a large step
    // when the frames are late. The field goes on without a stop.
    if (
      turn &&
      isGlideNearEnd(turn) &&
      (Math.abs(top - turn.asked) < 2 || (way <= GLIDE_END && way < previous))
    ) {
      travel(aim());
    }
  });
  scroller.addEventListener('scrollend', () => {
    if (!hasPosition() || isTouched || destination !== null) {
      return;
    }

    if (turn) {
      // A notch without a glide, and a smaller step, can have another one after
      // it, and the field waits. At the end of the field's own way, the glide
      // of the notch that interrupted it is still to come.
      if (isGlideNearEnd(turn)) {
        travel(aim());
      }
    } else if (speed <= RUN_OUT_SPEED && distanceTo(placeAt(0)) >= 1) {
      travel(placeAt(0));
    }
  });

  scroller.addEventListener(
    'wheel',
    ({ ctrlKey, deltaY }) => {
      // With the control key, the wheel zooms the page.
      if (ctrlKey || !deltaY) {
        return;
      }

      const height = rowHeight();
      let start = turn?.start ?? destination ?? rested;
      let from = turn?.asked ?? start * height;

      // The event can come after its scroll has begun, so the turn starts at
      // the row, and at the position only when another scroll has gone on.
      if (
        !turn &&
        destination === null &&
        distanceTo(start) > Math.abs(deltaY)
      ) {
        start = placeAt(0);
        from = scroller.scrollTop;
      }

      turn = {
        start,
        asked: clamp(from + deltaY, 0, (places - 1) * height),
        delta: deltaY,
        isOnOwnWay: destination !== null || turn?.isOnOwnWay === true,
      };
      // The wheel takes over from the field's own way. A scroll to end that way
      // makes Firefox drop the glide.
      destination = null;
      // A glide starts slowly too.
      way = 0;
      wait();
    },
    { passive: true },
  );
  scroller.addEventListener(
    'touchstart',
    () => {
      isTouched = true;
      turn = undefined;
      clearTimeout(rest);

      if (destination !== null) {
        destination = null;
        scroller.scrollTo({ top: scroller.scrollTop, behavior: 'instant' });
      }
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
      const box = scroller.getBoundingClientRect();
      go(placeAt(clientY - box.top - box.height / 2) - current());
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
        } else {
          lay(index);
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
