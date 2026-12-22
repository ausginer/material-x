import { Spring } from '@ydinjs/core/utils/spring.js';
import '../motion.runtime.ts';
import { type Arrangement, GAP, type Place, placeBetween } from '../arrange.ts';
import type { CarouselItemHost } from '../utils.ts';

/** An arrangement of a carousel's shown items, at each of its stops. */
export type ArrangedItems = Readonly<{
  arrangement: Arrangement;
  items: readonly CarouselItemHost[];
  /** The places of all items, for each stop. */
  stops: ReadonlyArray<readonly Place[]>;
  /** The scroll position of each stop is a multiple of it. */
  pitch: number;
  /** How far from its own stop an item can be in view, in stops. */
  reach: number;
  /** The width between the inline paddings. */
  room: number;
}>;

/**
 * How far an item is from its place at the start of a motion, and how fast it
 * moves then in a second, at one scroll position.
 */
export type Shift = Readonly<{
  stop: number;
  start: number;
  width: number;
  startSpeed: number;
  widthSpeed: number;
}>;

/**
 * An item's part in a motion: its shift at some stops and between two, the
 * first one first. Before the first and after the last, the item is out of
 * view.
 */
export type ItemShifts = readonly Shift[];

export type Rearrangement = Readonly<{
  /** Each moving item's part, or `undefined` while nothing moves. */
  getShifts: () => ReadonlyMap<CarouselItemHost, ItemShifts> | undefined;
  /**
   * Takes a change from `from` at the stop `before` to `to` at `after`, both
   * of which can be between two stops. The items move from where they are
   * drawn when `isMotion`, and otherwise a motion in progress goes on towards
   * the new places.
   */
  change: (
    from: ArrangedItems,
    before: number,
    to: ArrangedItems,
    after: number,
    isMotion: boolean,
  ) => void;
  /** Ends the motion. */
  end: () => void;
}>;

/** The shift between two of `shifts`, or the nearest one's. */
export function shiftAt(shifts: ItemShifts, stop: number): Shift {
  const index = shifts.findIndex((shift) => shift.stop >= stop);

  if (index <= 0) {
    return shifts.at(index)!;
  }

  const from = shifts[index - 1]!;
  const to = shifts[index]!;
  const share = (stop - from.stop) / (to.stop - from.stop);
  const mix = (a: number, b: number) => a + (b - a) * share;

  return {
    stop,
    start: mix(from.start, to.start),
    width: mix(from.width, to.width),
    startSpeed: mix(from.startSpeed, to.startSpeed),
    widthSpeed: mix(from.widthSpeed, to.widthSpeed),
  };
}

/**
 * Moves a carousel's items to their new places by one spring for all of them,
 * so the gaps between them stay the same.
 *
 * A damped spring is linear: from a distance `d` and a speed `v` it is at
 * `d × a + v × b`, where `a` starts at 1 at rest and `b` at 0 with a speed of
 * 1. The two are custom properties of `slot`, which the items inherit. The
 * distance and the speed are each item's own and depend on the scroll position,
 * so an item is between its old place and its new one at every position.
 *
 * @param onEnd - Runs when the items have come to rest.
 */
export function useRearrangement(
  slot: HTMLSlotElement,
  onEnd: () => void,
): Rearrangement {
  const createSpring = (property: string) =>
    new Spring(
      slot,
      property,
      '--_rearrange-stiffness',
      '--_rearrange-damping',
    );
  const distance = createSpring('--_rearrange');
  const speed = createSpring('--_rearrange-speed');
  let shifts: ReadonlyMap<CarouselItemHost, ItemShifts> | undefined;

  const end = () => {
    shifts = undefined;
  };

  // The items move from where they are drawn, at each scroll position.
  const move = (
    from: ArrangedItems,
    to: ArrangedItems,
    after: number,
    delta: number,
  ) => {
    const style = getComputedStyle(slot);
    const read = (name: string) => parseFloat(style.getPropertyValue(name));
    const a = read('--_rearrange');
    const b = read('--_rearrange-speed');
    const stiffness = read('--_rearrange-stiffness');
    // The two factors' speeds follow from the spring's equation of motion.
    const aSpeed = -stiffness * b;
    const bSpeed =
      a - 2 * read('--_rearrange-damping') * Math.sqrt(stiffness) * b;

    const lastFrom = from.stops.length - 1;
    const lastTo = to.stops.length - 1;
    const oldIndices = new Map(from.items.map((item, index) => [item, index]));
    // The places have their corners at the stops of both arrangements.
    const corners = [
      ...new Set([
        ...to.stops.keys(),
        ...from.stops
          .keys()
          .map((stop) => stop + delta)
          .filter((stop) => stop > 0 && stop < lastTo),
        after,
      ]),
    ].toSorted((x, y) => x - y);

    const drawnAt = (item: CarouselItemHost, stop: number): Shift => {
      const oldStop = Math.min(Math.max(stop - delta, 0), lastFrom);
      const place = placeBetween(from.stops, oldIndices.get(item)!, oldStop);
      const own = shifts?.get(item);
      const shift = own && shiftAt(own, oldStop);

      return {
        stop,
        start:
          place.start + (shift ? shift.start * a + shift.startSpeed * b : 0),
        width:
          place.width + (shift ? shift.width * a + shift.widthSpeed * b : 0),
        startSpeed: shift
          ? shift.start * aSpeed + shift.startSpeed * bSpeed
          : 0,
        widthSpeed: shift
          ? shift.width * aSpeed + shift.widthSpeed * bSpeed
          : 0,
      };
    };

    // A wider room also shows the items that stood past the end of the old one.
    const { restWidths, largeWidth } = from.arrangement;
    const added = Math.max(0, to.room - from.room);
    const oldReach =
      from.reach + Math.ceil(added / ((restWidths.at(-1) ?? largeWidth) + GAP));

    const next = new Map<CarouselItemHost, ItemShifts>();

    to.items.forEach((item, index) => {
      let source = item;
      let edge: 'start' | 'end' | undefined;

      if (!oldIndices.has(item)) {
        const place = placeBetween(to.stops, index, after);

        // A new item that isn't in view has no motion to show.
        if (place.start >= to.room || place.start + place.width <= 0) {
          return;
        }

        const isOld = (other: CarouselItemHost) => oldIndices.has(other);
        const following = to.items.slice(index).find(isOld);
        const other = following ?? to.items.slice(0, index).findLast(isOld);

        if (!other) {
          return;
        }

        source = other;
        edge = following ? 'start' : 'end';
      }

      const oldIndex = oldIndices.get(source)! + delta;
      const own = shifts?.get(source);
      const first = Math.min(
        index - to.reach,
        oldIndex - oldReach,
        own ? own[0]!.stop + delta : Infinity,
      );
      const last = Math.max(
        index + to.reach,
        oldIndex + from.reach,
        own ? own.at(-1)!.stop + delta : -Infinity,
      );

      const parts = corners
        .filter((stop) => stop >= first && stop <= last)
        .map((stop): Shift => {
          const place = placeBetween(to.stops, index, stop);
          const drawn = drawnAt(source, stop);

          if (edge === undefined) {
            return {
              ...drawn,
              start: drawn.start - place.start,
              width: drawn.width - place.width,
            };
          }

          // A new item opens from no width, beside the next old one, or after
          // the last one.
          const isAfter = edge === 'end';

          return {
            stop,
            start:
              drawn.start + (isAfter ? drawn.width + GAP : 0) - place.start,
            width: -place.width,
            startSpeed: drawn.startSpeed + (isAfter ? drawn.widthSpeed : 0),
            widthSpeed: 0,
          };
        });

      if (parts.length > 0) {
        next.set(item, parts);
      }
    });

    shifts = next;
    distance.set(1);
    distance.to(0);
    speed.set(0);
    speed.to(0, 1);

    const springs = slot.getAnimations();

    // Chromium can start an animation a little after the frame that draws it
    // first. Without the fill, the items would be at their new places there.
    for (const { effect } of springs) {
      effect!.updateTiming({ fill: 'both' });
    }

    // A replaced spring's `finished` rejects.
    Promise.all(springs.map(({ finished }) => finished)).then(
      () => {
        end();
        onEnd();
      },
      () => {},
    );
  };

  return {
    getShifts: () => shifts,
    end,
    change(from, before, to, after, isMotion) {
      // How far the change itself scrolled, which moves nothing on the screen.
      // The browser keeps the item that it snapped to.
      const scrolled = after - before;
      const whole = Math.round(scrolled);
      const delta = Math.abs(scrolled - whole) < 0.02 ? whole : scrolled;

      if (isMotion) {
        move(from, to, after, delta);
      } else if (shifts && delta !== 0) {
        shifts = new Map(
          shifts
            .entries()
            .map(([item, parts]) => [
              item,
              parts.map((part) => ({ ...part, stop: part.stop + delta })),
            ]),
        );
      }
    },
  };
}
