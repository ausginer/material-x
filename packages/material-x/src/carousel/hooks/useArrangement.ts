import { useResizeObserver } from '@ydinjs/core/controllers/useResizeObserver.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import {
  arrange,
  type Arrangement,
  GAP,
  placeItems,
  type Place,
} from '../arrange.ts';
import type { CarouselLike } from '../carousel-like.ts';
import { type CarouselItemHost, carouselItems } from '../utils.ts';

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

/**
 * Gives each item its place and width at each stop, as keyframes of the host's
 * scroll, in the three layouts that arrange their items. The host's cells, one
 * large width each, are what scrolls and snaps, and `slot` holds them.
 */
export function useArrangement(
  host: CarouselLike & ControlledElement,
  slot: HTMLSlotElement,
): CarouselArrangement {
  const timeline = new ScrollTimeline({ source: host, axis: 'inline' });
  let shown: readonly CarouselItemHost[] = [];
  let items: readonly CarouselItemHost[] = [];
  let hostWidth = 0;
  let arrangement: Arrangement | null = null;

  // `home` is the cell's place and `start` the box's, from where the item's
  // element stands. With the multiplier at 0, the box is on its cell. Both are
  // layout properties: a transform beside the width can run on another thread
  // than it, and the gaps would open.
  const createKeyframe = (
    offset: number,
    home: number,
    { start, width }: Place,
    largeWidth: number,
  ): Keyframe => {
    const motion = `var(${MOTION}, 1)`;

    return {
      offset,
      insetInlineStart: `calc(${home}px + ${start - home}px * ${motion} - var(--_grow-start, 0px))`,
      inlineSize: `calc(${largeWidth}px + ${width - largeWidth}px * ${motion} + var(--_grow-start, 0px) + var(--_grow-end, 0px))`,
    };
  };

  const run = () => {
    const layout = host.layout ?? 'multi-browse';
    shown = items.filter((item) => !item.hidden);
    arrangement = null;

    if (layout === 'uncontained' || layout === 'full-screen') {
      for (const item of items) {
        carouselItems.get(item)!.place(null);
      }

      return;
    }

    // Before the first size, and while the carousel isn't rendered.
    if (hostWidth === 0 || shown.length === 0) {
      return;
    }

    const room = hostWidth - 2 * PADDING;
    const count = shown.length;
    arrangement = arrange(
      layout,
      room,
      host.largemaxwidth ?? LARGE_MAX_WIDTHS[layout],
      count,
    );

    const { largeCount, largeWidth, restWidths } = arrangement;
    const pitch = largeWidth + GAP;
    const lastStop = count - largeCount;
    // With it, the last stop is the end of the scroll.
    const endSpace = room - (largeCount * pitch - GAP);
    slot.style.setProperty('--_cell-width', `${largeWidth}px`);
    slot.style.setProperty('--_end-space', `${endSpace}px`);

    if (lastStop === 0) {
      for (const item of shown) {
        carouselItems.get(item)!.place(null);
      }

      return;
    }

    const current = arrangement;
    const stops = Array.from({ length: lastStop + 1 }, (_, stop) =>
      placeItems(current, count, stop),
    );
    const reach = largeCount + restWidths.length;
    const smallWidth = restWidths.at(-1)!;
    const mediumWidth =
      restWidths[0]! > smallWidth
        ? restWidths[0]!
        : (largeWidth + smallWidth) / 2;
    // Prototype only: P1's drawing, whose boxes the scroll moves with their cells.
    const pinned = !('p2Cell' in host.dataset);

    shown.forEach((item, index) => {
      const from = Math.max(0, index - reach);
      const to = Math.min(lastStop, index + reach);
      const keyframes: Keyframe[] = [];

      const add = (stop: number, place?: Place) => {
        const offset = stop / lastStop;
        const cellStart = (index - stop) * pitch;

        if (pinned) {
          // Without motion the end space has no width, so the scroll is
          // shorter, and the box adds the part of that space that has passed.
          keyframes.push(
            createKeyframe(
              offset,
              cellStart + offset * endSpace,
              place ?? { start: cellStart, width: largeWidth },
              largeWidth,
            ),
          );
        } else if (place) {
          keyframes.push(
            createKeyframe(
              offset,
              0,
              { start: place.start - cellStart, width: place.width },
              largeWidth,
            ),
          );
        }
      };

      // Further away than these stops, the item is out of view and stands on
      // its cell, so that a browser that brings it into view scrolls the right
      // way.
      if (from > 1) {
        add(0);
      }

      if (from > 0) {
        add(from - 1);
      }

      for (let stop = from; stop <= to; stop++) {
        add(stop, stops[stop]![index]);
      }

      if (to < lastStop) {
        add(to + 1);
      }

      if (to + 1 < lastStop) {
        add(lastStop);
      }

      if (!pinned) {
        keyframes.unshift({ ...keyframes[0]!, offset: 0 });
        keyframes.push({ ...keyframes.at(-1)!, offset: 1 });
      }

      carouselItems.get(item)!.place({
        keyframes,
        timeline,
        pinned,
        largeWidth,
        smallWidth,
        mediumWidth,
      });
    });
  };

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
    getStop(item, position) {
      if (!arrangement) {
        return null;
      }

      const { largeCount, largeWidth } = arrangement;
      const pitch = largeWidth + GAP;
      const index = shown.indexOf(item);
      const nearest = Math.min(
        Math.max(Math.round(position / pitch), index - largeCount + 1, 0),
        index,
        shown.length - largeCount,
      );

      return nearest * pitch;
    },
  };
}
