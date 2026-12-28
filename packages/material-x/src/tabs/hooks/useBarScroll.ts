import type { ControlledElement } from '@ydinjs/core/element.js';

/** What {@link useBarScroll} gives a tabs container. */
export type BarScroll = Readonly<{
  /**
   * Scrolls the bar along its inline axis, and nothing else, until the selected
   * item is wholly in view, or its start where the item is wider than the bar.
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
 * The scroll position of a tabs container's `bar`. It starts where the visitor
 * scrolled the bar of the declarative root, and otherwise with the selected
 * item in view.
 *
 * @param scrolled - The `scrollLeft` of the declarative root's bar, or 0.
 * @param getSelectedBox - Reads the box of the selected item, if there is one
 * and it isn't laid out without its sheet.
 */
export function useBarScroll(
  host: ControlledElement,
  bar: HTMLElement,
  scrolled: number,
  getSelectedBox: () => DOMRect | undefined,
): BarScroll {
  // The visitor's position, until the new bar has it.
  let kept = scrolled;
  let isStarted = false;
  // Where the bar itself went before its first position. Anywhere else, the
  // visitor scrolled it.
  let own = 0;

  const isScrollable = () => host.getAttribute('layout') === 'scrollable';

  const restore = () => {
    if (kept !== 0) {
      bar.scrollTo({ left: kept, behavior: 'instant' });
      kept = 0;
    }
  };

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

    bar.scrollBy({ left: shift, behavior });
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

    restore();

    if (getSelectedBox()) {
      isStarted = true;
      observer.disconnect();

      if (bar.scrollLeft === own) {
        reveal('instant');
      }
    }
  };

  return {
    revealSelected() {
      if (isScrollable()) {
        // The visitor's position comes first, so that it doesn't replace this
        // one in the next frame.
        restore();

        if (isStarted) {
          reveal();
        } else {
          // The item that the page selects comes before the visitor's position,
          // also when the bar can show it only once it has its sheet. An
          // animation would still be on its way in the first frame.
          reveal('instant');
          own = bar.scrollLeft;
        }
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
