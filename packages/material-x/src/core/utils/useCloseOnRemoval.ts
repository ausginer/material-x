import { use, type ControlledElement } from '@ydinjs/core/element.js';

/**
 * Closes `dialog`, the open native modal dialog of the host's shadow tree, when
 * the page removes or moves the host or an element around it. The browser takes
 * such a dialog out of the top layer, leaves it open and fires nothing. The
 * dialog fires its `close`, and has no box when the page's call returns.
 *
 * A dialog that the browser keeps modal stays open, as in Chromium after
 * `moveBefore()`.
 */
export function useCloseOnRemoval(
  host: ControlledElement,
  dialog: HTMLDialogElement,
): void {
  use(host, {
    disconnected() {
      if (!dialog.open || dialog.matches(':modal')) {
        return;
      }

      dialog.close();

      // Chromium starts the closing motion of a moved dialog whose style was
      // read at its new place, and would draw it in the page. The dialog's own
      // transitions keep its box, and all other motion in it ends with the box.
      // An animation of the page's own can be infinite, and `finish()` throws
      // on that.
      for (const animation of dialog.getAnimations()) {
        if (animation instanceof CSSTransition) {
          animation.finish();
        }
      }
    },
  });
}
