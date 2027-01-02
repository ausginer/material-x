import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { use, type ControlledElement } from '@ydinjs/core/element.js';

/** Where the dial stands: below the hour and the minute, or beside them. */
export type DialOrientation = 'auto' | 'vertical' | 'horizontal';

/** The windows in which `auto` is horizontal. */
const WIDE_WINDOW = matchMedia('(min-width: 600px)');

/**
 * Gives `dialog` the class `horizontal` by the host's `orientation` and, in
 * `auto`, by the window, which it follows while the host is in the document.
 * Returns the function that reads the window, for an opening: the browser tells
 * of a change only at the next frame.
 *
 * The sheet has no media query for it, because WebKit gives an element that
 * joins the page a media query's result from before the window changed
 * (https://bugs.webkit.org/show_bug.cgi?id=328087), and Firefox one that joins
 * it again.
 */
export function useOrientation(
  host: ControlledElement & Readonly<{ orientation: DialOrientation | null }>,
  dialog: HTMLDialogElement,
): () => void {
  const update = () => {
    dialog.classList.toggle(
      'horizontal',
      host.orientation === 'horizontal' ||
        (host.orientation !== 'vertical' && WIDE_WINDOW.matches),
    );
  };

  use(host, {
    connected() {
      update();
      WIDE_WINDOW.addEventListener('change', update);
    },
    disconnected() {
      WIDE_WINDOW.removeEventListener('change', update);
    },
  });
  useAttributes(host, { orientation: update });

  return update;
}
