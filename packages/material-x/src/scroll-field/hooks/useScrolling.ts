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
  /**
   * Draws a choice that isn't the user's scrolling. Reports nothing.
   *
   * @param isKept - Whether the choice is the same one as before, in another
   *   list. The user's movement then goes on, and otherwise it ends.
   */
  show(rows: Rows, index: number, isKept: boolean): void;
  /** Goes `delta` rows further for the user, up to the end of the list. */
  move(delta: number): void;
  /** Goes to the row at `index` for the user. */
  goTo(index: number): void;
  /**
   * Stops a movement on the row that it chose last. While the field is disabled,
   * no other is chosen.
   */
  setDisabled(isDisabled: boolean): void;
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
  /** Whether a step came during the field's own way. */
  isFromOwnWay: boolean;
  /**
   * Whether the browser can scroll farther than the steps ask for, because the
   * page can't know how far.
   */
  isLeast: boolean;
}>;

/**
 * How long the field holds a row that it has put in the middle by itself: until
 * the user's next act or the rest, or until the rest also through a key, a press
 * and a step of the wheel. After a change of the zoom, the browser adds such a
 * step to its older scroll.
 */
type Hold = 'until-act' | 'until-rest';

/**
 * The CSS zoom of an element. The DOM types don't state that an engine can lack
 * it.
 */
type Zoomed = Readonly<{ currentCSSZoom?: number }>;

const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');

/**
 * How long the field stands still before its movement has ended, and before it
 * goes to a row where no other sign says that the user's scrolling is over. An
 * engine can end the scroll after each step of a wheel, and WebKit can drop a
 * smooth scroll that replaces another one, with no `scrollend`.
 */
const REST_MS = 200;

/**
 * The last part of `REST_MS`, which has a timer of its own. After the page was
 * blocked, a timer that is due runs before the scrolls and the steps that wait
 * for the page, so a single timer would take the pause for a rest. This part is
 * long enough for them to come first, which takes up to two frames.
 */
const REST_END_MS = 50;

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

/**
 * The box whose size changes with a CSS `zoom` too. WebKit doesn't have it, and
 * keeps the scroll position through such a change.
 */
const OBSERVED_BOX: ResizeObserverBoxOptions =
  'devicePixelContentBoxSize' in ResizeObserverEntry.prototype
    ? 'device-pixel-content-box'
    : 'content-box';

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
  // The place in the middle, the one of the chosen row, which is ahead of it on
  // the field's own way, and the one where the last movement ended.
  let middle = 0;
  let chosen = 0;
  let rested = 0;
  // The place that the field scrolls to by itself, or null while a scroll is
  // the user's, and how near to it the scroll position has come.
  let destination: number | null = null;
  let nearest = 0;
  // The direction in which the position first moves after the user chose the
  // destination while an older scroll could go on: 1 or -1, and undefined until
  // it moves. An older scroll gives it when the browser goes on with one, and
  // otherwise the scroll to the destination does. It is 0 once the position has
  // turned round, and for every other destination.
  let olderSign: number | undefined = 0;
  let turn: Turn | undefined;
  // The last event of the wheel, with what it replaced.
  let step:
    | Readonly<{
        event: WheelEvent;
        turn: Turn | undefined;
        destination: number | null;
      }>
    | undefined;
  // The zoom that the scroll position belongs to.
  let zoom = 1;
  // Set while what the browser scrolls comes from before the row in the middle
  // was put there, and chooses nothing.
  let hold: Hold | null = null;
  // What the last press was released on.
  let pressed: EventTarget | null = null;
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
  /** Whether the list has a row at a place, which the container can lack. */
  const hasRow = (place: number) =>
    rows.isLooping || (base + place >= 0 && base + place < rows.count);
  const { reach, rowHeight, placeOf, draw, redraw } = createCells(
    scroller,
    (place) => (hasRow(place) ? rows.text(indexAt(place)) : null),
  );
  const hasPosition = () => isPlaced && scroller.clientHeight > 0;
  // `?? 1` may be removed once `currentCSSZoom` is widely available. WebKit
  // doesn't have it.
  const readCSSZoom = ({ currentCSSZoom }: Zoomed = scroller) =>
    currentCSSZoom ?? 1;
  // The ratio alone tells of the page's own zoom.
  const readZoom = () => readCSSZoom() * devicePixelRatio;
  /**
   * The first place that has a row. It isn't the container's first one when the
   * list lost rows at its start during a movement.
   */
  const firstPlace = () => (rows.isLooping ? 0 : Math.max(0, -base));
  /**
   * The place that is nearest to the middle of the scroll container, among those
   * that have a row. So it can be after the scroll position, when the list lost
   * rows at its start during a movement.
   */
  const reachedPlace = () =>
    clamp(
      Math.round(scroller.scrollTop / rowHeight()),
      firstPlace(),
      places - 1,
    );
  const distanceTo = (place: number) =>
    Math.abs(scroller.scrollTop - place * rowHeight());
  const scrollTo = (place: number, behavior: ScrollBehavior) => {
    scroller.scrollTo({ top: place * rowHeight(), behavior });
  };

  /**
   * Whether the user's movement goes on: a finger is down, the field is on its
   * own way, or it hasn't stood still for long enough.
   */
  const isMoving = () =>
    isTouched || destination !== null || rest !== undefined;

  /** Chooses the row at a place for the user. */
  const take = (at: number) => {
    const next = indexAt(at);
    chosen = at;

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

  /** How many places a field at rest has for its list. */
  const countPlaces = () =>
    rows.isLooping ? MAX_PLACES : Math.min(rows.count, MAX_PLACES);
  /** Gives the row at the index `start` the first place. */
  const setBase = (start: number) => {
    base = start;
    places = rows.isLooping
      ? MAX_PLACES
      : Math.min(rows.count - base, MAX_PLACES);
    scroller.style.setProperty('--_places', String(places));
  };
  /**
   * Draws the rows around the one at an index, whose place is as far from both
   * ends of the container as the list allows. It needs no box, so a field that
   * is prerendered in a hidden part of a page has its rows too.
   */
  const lay = (at: number) => {
    const start = at - MAX_PLACES / 2;
    setBase(
      rows.isLooping ? start : clamp(start, 0, rows.count - countPlaces()),
    );
    middle = at - base;
    chosen = middle;

    scroller.style.setProperty('--_middle', String(middle));
    redraw(middle);
  };
  /**
   * Puts the row at an index in the middle at once, or `part` of a row before
   * the middle.
   */
  const place = (at: number, part = 0) => {
    lay(at);
    rested = middle;
    destination = null;
    turn = undefined;
    step = undefined;
    zoom = readZoom();
    isPlaced = true;
    clearTimeout(rest);
    scrollTo(middle + part, 'instant');
    top = scroller.scrollTop;
  };
  /**
   * Shows a choice that isn't the user's scrolling, at its full size at once,
   * and holds it. In Chromium, a script's scroll doesn't end the glide of a
   * wheel.
   */
  const present = () => {
    place(index);
    hold ??= 'until-act';
    wait();

    for (const animation of scroller.getAnimations({ subtree: true })) {
      animation.finish();
    }
  };

  /**
   * Puts the number back in the middle when the CSS zoom has changed, and tells
   * whether it did. Firefox scales the scroll position then. A movement ends on
   * the row that it has reached.
   *
   * The observer comes after the frame's other work, so each use of the scroll
   * position calls this first.
   */
  const followZoom = () => {
    if (!hasPosition() || readZoom() === zoom) {
      return false;
    }

    hold = 'until-rest';
    present();

    return true;
  };
  /**
   * Forgets the last step of the wheel if the page prevented it, which is known
   * only after the event's other listeners, and gives the field's own way back.
   *
   * Firefox can scroll by a prevented step too, up to more than a second after
   * the step before it. So a step that didn't interrupt the field's own way
   * counts until the field has stood still, and then its scroll position tells.
   */
  const dropPrevented = (isStill = false) => {
    if (
      step?.event.defaultPrevented &&
      (isStill || step.destination !== null)
    ) {
      ({ turn, destination } = step);
      step = undefined;
    }
  };

  /**
   * Scrolls to a place and chooses its row.
   *
   * @param isReplacing - Whether an older scroll can go on first, which then
   *   chooses nothing. Firefox takes its speed along into the new one.
   */
  const travel = (next: number, isReplacing = false) => {
    if (hold === 'until-rest') {
      // The older scroll would take a smooth one along.
      take(next);
      present();
      return;
    }

    hold = null;
    destination = next;
    nearest = distanceTo(next);
    olderSign = isReplacing ? undefined : 0;
    turn = undefined;
    step = undefined;

    if (isReplacing) {
      // What the older scroll has gone until now says nothing of the time after.
      top = scroller.scrollTop;
    }

    take(next);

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
   * interrupt, ends a row or more before that place. The glide of a notch that
   * asks for the least goes on past it.
   */
  const isGlideNearEnd = (current: Turn) =>
    isNotch(current) &&
    !current.isLeast &&
    !isLeap(current) &&
    Math.abs(top - current.asked) < rowHeight();
  /**
   * The place that the user's scrolling ends at. After the field has stood
   * still, that follows from where the browser scrolled to, and not from what
   * the notches asked for, unless one came during the field's own way: Firefox
   * can drop the glide of such a notch.
   */
  const aim = (isStill: boolean) => {
    const closest = reachedPlace();

    if (!turn) {
      return closest;
    }

    const { start, delta } = turn;

    if (isNotch(turn)) {
      // The first row that isn't before the position asked for, nor behind the
      // one that is reached. An engine can round either by a pixel.
      const asked =
        isStill && !turn.isFromOwnWay ? scroller.scrollTop : turn.asked;
      const next =
        delta > 0
          ? Math.ceil((Math.max(asked, scroller.scrollTop) - 1) / rowHeight())
          : Math.floor((Math.min(asked, scroller.scrollTop) + 1) / rowHeight());

      return clamp(next, firstPlace(), places - 1);
    }

    // No step that the browser scrolled by is without an effect.
    return closest === start && distanceTo(start) >= 1
      ? clamp(start + Math.sign(delta), firstPlace(), places - 1)
      : closest;
  };
  /** Goes to a row, or ends the movement on the one in the middle. */
  const end = () => {
    rest = undefined;

    if (!scroller.inert) {
      hold = null;
    }

    // A finger that stays down doesn't hold the `change` of a disabled field
    // back.
    if (!hasPosition() || (isTouched && !scroller.inert) || followZoom()) {
      return;
    }

    dropPrevented(true);

    // The older scroll turns round before it ends, so one that rests beyond the
    // destination is the user's, which the engine didn't tell of.
    if (
      destination !== null &&
      olderSign &&
      (scroller.scrollTop - destination * rowHeight()) * olderSign >= 1
    ) {
      destination = null;
      take(middle);
    }

    if (destination === null) {
      const next = aim(true);

      if (next !== middle || distanceTo(next) >= 1) {
        travel(next);
        return;
      }
    }

    // The scroll to the destination was dropped, the list changed during the
    // movement and its rows kept their places, or the container's end is near
    // and the list's may not be.
    if (
      (destination !== null && distanceTo(destination) >= 1) ||
      places !== countPlaces() ||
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
    rest = setTimeout(() => {
      rest = setTimeout(end, REST_END_MS);
    }, REST_MS - REST_END_MS);
  };

  /** The place that the next step starts from. */
  const current = () => {
    followZoom();
    dropPrevented();

    return destination ?? reachedPlace();
  };
  /** Goes `delta` rows further for the user. */
  const go = (delta: number) => {
    if (!delta) {
      return;
    }

    let next = current() + delta;
    // A finger that is down scrolls by itself, and its scroll is never an older
    // one.
    const isReplacing = !isTouched && isMoving();
    const last = clamp(next - middle, -reach, reach);

    if (last !== next - middle || next < 0 || next >= places) {
      // Farther than the cells reach, where the field scrolls the last part of
      // the way, or a row that the list got during the movement and that has no
      // place yet.
      place(indexAt(next - last), scroller.scrollTop / rowHeight() - middle);
      next = middle + last;
    }

    travel(next, isReplacing);
    report();
  };
  /** Goes `delta` rows further for the user, up to the end of the list. */
  const move = (delta: number) => {
    const at = indexAt(current());

    go(rows.isLooping ? delta : clamp(at + delta, 0, rows.count - 1) - at);
  };

  useConnected(host, () => {
    isPlaced = false;
  });
  // The observer runs after each connection, when the field gets a box or loses
  // it, and when its size or its zoom changes. The position holds for each
  // height.
  useResizeObserver(
    host,
    () => {
      if (!scroller.clientHeight) {
        isPlaced = false;
        report();
      } else if (!isPlaced) {
        present();
        report();
      } else {
        followZoom();
      }
    },
    { box: OBSERVED_BOX },
    [scroller],
  );

  scroller.addEventListener('scroll', () => {
    if (!hasPosition() || followZoom()) {
      return;
    }

    if (hold) {
      if (distanceTo(middle) >= 1) {
        scrollTo(middle, 'instant');
      }

      // The hold of a disabled field has no end, and its `change` doesn't wait
      // for a finger that goes on.
      if (!scroller.inert) {
        wait();
      }

      return;
    }

    // The event of the scroll by which the field gave its rows new places. A list
    // that changes after it changes at rest.
    if (!isMoving() && scroller.scrollTop === top) {
      return;
    }

    dropPrevented();

    const now = performance.now();
    const previous = way;
    const sign = Math.sign(scroller.scrollTop - top);
    way = Math.abs(scroller.scrollTop - top);
    speed = way / clamp(now - time, 1, FRAME_MS);
    top = scroller.scrollTop;
    time = now;
    middle = reachedPlace();
    draw(middle);
    wait();

    if (destination !== null) {
      // An event without a move says nothing of a turn.
      if (sign) {
        olderSign = (olderSign ?? sign) === sign ? sign : 0;
      }

      const left = distanceTo(destination);
      nearest = olderSign ? left : Math.min(nearest, left);

      if (left - nearest < rowHeight() / 2) {
        return;
      }

      // The position leaves the field's way, so the scroll is the user's,
      // whether or not the engine tells of a finger or a wheel.
      rested = destination;
      destination = null;
    }

    // Chromium goes on with the field's own way after such a step, and back to
    // it. A scroll of the field's ends that way. It would also end a glide.
    if (turn?.isOnOwnWay && isLeap(turn)) {
      turn = { ...turn, isOnOwnWay: false };
      scroller.scrollTo({ top, behavior: 'instant' });
    }

    take(middle);

    // The list begins here, and the container goes on.
    if (scroller.scrollTop < firstPlace() * rowHeight() - 1) {
      present();
      return;
    }

    // The glide slows down, or has reached its place, also with a large step
    // when the frames are late. The field goes on without a stop.
    if (
      turn &&
      isGlideNearEnd(turn) &&
      (Math.abs(top - turn.asked) < 2 || (way <= GLIDE_END && way < previous))
    ) {
      travel(aim(false));
    }
  });
  scroller.addEventListener('scrollend', () => {
    dropPrevented();

    if (!hasPosition() || followZoom() || isTouched || destination !== null) {
      return;
    }

    if (turn) {
      // A notch without a glide, and a smaller step, can have another one after
      // it, and the field waits. At the end of the field's own way, the glide
      // of the notch that interrupted it is still to come.
      if (isGlideNearEnd(turn)) {
        travel(aim(false));
      }
    } else if (speed <= RUN_OUT_SPEED && distanceTo(reachedPlace()) >= 1) {
      travel(reachedPlace());
    }
  });

  scroller.addEventListener(
    'wheel',
    (event) => {
      // With the control key, the wheel zooms the page. With Shift, it scrolls
      // sideways, and where it doesn't the field follows the scroll itself.
      if (
        event.ctrlKey ||
        event.shiftKey ||
        !event.deltaY ||
        hold === 'until-rest'
      ) {
        return;
      }

      hold = null;
      dropPrevented();
      step = { event, turn, destination };

      const height = rowHeight();
      // Firefox multiplies the pixels by the CSS zoom and Chromium doesn't, so
      // this is the least that they scroll by. Firefox gives lines after a
      // listener has read `deltaMode` before `deltaY`, and only for a notch.
      const cssZoom = readCSSZoom();
      const delta = event.deltaMode
        ? Math.sign(event.deltaY) * height
        : event.deltaY / Math.max(1, cssZoom);
      let start = turn?.start ?? destination ?? rested;
      let from = turn?.asked ?? start * height;

      // The event can come after its scroll has begun, so the turn starts at
      // the row, and at the position only when another scroll has gone on.
      if (
        !turn &&
        destination === null &&
        distanceTo(start) > Math.abs(delta)
      ) {
        start = reachedPlace();
        from = scroller.scrollTop;
      }

      turn = {
        start,
        asked: clamp(from + delta, 0, (places - 1) * height),
        delta,
        isOnOwnWay: destination !== null || turn?.isOnOwnWay === true,
        isFromOwnWay: destination !== null || turn?.isFromOwnWay === true,
        isLeast:
          cssZoom !== 1 || event.deltaMode !== 0 || turn?.isLeast === true,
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
      dropPrevented();
      hold = null;
      isTouched = true;
      turn = undefined;
      step = undefined;
      clearTimeout(rest);

      if (destination !== null) {
        destination = null;
        scroller.scrollTo({ top: scroller.scrollTop, behavior: 'instant' });
      }
    },
    { passive: true },
  );

  scroller.addEventListener(
    'touchmove',
    () => {
      // Each move is an act of the user, also when the finger came down before
      // the page's write.
      if (hold === 'until-act') {
        hold = null;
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
  }

  // The rows can move during a press, whose `click` then has the scroll
  // container as its target.
  scroller.addEventListener('mouseup', (event) => {
    pressed = event.target;
  });
  scroller.addEventListener('click', () => {
    const from = current();
    const next = placeOf(pressed);

    if (next !== undefined) {
      go(next - from);
    }
  });
  target.addEventListener('click', ({ offsetY }) => {
    const from = current();
    // The area begins at the middle of the field, and its pseudo-element reaches
    // the other way. A zoom scales `offsetY` and doesn't change its sign.
    const edge = Math.sign(offsetY || 1) * (scroller.clientHeight / 2 - 1);
    move(Math.round((scroller.scrollTop + edge) / rowHeight()) - from);
  });

  return {
    show(nextRows, nextIndex, isKept) {
      // A page may write back the choice that it was just told, which must not
      // stop the scrolling.
      if (nextIndex === index && nextRows === rows) {
        return;
      }

      rows = nextRows;
      index = nextIndex;
      isMoved &&= isKept;

      if (isKept && isPlaced && !hold && isMoving()) {
        // The chosen row keeps its place, so the scroll position stays. A scroll
        // of the field's ends the browser's glide in WebKit, and in Chromium a
        // notch right after one can go far away. `end` gives each row its place.
        setBase(index - chosen);
        redraw(middle);
      } else if (isPlaced) {
        present();
      } else {
        lay(index);
      }
    },
    move,
    goTo(next) {
      go(next - indexAt(current()));
    },
    setDisabled(isDisabled) {
      // The root delegates the focus to the scroll container otherwise.
      scroller.inert = isDisabled;

      if (hasPosition()) {
        hold = isDisabled ? 'until-rest' : 'until-act';
        present();
      }
    },
  };
}
