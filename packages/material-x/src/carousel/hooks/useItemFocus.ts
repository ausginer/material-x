import { setAttribute } from '@ydinjs/core/attribute.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { useRovingTabindex } from '@ydinjs/core/controllers/useRovingTabindex.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import type { CarouselLike } from '../carousel-like.ts';
import { type CarouselItemHost, carouselItems } from '../utils.ts';
import type { CarouselArrangement } from './useArrangement.ts';

const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');

/**
 * Makes the carousel's interactive items one tab stop, whose arrow keys follow
 * the carousel's axis, and scrolls to a stop at which the item with visible
 * focus is large. With no item that takes focus, the host is the tab stop, by
 * a `tabindex` that the page's own replaces.
 *
 * @returns The function that takes the items after each change of them.
 */
export function useItemFocus(
  host: CarouselLike & ControlledElement,
  getStop: CarouselArrangement['getStop'],
): (items: readonly CarouselItemHost[]) => void {
  let items: readonly CarouselItemHost[] = [];
  // The host's `tabindex` as the component wrote it last.
  let written: string | null = null;

  // The scroll position before the key that is being handled, or `null`.
  let keyPosition: number | null = null;

  // Scrolls from `position` to the nearest stop at which the item is large. The
  // browser's own scroll at a focus, which brings only the box into view, may
  // have moved the carousel since, and isn't painted yet.
  const reveal = (item: CarouselItemHost, position: number) => {
    const stop = getStop(item, Math.abs(position));

    if (stop === null) {
      return;
    }

    if (host.scrollLeft !== position) {
      host.scrollTo({ left: position, behavior: 'instant' });
    }

    host.scrollTo({
      left: getComputedStyle(host).direction === 'rtl' ? -stop : stop,
      behavior: REDUCED_MOTION.matches ? 'instant' : 'smooth',
    });
  };

  // These two run before and after the roving controller's listener.
  host.addEventListener('keydown', () => {
    keyPosition = host.scrollLeft;
  });

  const updateTabStop = useRovingTabindex<CarouselItemHost>(host, {
    isItem: (element): element is CarouselItemHost =>
      !!carouselItems.get(element)?.setTabStop,
    getAxis: () => (host.layout === 'full-screen' ? 'vertical' : 'horizontal'),
    stopAtEnds: true,
    onKeyFocus(item) {
      reveal(item, keyPosition!);
    },
    // The controller reads the slot apart from the carousel, so an item may
    // not be joined yet, or be held by another carousel since.
    applyTabStop(item, isTabStop) {
      if (items.includes(item)) {
        carouselItems.get(item)!.setTabStop!(isTabStop);
      }
    },
  });

  host.addEventListener('keydown', () => {
    keyPosition = null;
  });

  const writeHostTabIndex = () => {
    const current = host.getAttribute('tabindex');

    if (current !== null && current !== written) {
      return;
    }

    const takesFocus = items.some(
      (item) =>
        carouselItems.get(item)!.setTabStop &&
        !item.hidden &&
        !item.hasAttribute('disabled'),
    );
    // Not `-1`, which takes the slotted items out of the tab order too. Firefox
    // makes a scroll container a tab stop of its own, before its items.
    written = takesFocus ? null : '0';
    setAttribute(host, 'tabindex', written);
  };

  useConnected(host, writeHostTabIndex);

  host.addEventListener('focusin', ({ target }) => {
    const item = items.find((element) => element === target);

    // A key's focus is revealed by `onKeyFocus`.
    if (
      !item ||
      keyPosition !== null ||
      !carouselItems.get(item)!.hasVisibleFocus?.()
    ) {
      return;
    }

    // After the browser's own scroll, which can follow the event.
    requestAnimationFrame(() => {
      reveal(item, host.scrollLeft);
    });
  });

  return (next) => {
    items = next;
    updateTabStop();
    writeHostTabIndex();
  };
}
