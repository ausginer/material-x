import { useRovingTabindex } from '@ydinjs/core/controllers/useRovingTabindex.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import { AttributeClaimer } from '@ydinjs/core/utils/AttributeClaimer.js';
import type { CarouselLike } from '../carousel-like.ts';
import { carouselItemContext, type CarouselItems, getShown } from '../utils.ts';
import type { CarouselArrangement } from './useArrangement.ts';

const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');

/**
 * Makes the carousel's interactive items one tab stop, whose arrow keys follow
 * the carousel's axis, and scrolls to a stop at which the item with visible
 * focus is large. With no item that takes focus, the host is the tab stop, by
 * a default `tabindex`: one that the page writes stands, whatever its value.
 *
 * @returns The function that follows a change of the items, of their `hidden`
 * or `disabled`, or of the `hidden` of a slot that passes them on.
 */
export function useItemFocus(
  host: CarouselLike & ControlledElement,
  slot: HTMLSlotElement,
  items: CarouselItems,
  getStop: CarouselArrangement['getStop'],
): () => void {
  const claims = new AttributeClaimer(host);
  // The scroll position before the key that is being handled, or `null`.
  let keyPosition: number | null = null;

  const isInteractive = (item: ControlledElement) =>
    carouselItemContext.get(item)!.accepts('tabStop');

  const getInteractive = () => items.get().filter(isInteractive);

  // Scrolls from `position` to the nearest stop at which the item is large. The
  // browser's own scroll at a focus, which brings only the box into view, may
  // have moved the carousel since, and isn't painted yet.
  const reveal = (item: ControlledElement, position: number) => {
    const stop = getStop(item, Math.abs(position));

    if (stop === null) {
      return;
    }

    if (host.scrollLeft !== position) {
      host.scrollTo({ left: position, behavior: 'instant' });
    }

    // A scroll that has just started doesn't show in `scrollLeft` yet. A smooth
    // scroll back to the position that is read would then end it halfway in
    // Firefox, and an instant one ends it at the stop. The browser rounds the
    // position that is read, so it can be off the stop by less than a pixel.
    const isAtStop = Math.abs(Math.abs(position) - stop) < 1;

    host.scrollTo({
      left: getComputedStyle(host).direction === 'rtl' ? -stop : stop,
      behavior: isAtStop || REDUCED_MOTION.matches ? 'instant' : 'smooth',
    });
  };

  // This listener and the next one run before and after the controller's.
  host.addEventListener('keydown', () => {
    keyPosition = host.scrollLeft;
  });

  const updateTabStop = useRovingTabindex(host, getInteractive, {
    getAxis: () => (host.layout === 'full-screen' ? 'vertical' : 'horizontal'),
    stopAtEnds: true,
    onKeyFocus(item) {
      reveal(item, keyPosition!);
    },
    applyTabStop(item, tabStop) {
      items.giveTo(item, { tabStop });
    },
  });

  host.addEventListener('keydown', () => {
    keyPosition = null;
  });

  host.addEventListener('focusin', ({ target }) => {
    const item = getInteractive().find((element) => element === target);

    // A key's focus is revealed by `onKeyFocus`.
    if (!item || keyPosition !== null) {
      return;
    }

    // After the browser's own scroll, which can follow the event. A key can have
    // moved the focus on by then.
    requestAnimationFrame(() => {
      if (item.matches(':state(focus-visible)')) {
        reveal(item, host.scrollLeft);
      }
    });
  });

  return () => {
    updateTabStop();
    claims.set({
      // Not `-1`, which takes the slotted items out of the tab order too.
      // Firefox makes a scroll container a tab stop of its own, before its
      // items.
      tabindex: getShown(items, slot).some(
        (item) => isInteractive(item) && !item.hasAttribute('disabled'),
      )
        ? null
        : '0',
    });
  };
}
