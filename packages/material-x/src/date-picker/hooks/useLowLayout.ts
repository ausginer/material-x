import { use, type ControlledElement } from '@ydinjs/core/element.js';

/**
 * The windows in which the days would be lower than 48px below the header, and
 * that are wide enough for the header beside the month.
 */
const LOW_WINDOW = matchMedia('(min-width: 560px) and (height < 564px)');

/**
 * Gives `dialog` the class `low` while the window is low, and follows the
 * window while the host is in the document. Returns the function that reads the
 * window, for an opening.
 *
 * The sheet has no media query for it, because WebKit gives an element that
 * joins the page a media query's result from before the window changed
 * (https://bugs.webkit.org/show_bug.cgi?id=328087), and Firefox one that joins
 * it again.
 */
export function useLowLayout(
  host: ControlledElement,
  dialog: HTMLDialogElement,
): () => void {
  const update = () => {
    dialog.classList.toggle('low', LOW_WINDOW.matches);
  };

  use(host, {
    connected() {
      update();
      LOW_WINDOW.addEventListener('change', update);
    },
    disconnected() {
      LOW_WINDOW.removeEventListener('change', update);
    },
  });

  return update;
}
