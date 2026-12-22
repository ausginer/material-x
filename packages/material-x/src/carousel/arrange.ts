/** The space between two items of a carousel that arranges them. */
export const GAP = 8;

/** The layouts that take each item's width from the scroll position. */
export type ArrangedLayout = 'multi-browse' | 'hero' | 'center-aligned-hero';

export type Arrangement = Readonly<{
  /** How many items are large at a time. */
  largeCount: number;
  largeWidth: number;
  /** The widths of the shown items that aren't large, the widest first. */
  restWidths: readonly number[];
  /** How many of those precede the large items while neither end is near. */
  leadingCount: number;
}>;

/** An item's place at a stop, from the inline start of the room. */
export type Place = Readonly<{ start: number; width: number }>;

/**
 * Fills `room` with the fewest large items that keep to `largeMaxWidth` and
 * the layout's smaller ones. With too few items for the layout,
 * `multi-browse` falls back to `hero`, and then all items are equally wide.
 */
export function arrange(
  layout: ArrangedLayout,
  room: number,
  largeMaxWidth: number,
  count: number,
): Arrangement {
  const small = Math.min(56, Math.max(40, room * 0.15));

  if (layout === 'multi-browse') {
    // The medium width is aimed at halfway between the other two.
    const largeCount = Math.max(
      1,
      Math.ceil(
        (room - 1.5 * small - GAP - largeMaxWidth / 2) / (largeMaxWidth + GAP),
      ),
    );

    if (largeCount + 2 > count) {
      return arrange('hero', room, largeMaxWidth, count);
    }

    // A whole pixel, because an engine can round the scroll position to one.
    const largeWidth = Math.floor(
      (room - 1.5 * small - (largeCount + 1) * GAP) / (largeCount + 0.5),
    );

    return {
      largeCount,
      largeWidth,
      restWidths: [
        room - largeCount * largeWidth - small - (largeCount + 1) * GAP,
        small,
      ],
      leadingCount: 0,
    };
  }

  const smallCount = layout === 'center-aligned-hero' ? 2 : 1;
  const largeCount = Math.max(
    1,
    Math.ceil(
      (room - smallCount * small - (smallCount - 1) * GAP) /
        (largeMaxWidth + GAP),
    ),
  );

  if (largeCount + smallCount > count) {
    return {
      largeCount: count,
      largeWidth: (room - (count - 1) * GAP) / count,
      restWidths: [],
      leadingCount: 0,
    };
  }

  const gaps = (largeCount + smallCount - 1) * GAP;
  const largeWidth = Math.floor(
    (room - smallCount * small - gaps) / largeCount,
  );

  // The small items share what the whole pixels leave.
  return {
    largeCount,
    largeWidth,
    restWidths: Array.from(
      { length: smallCount },
      () => (room - largeCount * largeWidth - gaps) / smallCount,
    ),
    leadingCount: smallCount - 1,
  };
}

/**
 * The places of all `count` items at `stop`, whose first large item has that
 * index. An item that isn't shown stands past the end of the shown ones, one
 * gap away, so the gaps stay the same while it enters or leaves.
 */
export function placeItems(
  { largeCount, largeWidth, restWidths, leadingCount }: Arrangement,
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

/** An item's place at a stop or between two, from its places at each stop. */
export function placeBetween(
  stops: ReadonlyArray<readonly Place[]>,
  index: number,
  stop: number,
): Place {
  const before = Math.floor(stop);
  const share = stop - before;
  const from = stops[before]![index]!;

  if (share === 0) {
    return from;
  }

  const to = stops[before + 1]![index]!;

  return {
    start: from.start + (to.start - from.start) * share,
    width: from.width + (to.width - from.width) * share,
  };
}
