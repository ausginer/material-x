import { use, type ControlledElement } from '@ydinjs/core/element.js';
import type { SearchViewLike } from '../search-view.ts';

/**
 * Takes the place of `dialog`, a docked view's, from the page's anchor, as two
 * lengths, which the sheet bounds by the window. With `anchor()` itself,
 * Chromium and Firefox move the dialog with the page's scroll, past any bound
 * (`repo:RD-113`). The dialog takes it again when the window's size changes.
 *
 * It also takes the anchor's width, at which the sheet starts the header.
 *
 * @param anchor - The element of the shadow tree that the sheet places on the
 *   page's anchor.
 * @returns The function that takes the place now and in the next frames.
 */
export function useDockedPlace(
  host: ControlledElement & SearchViewLike,
  dialog: HTMLDialogElement,
  anchor: HTMLElement,
): () => void {
  let resizing = new AbortController();

  // The lengths are read from an element that has a box only during the read.
  // An anchored element keeps the scroll offset that its anchor had when its
  // box began, so in Chromium an open dialog gives the anchor's place from
  // before the page scrolled.
  //
  // The element is a popover, because the top layer places it in the window.
  // Otherwise a transform, a filter or containment that the page gives the
  // dialog makes the dialog its containing block, and a transform also moves
  // and scales its box.
  const readPlace = () => {
    // A removed view and one under the host's `hidden` have no box, and the
    // dialog keeps the place it had. A closing one is still drawn, and the
    // sheet no longer places `anchor` in it.
    if (host.layout !== 'docked' || !dialog.open || !dialog.checkVisibility()) {
      return;
    }

    // The browser refuses to show a popover, with an error, while another one
    // opens or closes. So the element is given a box whether it is shown or
    // not. A box in the dialog is at the same place, unless the page has an
    // effect on the dialog, and then the reads of the next frames correct it.
    anchor.style.display = 'block';
    try {
      anchor.showPopover();
    } catch {}
    const { top, left, width, height } = anchor.getBoundingClientRect();
    anchor.hidePopover();
    anchor.style.display = '';

    // The read is in the window's pixels, and a CSS `zoom` multiplies the
    // dialog's lengths. The sheet makes the element 100px tall, so its height
    // in the window gives the zoom.
    const zoom = height / 100;
    dialog.style.setProperty('--_anchor-top', `${top / zoom}px`);
    dialog.style.setProperty('--_anchor-center', `${left / zoom}px`);
    dialog.style.setProperty('--_anchor-width', `${width / zoom}px`);
  };

  // The page may move the anchor after the view's listener, in the same
  // change. The next frame's callbacks run after the page's listeners. The
  // frame after that also follows a `ResizeObserver` and a framework that
  // renders in a task of its own.
  const readPlaceInNextFrames = () => {
    requestAnimationFrame(() => {
      readPlace();
      requestAnimationFrame(readPlace);
    });
  };

  use(host, {
    connected: () => {
      // Nothing is painted between the event and the next frame's callbacks,
      // so the event itself needs no read.
      host.ownerDocument.defaultView?.addEventListener(
        'resize',
        readPlaceInNextFrames,
        { signal: resizing.signal },
      );
    },
    disconnected() {
      resizing.abort();
      resizing = new AbortController();
    },
  });

  return () => {
    readPlace();
    readPlaceInNextFrames();
  };
}
