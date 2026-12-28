import type { ControlledElement } from '@ydinjs/core/element.js';
import { GAP } from './utils.ts';

/** The layouts that take each item's width from the scroll position. */
export type ArrangedLayout = 'multi-browse' | 'hero' | 'center-aligned-hero';

/** An item's place at a stop, from the inline start of the room. */
export type Place = Readonly<{ start: number; width: number }>;

type Widths = Readonly<{
  /** How many items are large at a time. */
  largeCount: number;
  largeWidth: number;
  /** The widths of the shown items that aren't large, the widest first. */
  restWidths: readonly number[];
  /** How many of those precede the large items while neither end is near. */
  leadingCount: number;
}>;

/**
 * Fills `room` with large items and the layout's smaller ones. It takes the
 * fewest large items that keep to `largeMaxWidth`, or fewer where those
 * wouldn't be wider than each smaller one. With too few items for the layout,
 * `multi-browse` falls back to `hero`, and then all items are equally wide.
 */
function measure(
  layout: ArrangedLayout,
  room: number,
  largeMaxWidth: number,
  count: number,
): Widths {
  const small = Math.min(56, Math.max(40, room * 0.15));
  const isMultiBrowse = layout === 'multi-browse';
  const restCount = layout === 'hero' ? 1 : 2;
  // The medium width is aimed at halfway between the other two.
  const mediumShare = isMultiBrowse ? 0.5 : 0;
  // How many smaller items share what the whole pixels leave.
  const remainderCount = isMultiBrowse ? 1 : restCount;
  const free = room - (restCount - mediumShare) * small - (restCount - 1) * GAP;
  const getLargeWidth = (large: number) =>
    (free - large * GAP) / (large + mediumShare);

  let largeCount = Math.max(
    1,
    Math.ceil((free - mediumShare * largeMaxWidth) / (largeMaxWidth + GAP)),
  );

  // The smaller items get what the rounding takes, up to a pixel from each
  // large one. The comparison allows for the most that this can be. With what
  // it is at each width, the count could fall while the carousel gets wider.
  while (
    largeCount > 1 &&
    (1 - mediumShare) * (getLargeWidth(largeCount) - small) <
      1 + largeCount / remainderCount
  ) {
    largeCount -= 1;
  }

  if (largeCount + restCount > count) {
    return isMultiBrowse
      ? measure('hero', room, largeMaxWidth, count)
      : {
          largeCount: count,
          largeWidth: (room - (count - 1) * GAP) / count,
          restWidths: [],
          leadingCount: 0,
        };
  }

  // A whole pixel, because an engine can round the scroll position to one.
  const largeWidth = Math.floor(getLargeWidth(largeCount));
  const rest =
    room - largeCount * largeWidth - (largeCount + restCount - 1) * GAP;

  return {
    largeCount,
    largeWidth,
    restWidths: isMultiBrowse
      ? [rest - small, small]
      : Array.from({ length: restCount }, () => rest / restCount),
    leadingCount: isMultiBrowse ? 0 : restCount - 1,
  };
}

/**
 * The places of all `count` items at `stop`, whose first large item has that
 * index. An item that isn't shown stands past the end of the shown ones, one
 * gap away, so the gaps stay the same while it enters or leaves.
 */
function placeItems(
  { largeCount, largeWidth, restWidths, leadingCount }: Widths,
  count: number,
  stop: number,
): readonly Place[] {
  const shownCount = largeCount + restWidths.length;
  const first = Math.max(0, Math.min(stop - leadingCount, count - shownCount));
  const split = restWidths.length - (stop - first);
  // The widths fall away from the large items on both sides.
  const widths = [
    ...restWidths.slice(split).toReversed(),
    ...Array.from({ length: largeCount }, () => largeWidth),
    ...restWidths.slice(0, split),
  ];
  const hidden = restWidths.at(-1) ?? largeWidth;
  let start = -first * (hidden + GAP);

  return Array.from({ length: count }, (_, index) => {
    const place = { start, width: widths[index - first] ?? hidden };
    start += place.width + GAP;
    return place;
  });
}

/** The places of a carousel's shown items at each of its stops. */
export class Arrangement implements Widths {
  readonly items: readonly ControlledElement[];
  /** The width between the inline paddings. */
  readonly room: number;
  readonly largeCount: number;
  readonly largeWidth: number;
  readonly restWidths: readonly number[];
  readonly leadingCount: number;
  /** The scroll position of each stop is a multiple of it. */
  readonly pitch: number;
  /** The last stop. A carousel that doesn't scroll has one stop, 0. */
  readonly lastStop: number;
  /** How far from its own stop an item can be in view, in stops. */
  readonly reach: number;
  /** The room beside the large items. With it, the last stop ends the scroll. */
  readonly endSpace: number;
  readonly #stops: ReadonlyArray<readonly Place[]>;

  constructor(
    layout: ArrangedLayout,
    room: number,
    largeMaxWidth: number,
    items: readonly ControlledElement[],
  ) {
    const widths = measure(layout, room, largeMaxWidth, items.length);

    this.items = items;
    this.room = room;
    this.largeCount = widths.largeCount;
    this.largeWidth = widths.largeWidth;
    this.restWidths = widths.restWidths;
    this.leadingCount = widths.leadingCount;
    this.pitch = this.largeWidth + GAP;
    this.lastStop = items.length - this.largeCount;
    this.reach = this.largeCount + this.restWidths.length;
    this.endSpace = room - (this.largeCount * this.pitch - GAP);
    this.#stops = Array.from({ length: this.lastStop + 1 }, (_, stop) =>
      placeItems(widths, items.length, stop),
    );
  }

  /** The stop at a scroll position, which can be between two stops. */
  stopAt(position: number): number {
    return Math.min(position / this.pitch, this.lastStop);
  }

  /** The place of the item with that index at a stop or between two. */
  placeAt(index: number, stop: number): Place {
    const before = Math.floor(stop);
    const share = stop - before;
    const from = this.#stops[before]![index]!;

    if (share === 0) {
      return from;
    }

    const to = this.#stops[before + 1]![index]!;

    return {
      start: from.start + (to.start - from.start) * share,
      width: from.width + (to.width - from.width) * share,
    };
  }

  /** Whether the items of the two differ, or their numbers of each width do. */
  differsFrom(other: Arrangement): boolean {
    const old = new Set(other.items);

    return (
      other.items.length !== this.items.length ||
      this.items.some((item) => !old.has(item)) ||
      other.largeCount !== this.largeCount ||
      other.restWidths.length !== this.restWidths.length ||
      other.leadingCount !== this.leadingCount
    );
  }
}
