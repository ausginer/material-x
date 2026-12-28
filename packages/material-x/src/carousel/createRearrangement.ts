import type { ControlledElement } from '@ydinjs/core/element.js';
import { Spring, startTogether } from '@ydinjs/core/utils/spring.js';
import './motion.runtime.ts';
import type { Arrangement } from './Arrangement.ts';
import { GAP, type ItemShifts, type Shift, shiftAt } from './utils.ts';

/** A change from one arrangement to another. */
export type Change = Readonly<{
  from: Arrangement;
  /** The stop that was drawn before, which can be between two. */
  before: number;
  to: Arrangement;
  /** The stop after the browser has scrolled for the change. */
  after: number;
}>;

export type Rearrangement = Readonly<{
  /** Each moving item's part, or `undefined` while nothing moves. */
  getShifts: () => ReadonlyMap<ControlledElement, ItemShifts> | undefined;
  /**
   * Moves the items from where they are drawn to their new places. The springs
   * that `moveOthers` starts, start together with the motion's.
   */
  move: (change: Change, moveOthers: () => void) => void;
  /** Lets a motion in progress go on towards the new places. */
  redirect: (change: Change) => void;
  /** Ends the motion. */
  end: () => void;
}>;

/**
 * How far the change itself scrolled, in stops, which moves nothing on the
 * screen. The browser keeps the item that it snapped to.
 */
function getScrolled(before: number, after: number): number {
  const scrolled = after - before;
  const whole = Math.round(scrolled);

  return Math.abs(scrolled - whole) < 0.02 ? whole : scrolled;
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
export function createRearrangement(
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
  let shifts: ReadonlyMap<ControlledElement, ItemShifts> | undefined;

  const end = () => {
    shifts = undefined;
  };

  // The item's place at a stop of the new arrangement, and its speed, as they
  // are drawn before the change.
  const createDrawnAt = (from: Arrangement, scrolled: number) => {
    const style = getComputedStyle(slot);
    const read = (name: string) => parseFloat(style.getPropertyValue(name));
    const a = read('--_rearrange');
    const b = read('--_rearrange-speed');
    const stiffness = read('--_rearrange-stiffness');
    // The two factors' speeds follow from the spring's equation of motion.
    const aSpeed = -stiffness * b;
    const bSpeed =
      a - 2 * read('--_rearrange-damping') * Math.sqrt(stiffness) * b;

    return (oldIndex: number, stop: number): Shift => {
      const oldStop = Math.min(Math.max(stop - scrolled, 0), from.lastStop);
      const { start, width } = from.placeAt(oldIndex, oldStop);
      const own = shifts?.get(from.items[oldIndex]!);

      if (!own) {
        return { stop, start, width, startSpeed: 0, widthSpeed: 0 };
      }

      const shift = shiftAt(own, oldStop);

      return {
        stop,
        start: start + shift.start * a + shift.startSpeed * b,
        width: width + shift.width * a + shift.widthSpeed * b,
        startSpeed: shift.start * aSpeed + shift.startSpeed * bSpeed,
        widthSpeed: shift.width * aSpeed + shift.widthSpeed * bSpeed,
      };
    };
  };

  const createShifts = ({
    from,
    before,
    to,
    after,
  }: Change): ReadonlyMap<ControlledElement, ItemShifts> => {
    const scrolled = getScrolled(before, after);
    const drawnAt = createDrawnAt(from, scrolled);
    const oldIndices = new Map(from.items.map((item, index) => [item, index]));
    const next = new Map<ControlledElement, ItemShifts>();

    // The places have their corners at the stops of both arrangements.
    const corners = [
      ...new Set([
        ...Array.from({ length: to.lastStop + 1 }, (_, stop) => stop),
        ...Array.from(
          { length: from.lastStop + 1 },
          (_, stop) => stop + scrolled,
        ).filter((stop) => stop > 0 && stop < to.lastStop),
        after,
      ]),
    ].toSorted((x, y) => x - y);

    // A wider room also shows the items that stood past the end of the old one.
    const oldReach =
      from.reach +
      Math.ceil(
        Math.max(0, to.room - from.room) /
          ((from.restWidths.at(-1) ?? from.largeWidth) + GAP),
      );

    to.items.forEach((item, index) => {
      // A new item opens from no width, beside the next old one, or after the
      // last one.
      const isNew = !oldIndices.has(item);
      let source = item;
      let isAfter = false;

      if (isNew) {
        const { start, width } = to.placeAt(index, after);

        // A new item that isn't in view has no motion to show.
        if (start >= to.room || start + width <= 0) {
          return;
        }

        const isOld = (other: ControlledElement) => oldIndices.has(other);
        const following = to.items.slice(index).find(isOld);
        const neighbor = following ?? to.items.slice(0, index).findLast(isOld);

        if (!neighbor) {
          return;
        }

        source = neighbor;
        isAfter = !following;
      }

      const oldIndex = oldIndices.get(source)!;
      const own = shifts?.get(source);
      const first = Math.min(
        index - to.reach,
        oldIndex + scrolled - oldReach,
        own ? own[0]!.stop + scrolled : Infinity,
      );
      const last = Math.max(
        index + to.reach,
        oldIndex + scrolled + from.reach,
        own ? own.at(-1)!.stop + scrolled : -Infinity,
      );

      const parts = corners
        .filter((stop) => stop >= first && stop <= last)
        .map((stop): Shift => {
          const place = to.placeAt(index, stop);
          const drawn = drawnAt(oldIndex, stop);

          if (!isNew) {
            return {
              ...drawn,
              start: drawn.start - place.start,
              width: drawn.width - place.width,
            };
          }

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

    return next;
  };

  return {
    getShifts: () => shifts,
    end,
    move(change, moveOthers) {
      const next = createShifts(change);

      // No item stays when a change replaces them all, and nothing moves.
      if (next.size === 0) {
        end();
        moveOthers();
        return;
      }

      shifts = next;

      startTogether(() => {
        moveOthers();
        distance.set(1);
        distance.to(0);
        speed.set(0);
        speed.to(0, 1);
      });

      // A replaced spring's `finished` rejects.
      Promise.all([
        distance.animation!.finished,
        speed.animation!.finished,
      ]).then(
        () => {
          end();
          onEnd();
        },
        () => {},
      );
    },
    redirect({ before, after }) {
      const scrolled = getScrolled(before, after);

      shifts &&= new Map(
        [...shifts].map(([item, parts]) => [
          item,
          parts.map((part) => ({ ...part, stop: part.stop + scrolled })),
        ]),
      );
    },
  };
}
