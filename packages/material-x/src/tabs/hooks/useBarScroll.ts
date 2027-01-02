import type { ControlledElement } from '@ydinjs/core/element.js';

/** What {@link useBarScroll} gives a tabs container. */
export type BarScroll = Readonly<{
  /**
   * Scrolls the bar along its inline axis, and nothing else, until the selected
   * item is wholly in view, or its start where the item is wider than the bar.
   * Before the bar has its first scroll position, it does nothing.
   */
  revealSelected: () => void;
  /**
   * Gives a scrollable bar its first scroll position in the next frame that
   * draws it. Once a frame has drawn the bar with a selected item, it does
   * nothing. The container calls it after each change of its items, of their
   * selection and of its layout.
   */
  start: () => void;
  /**
   * Gives a scrollable bar its first scroll position now, if it has none. The
   * container calls it in each frame that draws a selected item with its sheet
   * for the first time, because that frame can come after the bar's own.
   */
  takePosition: () => void;
}>;

/**
 * The scroll position of a tabs container's `bar`. In the first frame that
 * draws a selected item with its sheet, the item is in view if the page selected
 * it, or if the visitor hasn't scrolled the bar, before or after the upgrade.
 * Otherwise the bar stays where the visitor scrolled it. The bar doesn't move
 * for an item before that frame, so any place but its start is the visitor's.
 *
 * @param scrolled - The `scrollLeft` of the declarative root's bar, or 0.
 * @param getSelectedBox - Reads the box of the selected item, if there is one
 * and it isn't laid out without its sheet.
 * @param isSelectedByPage - Whether the page selected that item, and didn't add
 * it selected.
 */
export function useBarScroll(
  host: ControlledElement,
  bar: HTMLElement,
  scrolled: number,
  getSelectedBox: () => DOMRect | undefined,
  isSelectedByPage: () => boolean,
): BarScroll {
  // The visitor's position, until the new bar has it.
  let kept = scrolled;
  let isStarted = false;

  const isScrollable = () => host.getAttribute('layout') === 'scrollable';

  // Chromium and WebKit round a scroll position to whole pixels, and Firefox
  // keeps the fraction, so the shift is rounded away from the item's edges: no
  // engine then leaves part of the item out of view.
  const reveal = (behavior?: ScrollBehavior) => {
    const box = getSelectedBox();

    // A hidden item has no box.
    if (!box?.width) {
      return;
    }

    const view = bar.getBoundingClientRect();
    const left = Math.floor(box.left - view.left);
    const right = Math.ceil(box.right - view.right);
    let shift = 0;

    if (box.width > view.width) {
      shift = getComputedStyle(bar).direction === 'rtl' ? right : left;
    } else if (left < 0) {
      shift = left;
    } else if (right > 0) {
      shift = right;
    }

    // In Firefox, a smooth scroll that changes no position ends the one under way
    // further on than the script reads, and the item can then be out of view
    // (#1378). Instant moves that change it, in one task, leave the bar at the
    // last one, and no frame draws the others. They go to both ends of the bar,
    // because it can be at one of them already, and because a shorter move can
    // change nothing in a bar that the page makes snap. A shift of one pixel can
    // be a rounding error at an end, which changes nothing either. Once Firefox
    // stops at the place that it is asked for, the call below is enough.
    if (
      Math.abs(shift) <= 1 &&
      !behavior &&
      getComputedStyle(bar).scrollBehavior === 'smooth'
    ) {
      // The item's place is read before the first move. The browser limits the
      // other two to the bar's ends, in both directions of the text.
      for (const place of [
        -bar.scrollWidth,
        bar.scrollWidth,
        bar.scrollLeft + shift,
      ]) {
        bar.scrollTo({ left: place, behavior: 'instant' });
      }

      return;
    }

    // Not `scrollBy`: after a new first tab has joined, WebKit does nothing for
    // one that ends exactly at the bar's start (#1328).
    bar.scrollTo({ left: bar.scrollLeft + shift, behavior });
  };

  // Its callback runs after a frame's layout and before the frame is drawn. A
  // closed `<details>` delays it until the frame that shows the bar, and a bar
  // under `display: none` reports no width. It isn't `useResizeObserver`,
  // which observes at each connection, because only the first frame counts.
  const observer = new ResizeObserver(([entry]) => {
    if (entry!.contentRect.width > 0) {
      takePosition();
    }
  });

  const takePosition = () => {
    if (isStarted || !isScrollable()) {
      return;
    }

    if (kept !== 0) {
      bar.scrollTo({ left: kept, behavior: 'instant' });
      kept = 0;
    }

    if (getSelectedBox()) {
      isStarted = true;
      observer.disconnect();

      if (isSelectedByPage() || bar.scrollLeft === 0) {
        // An animation would still be under way when this frame is drawn.
        reveal('instant');
      }
    }
  };

  return {
    revealSelected() {
      if (isStarted && isScrollable()) {
        reveal();
      }
    },
    start() {
      if (!isStarted && isScrollable()) {
        // An element that is observed already isn't reported again.
        observer.disconnect();
        observer.observe(bar);
      }
    },
    takePosition,
  };
}
