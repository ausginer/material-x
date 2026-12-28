import type { ControlledElement } from '@ydinjs/core/element.js';
import { getForwardedSlots } from '../core/utils/followForwardedSlots.ts';
import type { ChildContext } from '../core/utils/useChildContext.ts';
import type { Children } from '../core/utils/useChildren.ts';

/** The space between two items of a carousel that arranges them. */
export const GAP = 8;

/** The custom state of an item whose box is held still against the scroll. */
export const PINNED_STATE = 'carousel-pinned';

/** The custom state of an item whose carousel's `layout` is `full-screen`. */
export const FULL_SCREEN_STATE = 'carousel-full-screen';

/** Where a carousel draws an item's box. */
export type CarouselPlacement = Readonly<{
  /**
   * The places and widths of the box around the visible one, from the
   * carousel's inline padding, over the carousel's whole scroll.
   */
  keyframes: Keyframe[];
  /** In a motion, how far the visible box is from there, over the same scroll. */
  shifts: Keyframe[] | undefined;
  /**
   * Both at the present scroll position, by the CSS names, and the widths
   * that the item's content and its label need.
   */
  style: Readonly<Record<string, string>>;
  /** The carousel's scroll, or `undefined` when the carousel doesn't scroll. */
  timeline: ScrollTimeline | undefined;
}>;

/** What a carousel gives its item. */
export type CarouselItemValues = {
  /** The box's place in an arranged layout. Without it, the box fills its cell. */
  placement: CarouselPlacement;
  /** Whether the carousel's `layout` is `full-screen`. */
  fullScreen: boolean;
  /** Whether the item before this one is pressed. */
  pressedBefore: boolean;
  /** Whether the item after this one is pressed. */
  pressedAfter: boolean;
  /**
   * Whether the item is its carousel's tab stop. Only an interactive item takes
   * it, and one outside a carousel is in the tab order.
   */
  tabStop: boolean;
};

/** What a carousel asks of its item. */
export type CarouselItemActions = Readonly<{
  /** Whether the item is pressed. The item reports each change. */
  isPressed: () => boolean;
}>;

/** A carousel's items. */
export type CarouselItems = Children<CarouselItemValues, CarouselItemActions>;

/**
 * The items of the three kinds, which a carousel finds its own by. An item
 * reports the changes of its press, its `hidden` and its `disabled`.
 *
 * @internal
 */
export const carouselItemContext: ChildContext<
  CarouselItemValues,
  CarouselItemActions
> = new WeakMap();

/**
 * The items that have a place: those without `hidden` that no hidden forwarded
 * slot passes on to `slot`, the carousel's own.
 */
export function getShown(
  items: CarouselItems,
  slot: HTMLSlotElement,
): readonly ControlledElement[] {
  const hidden = new Set(
    getForwardedSlots(slot)
      .filter((forwarded) => forwarded.hidden)
      .flatMap((forwarded) => forwarded.assignedElements({ flatten: true })),
  );

  return items.get().filter((item) => !item.hidden && !hidden.has(item));
}

/**
 * How far an item is from its place at the start of a motion, and how fast it
 * moves then in a second, at one scroll position.
 */
export type Shift = Readonly<{
  /** The scroll position, in stops. */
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
 * Returns a function that runs `callback` in a microtask, once for all its
 * calls in one task.
 */
export function oncePerTask(callback: () => void): () => void {
  let isQueued = false;

  return () => {
    if (!isQueued) {
      isQueued = true;
      queueMicrotask(() => {
        isQueued = false;
        callback();
      });
    }
  };
}
