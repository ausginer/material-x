import { useResizeObserver } from '@ydinjs/core/controllers/useResizeObserver.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import { arrange, GAP, placeBetween, placeItems } from '../arrange.ts';
import type { CarouselLike } from '../carousel-like.ts';
import { type CarouselItemHost, carouselItems } from '../utils.ts';
import {
  type ArrangedItems,
  type ItemShifts,
  type Shift,
  shiftAt,
  useRearrangement,
} from './useRearrangement.ts';

/** The padding at the inline ends of an arranged carousel. */
const PADDING = 16;

/** The greatest large width of each layout, without the page's own. */
const LARGE_MAX_WIDTHS = {
  'multi-browse': 200,
  hero: 560,
  'center-aligned-hero': 560,
} as const;

// A whole string literal, which the production build renames with the sheets.
const MOTION = '--_motion';

/** What {@link useArrangement} gives the carousel. */
export type CarouselArrangement = Readonly<{
  /** Arranges `items`, now and at each change of the carousel's width. */
  update: (items: readonly CarouselItemHost[]) => void;
  /**
   * The scroll position, from the inline start, of the stop nearest to
   * `position` at which the item is large, or `null` in a layout without
   * stops.
   */
  getStop: (item: CarouselItemHost, position: number) => number | null;
}>;

/** Whether the items of the two arrangements differ, or their numbers do. */
function isRearranged(from: ArrangedItems, to: ArrangedItems): boolean {
  const old = new Set(from.items);
  const { largeCount, restWidths, leadingCount } = from.arrangement;

  return (
    from.items.length !== to.items.length ||
    to.items.some((item) => !old.has(item)) ||
    largeCount !== to.arrangement.largeCount ||
    restWidths.length !== to.arrangement.restWidths.length ||
    leadingCount !== to.arrangement.leadingCount
  );
}

/** The declarations of a moving item's shift, or of none. */
function createShiftStyle(shift?: Shift): Readonly<Record<string, string>> {
  return {
    '--_shift-start': `${shift?.start ?? 0}px`,
    '--_shift-width': `${shift?.width ?? 0}px`,
    '--_shift-start-speed': `${shift?.startSpeed ?? 0}px`,
    '--_shift-width-speed': `${shift?.widthSpeed ?? 0}px`,
  };
}

/**
 * Gives each item its place and width at each stop, as keyframes of the host's
 * scroll, in the three layouts that arrange their items. The host's cells, one
 * large width each, are what scrolls and snaps, and `slot` holds them.
 *
 * When the items or the numbers of large and smaller ones change, the items
 * move to their new places. Only what is drawn moves: the cells and the stops
 * are the new ones at once.
 */
export function useArrangement(
  host: CarouselLike & ControlledElement,
  slot: HTMLSlotElement,
): CarouselArrangement {
  const timeline = new ScrollTimeline({ source: host, axis: 'inline' });
  let items: readonly CarouselItemHost[] = [];
  let hostWidth = 0;
  let arranged: ArrangedItems | null = null;
  // The scroll position that was drawn last. After a change of the items, the
  // browser has already scrolled to the item that it snapped to.
  let position = 0;

  const draw = () => {
    const { arrangement, items: shown, stops, pitch, reach } = arranged!;
    const { largeCount, largeWidth, restWidths } = arrangement;
    const lastStop = stops.length - 1;
    // With it, the last stop is the end of the scroll.
    const endSpace = hostWidth - 2 * PADDING - (largeCount * pitch - GAP);
    // Without smaller items, no label has a width to fade at.
    const smallWidth = restWidths.at(-1) ?? 0;
    const mediumWidth =
      (restWidths[0] ?? 0) > smallWidth
        ? restWidths[0]!
        : (largeWidth + smallWidth) / 2;
    const shifts = rearrangement.getShifts();

    // A carousel that doesn't scroll has one stop and no scroll to follow.
    const offsetOf = (stop: number) => (lastStop > 0 ? stop / lastStop : 1);

    // `home` is the cell's place. With the multiplier at 0, the box is on its
    // cell. Without motion the end space has no width, so the scroll is
    // shorter, and the box adds the part of that space that has passed. Both
    // are layout properties: a transform beside the width can run on another
    // thread than it, and the gaps would open.
    const createPlace = (
      index: number,
      stop: number,
      isInView: boolean,
    ): Readonly<{ start: string; size: string }> => {
      const offset = offsetOf(stop);
      const cell = (index - stop) * pitch;
      const home = lastStop > 0 ? cell + offset * endSpace : cell;
      const { start, width } = isInView
        ? placeBetween(stops, index, stop)
        : { start: cell, width: largeWidth };
      const motion = `var(${MOTION}, 1)`;

      return {
        start: `calc(${home}px + ${start - home}px * ${motion})`,
        size: `calc(${largeWidth}px + ${width - largeWidth}px * ${motion})`,
      };
    };

    const createKeyframe = (
      index: number,
      stop: number,
      isInView: boolean,
    ): Keyframe => {
      const { start, size } = createPlace(index, stop, isInView);
      return {
        offset: offsetOf(stop),
        insetInlineStart: start,
        inlineSize: size,
      };
    };

    // The first and the last stop have keyframes of their own, or the item's
    // style would apply there.
    const createShiftKeyframes = (parts: ItemShifts): Keyframe[] => {
      const inside = parts.filter(({ stop }) => stop >= 0 && stop <= lastStop);
      const first = inside[0]?.stop ?? lastStop;
      const last = inside.at(-1)?.stop ?? 0;
      const none = createShiftStyle();

      return [
        ...[...new Set([0, Math.max(first - 1, 0)])]
          .filter((stop) => stop < first)
          .map((stop) => ({ ...none, offset: offsetOf(stop) })),
        ...inside.map((part) => ({
          ...createShiftStyle(part),
          offset: offsetOf(part.stop),
        })),
        ...[...new Set([Math.min(last + 1, lastStop), lastStop])]
          .filter((stop) => stop > last)
          .map((stop) => ({ ...none, offset: offsetOf(stop) })),
      ];
    };

    shown.forEach((item, index) => {
      const parts = shifts?.get(item);
      // A moving item can be in view further from its new place.
      const from = Math.max(
        0,
        Math.min(index - reach, Math.floor(parts?.[0]!.stop ?? Infinity)),
      );
      const to = Math.min(
        lastStop,
        Math.max(index + reach, Math.ceil(parts?.at(-1)!.stop ?? -Infinity)),
      );

      // Further away than these stops, the item is out of view and stands on
      // its cell, so that a browser that brings it into view scrolls the right
      // way.
      const keyframes = [...new Set([0, from - 1])]
        .filter((stop) => stop >= 0 && stop < from)
        .map((stop) => createKeyframe(index, stop, false));

      for (let stop = from; stop <= to; stop++) {
        keyframes.push(createKeyframe(index, stop, true));
      }

      for (const stop of new Set([to + 1, lastStop])) {
        if (stop > to && stop <= lastStop) {
          keyframes.push(createKeyframe(index, stop, false));
        }
      }

      const present = Math.min(position / pitch, lastStop);
      const { start, size } = createPlace(
        index,
        present,
        present >= from && present <= to,
      );

      carouselItems.get(item)!.place({
        keyframes: parts
          ? [...keyframes, ...createShiftKeyframes(parts)].sort(
              (a, b) => a.offset! - b.offset!,
            )
          : keyframes,
        style: {
          'inset-inline-start': start,
          'inline-size': size,
          ...(parts &&
            createShiftStyle(
              position >= parts[0]!.stop * pitch &&
                position <= parts.at(-1)!.stop * pitch
                ? shiftAt(parts, position / pitch)
                : undefined,
            )),
        },
        timeline: lastStop > 0 ? timeline : document.timeline,
        largeWidth,
        smallWidth,
        mediumWidth,
      });
    });
  };

  const rearrangement = useRearrangement(slot, () => {
    if (arranged) {
      draw();
    }
  });

  const run = () => {
    const layout = host.layout ?? 'multi-browse';
    const shown = items.filter((item) => !item.hidden);
    const from = arranged;
    arranged = null;

    if (layout === 'uncontained' || layout === 'full-screen') {
      rearrangement.end();

      for (const item of items) {
        carouselItems.get(item)!.place(null);
      }

      return;
    }

    // Before the first size, and while the carousel isn't rendered.
    if (hostWidth === 0 || shown.length === 0) {
      rearrangement.end();
      return;
    }

    const room = hostWidth - 2 * PADDING;
    const count = shown.length;
    const arrangement = arrange(
      layout,
      room,
      host.largemaxwidth ?? LARGE_MAX_WIDTHS[layout],
      count,
    );
    const { largeCount, largeWidth, restWidths } = arrangement;
    const pitch = largeWidth + GAP;
    const lastStop = count - largeCount;
    arranged = {
      arrangement,
      items: shown,
      stops: Array.from({ length: lastStop + 1 }, (_, stop) =>
        placeItems(arrangement, count, stop),
      ),
      pitch,
      reach: largeCount + restWidths.length,
      room,
    };

    slot.style.setProperty('--_cell-width', `${largeWidth}px`);
    slot.style.setProperty(
      '--_end-space',
      `${room - (largeCount * pitch - GAP)}px`,
    );

    if (from) {
      const isMotion = isRearranged(from, arranged);

      if (isMotion || rearrangement.getShifts()) {
        const stopOf = ({ stops, pitch: each }: ArrangedItems) =>
          Math.min(position / each, stops.length - 1);
        const before = stopOf(from);
        // The read lays out the new cells and lets the browser snap to its item.
        position = Math.abs(host.scrollLeft);
        rearrangement.change(
          from,
          before,
          arranged,
          stopOf(arranged),
          isMotion,
        );
      }
    }

    draw();
  };

  host.addEventListener('scroll', () => {
    position = Math.abs(host.scrollLeft);
  });

  useResizeObserver(
    host,
    ([entry]) => {
      const width = entry!.borderBoxSize[0]!.inlineSize;

      if (width !== hostWidth) {
        hostWidth = width;
        run();
      }
    },
    { box: 'border-box' },
  );

  return {
    update(next) {
      items = next;
      run();
    },
    getStop(item, scrolled) {
      if (!arranged) {
        return null;
      }

      const {
        arrangement: { largeCount },
        items: shown,
        pitch,
      } = arranged;
      const index = shown.indexOf(item);
      const nearest = Math.min(
        Math.max(Math.round(scrolled / pitch), index - largeCount + 1, 0),
        index,
        shown.length - largeCount,
      );

      return nearest * pitch;
    },
  };
}
