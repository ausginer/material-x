import type { Arrangement } from './Arrangement.ts';
import {
  type CarouselPlacement,
  type ItemShifts,
  type Shift,
  shiftAt,
} from './utils.ts';

// A whole string literal, which the production build renames with the sheets.
const MOTION = '--_motion';

/** The declarations of a moving item's shift in pixels, or of none. */
function createShiftStyle(shift?: Shift): Readonly<Record<string, string>> {
  return {
    '--_shift-start': `${shift?.start ?? 0}`,
    '--_shift-width': `${shift?.width ?? 0}`,
    '--_shift-start-speed': `${shift?.startSpeed ?? 0}`,
    '--_shift-width-speed': `${shift?.widthSpeed ?? 0}`,
  };
}

/**
 * The placement of the item with that index: its place and width at each stop
 * of `arrangement` near it, as keyframes of the scroll, and at `position`, the
 * present scroll position, as its style. In a motion, `shifts` is the item's
 * part in it, which gets keyframes of its own.
 */
export function createPlacement(
  arrangement: Arrangement,
  index: number,
  position: number,
  shifts: ItemShifts | undefined,
  scroll: ScrollTimeline,
): CarouselPlacement {
  // A moving item can be in view further from its new place.
  const from = Math.max(
    0,
    Math.min(
      index - arrangement.reach,
      Math.floor(shifts?.[0]!.stop ?? Infinity),
    ),
  );
  const to = Math.min(
    arrangement.lastStop,
    Math.max(
      index + arrangement.reach,
      Math.ceil(shifts?.at(-1)!.stop ?? -Infinity),
    ),
  );

  // A carousel that doesn't scroll has one stop and no scroll to follow.
  const offsetOf = (stop: number) =>
    arrangement.lastStop > 0 ? stop / arrangement.lastStop : 1;

  // Further away than the stops from `from` to `to`, the item is out of view
  // and stands on its cell, so that a browser that brings it into view scrolls
  // the right way.
  //
  // `home` is the cell's place. With the multiplier at 0, the box is on its
  // cell. Without motion the end space has no width, so the scroll is shorter,
  // and the box adds the part of that space that has passed. Both are layout
  // properties: a transform beside the width can run on another thread than it,
  // and the gaps would open.
  const createPlace = (
    stop: number,
    home = (index - stop) * arrangement.pitch +
      offsetOf(stop) * arrangement.endSpace,
  ) => {
    const { start, width } =
      stop >= from && stop <= to
        ? arrangement.placeAt(index, stop)
        : {
            start: (index - stop) * arrangement.pitch,
            width: arrangement.largeWidth,
          };

    return {
      start: `calc(${home}px + ${start - home}px * var(${MOTION}, 1))`,
      size: `calc(${arrangement.largeWidth}px + ${width - arrangement.largeWidth}px * var(${MOTION}, 1))`,
    };
  };

  // The first and the last stop always have a keyframe, or the item's own style
  // would apply there.
  const isStop = (stop: number) => stop >= 0 && stop <= arrangement.lastStop;
  const placeStops = new Set([
    0,
    from - 1,
    ...Array.from({ length: to - from + 1 }, (_, offset) => from + offset),
    to + 1,
    arrangement.lastStop,
  ]);
  const keyframes: Keyframe[] = [...placeStops].filter(isStop).map((stop) => {
    const { start, size } = createPlace(stop);
    return {
      offset: offsetOf(stop),
      insetInlineStart: start,
      inlineSize: size,
    };
  });

  let shiftKeyframes: Keyframe[] | undefined;

  if (shifts) {
    const inside = new Map(
      shifts
        .filter(({ stop }) => isStop(stop))
        .map((shift) => [shift.stop, shift]),
    );
    const stops = [...inside.keys()];
    const shiftStops = new Set([
      0,
      (stops[0] ?? 0) - 1,
      ...stops,
      (stops.at(-1) ?? arrangement.lastStop) + 1,
      arrangement.lastStop,
    ]);

    shiftKeyframes = [...shiftStops].filter(isStop).map((stop) => ({
      offset: offsetOf(stop),
      ...createShiftStyle(inside.get(stop)),
    }));
  }

  const present = arrangement.stopAt(position);
  // Without motion, a scroll position isn't its stop's multiple of the pitch.
  const { start, size } = createPlace(
    present,
    index * arrangement.pitch - position,
  );
  // Without smaller items, no label has a width to fade at.
  const smallWidth = arrangement.restWidths.at(-1) ?? 0;
  const mediumWidth =
    (arrangement.restWidths[0] ?? 0) > smallWidth
      ? arrangement.restWidths[0]!
      : (arrangement.largeWidth + smallWidth) / 2;

  return {
    keyframes,
    shifts: shiftKeyframes,
    style: {
      'inset-inline-start': start,
      'inline-size': size,
      '--_content-width': `${arrangement.largeWidth}px`,
      '--_label-hidden-width': `${smallWidth}px`,
      '--_label-shown-width': `${mediumWidth}px`,
      ...(shifts &&
        createShiftStyle(
          present >= shifts[0]!.stop && present <= shifts.at(-1)!.stop
            ? shiftAt(shifts, present)
            : undefined,
        )),
    },
    timeline: arrangement.lastStop > 0 ? scroll : undefined,
  };
}
