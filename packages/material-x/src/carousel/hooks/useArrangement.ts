import { useResizeObserver } from '@ydinjs/core/controllers/useResizeObserver.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import { Arrangement } from '../Arrangement.ts';
import type { CarouselLike } from '../carousel-like.ts';
import { createPlacement } from '../createPlacement.ts';
import { createRearrangement } from '../createRearrangement.ts';
import { type CarouselItems, getShown } from '../utils.ts';

/** The padding at the inline ends of an arranged carousel. */
const PADDING = 16;

/** The greatest large width of each layout, without the page's own. */
const LARGE_MAX_WIDTHS = {
  'multi-browse': 200,
  hero: 560,
  'center-aligned-hero': 560,
} as const;

/** What {@link useArrangement} gives the carousel. */
export type CarouselArrangement = Readonly<{
  /**
   * Arranges the items again, as each change of the carousel's width does. The
   * springs that `moveOthers` starts, start together with the arrangement's,
   * after its reads of the style and before its writes.
   */
  update: (moveOthers?: () => void) => void;
  /**
   * The scroll position, from the inline start, of the stop nearest to
   * `position` at which the item is large, or `null` in a layout without
   * stops.
   */
  getStop: (item: ControlledElement, position: number) => number | null;
}>;

/**
 * Gives each item its place and width at each stop, as keyframes of the host's
 * scroll, in the three layouts that arrange their items. The host's cells, one
 * large width each, are what scrolls and snaps, and `slot` holds them.
 *
 * When the items or the numbers of large and smaller ones change, the items
 * move to their new places. Only what is drawn moves: the cells and the stops
 * are the new ones at once.
 *
 * @param scrolled - Where the host was scrolled before it upgraded, if it had a
 * declarative root. Without the root's cells the browser scrolls to the start.
 */
export function useArrangement(
  host: CarouselLike & ControlledElement,
  slot: HTMLSlotElement,
  items: CarouselItems,
  scrolled?: ScrollToOptions,
): CarouselArrangement {
  const scroll = new ScrollTimeline({ source: host, axis: 'inline' });
  let hostWidth = 0;
  let arrangement: Arrangement | undefined;
  // The scroll position that was drawn last. After a change of the items, the
  // browser has already scrolled to the item that it snapped to.
  let position = 0;
  let restored = scrolled;

  // The cells need the host's size first.
  const restoreScroll = () => {
    if (restored && hostWidth > 0) {
      host.scrollTo({ ...restored, behavior: 'instant' });
      restored = undefined;
    }
  };

  const draw = () => {
    // A motion can end after the carousel took a layout without places.
    if (!arrangement) {
      return;
    }

    const shifts = rearrangement.getShifts();

    for (const [index, item] of arrangement.items.entries()) {
      items.giveTo(item, {
        placement: createPlacement(
          arrangement,
          index,
          position,
          shifts?.get(item),
          scroll,
        ),
      });
    }
  };

  const rearrangement = createRearrangement(slot, draw);

  const update = (moveOthers: () => void = () => {}) => {
    const layout = host.layout ?? 'multi-browse';
    const from = arrangement;
    const isArranged = layout !== 'uncontained' && layout !== 'full-screen';
    const shown = getShown(items, slot);
    const placed = new Set(isArranged ? shown : []);

    for (const item of items.get()) {
      if (!placed.has(item)) {
        items.giveTo(item, { placement: undefined });
      }
    }

    // It has no width before the first size, and while the carousel isn't
    // rendered.
    if (!isArranged || hostWidth === 0 || shown.length === 0) {
      arrangement = undefined;
      rearrangement.end();

      if (!isArranged) {
        restoreScroll();
      }

      moveOthers();
      return;
    }

    const to = new Arrangement(
      layout,
      hostWidth - 2 * PADDING,
      host.largemaxwidth ?? LARGE_MAX_WIDTHS[layout],
      shown,
    );
    arrangement = to;

    slot.style.setProperty('--_cell-width', `${to.largeWidth}px`);
    slot.style.setProperty('--_end-space', `${to.endSpace}px`);

    const before = from?.stopAt(position) ?? 0;

    // The read lays out the new cells and lets the browser snap to its item
    // before the items get their places. Otherwise Chromium draws one frame of
    // the new places at the old scroll position.
    if (from || position > 0 || restored) {
      restoreScroll();
      position = Math.abs(host.scrollLeft);
    }

    if (from) {
      const change = { from, before, to, after: to.stopAt(position) };

      if (to.differsFrom(from)) {
        rearrangement.move(change, moveOthers);
      } else {
        rearrangement.redirect(change);
        moveOthers();
      }
    } else {
      moveOthers();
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
        update();
      }
    },
    { box: 'border-box' },
  );

  return {
    update,
    getStop(item, scrolled) {
      if (!arrangement) {
        return null;
      }

      const { items: shown, largeCount, lastStop, pitch } = arrangement;
      const index = shown.indexOf(item);
      const nearest = Math.min(
        Math.max(Math.round(scrolled / pitch), index - largeCount + 1, 0),
        index,
        lastStop,
      );

      return nearest * pitch;
    },
  };
}
