import { use, type ControlledElement } from '@ydinjs/core/element.js';

/**
 * Opens the dialog in its layer, as a modal dialog or not. An `initial` opening
 * isn't modal, moves no focus and has no motion. During a closing, the variant
 * that is closing continues from what is drawn, and the other one ends the
 * closing first. Either way a dialog whose layer is shown is then above
 * everything that is open.
 *
 * On an open dialog, only the other variant of an in-page dialog may be asked
 * for. The dialog then changes its variant with no motion and no `close`. The
 * focus stays where it is, but for the page's, which a change to the modal
 * dialog leaves to the caller to move.
 *
 * Throws an `InvalidStateError` while another popover opens or closes, and
 * leaves the dialog and a running closing as they were. An opening that doesn't
 * show the layer never throws.
 */
export type OpenDialogLayer = (modal: boolean, initial?: boolean) => void;

/**
 * Keeps `dialog`, the native dialog of the host's shadow tree, drawn at its
 * place above the page until its closing motion has ended, whatever closes it.
 * `layer` is the `<div popover="manual">` around it: it enters the top layer
 * before the dialog opens and leaves it when the motion ends, so what was opened
 * over the dialog stays over it. The sheet `core/styles/dialog-layer` styles the
 * layer and draws the modal dialog's scrim as its backdrop.
 *
 * The motion is the component's: the transitions that its sheet starts in the
 * layer when the dialog loses `open`. The component's sheet also gives the
 * dialog a `display` and a fixed position in every state, because a hidden
 * layer already hides the dialog.
 *
 * With `isInPage`, the standard dialog is a box of the page's layout, and the
 * layer isn't shown for it. The layer has the class `in-page` instead, from the
 * opening until the closing motion has ended, and the component's sheet draws
 * the dialog by `.layer.in-page` as by `.layer:popover-open`.
 *
 * From the close on, the dialog is inert. A host that leaves the document closes
 * its dialog, with no motion, unless the browser keeps the layer shown, as
 * Chromium does for `moveBefore()`. An open in-page dialog has no layer to lose,
 * so it stays open, and is drawn in its new place with no motion.
 */
export function useDialogLayer(
  host: ControlledElement,
  layer: HTMLElement,
  dialog: HTMLDialogElement,
  isInPage = false,
): OpenDialogLayer {
  let isModal = false;
  /** The end of the running closing's motion. */
  let motion: Promise<unknown> | null = null;
  /** The element that took focus last in the dialog, slotted ones included. */
  let focused: HTMLElement | null = null;
  /** The native `close` events to come of changes of variant. */
  let changes = 0;

  const isShown = () => layer.matches(':popover-open');
  const isDrawnInPage = () => layer.classList.contains('in-page');
  const animations = () => layer.getAnimations({ subtree: true });
  const finish = () => {
    for (const animation of animations()) {
      animation.finish();
    }
  };

  const end = () => {
    motion = null;
    dialog.inert = false;
    layer.classList.remove('in-page');

    if (isShown()) {
      layer.hidePopover();
    }
  };

  if (isInPage) {
    dialog.addEventListener(
      'focusin',
      ({ target }) => {
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        focused = target as HTMLElement;
      },
      true,
    );
    // The capture phase of the layer comes before every listener of the dialog.
    layer.addEventListener(
      'close',
      (event) => {
        if (event.target === dialog && changes > 0) {
          changes -= 1;
          event.stopPropagation();
        }
      },
      true,
    );
  }

  // Every way of closing removes `open`, and the callback runs before the next
  // frame and the next input. The dialog's own events come in a later task.
  // oxlint-disable-next-line ydin/no-mutation-observer -- it observes the component's own shadow tree
  new MutationObserver(() => {
    if (dialog.open || !(isShown() || isDrawnInPage())) {
      return;
    }

    dialog.inert = true;

    // A transition that is canceled, as by `hidden` on the host, rejects.
    const closing = Promise.allSettled(
      animations().map(async ({ finished }) => await finished),
    );

    motion = closing;
    void closing.then(() => {
      // An opening or a later closing has taken this one's place.
      if (motion === closing) {
        end();
      }
    });
  }).observe(dialog, { attributeFilter: ['open'] });

  use(host, {
    connected() {
      // The browser starts the opening's motion again in the new place.
      if (dialog.open && isDrawnInPage()) {
        finish();
      }
    },
    disconnected() {
      // The browser hides a layer that leaves the document. `moveBefore()` can
      // keep it shown, with the dialog as it was.
      if (!isShown() && !(dialog.open && isDrawnInPage())) {
        dialog.close();
        end();
      }
    },
  });

  return (modal, initial = false) => {
    const showsLayer = modal || !isInPage;
    const isChange = dialog.open;
    const hadFocus = isChange && dialog.matches(':focus-within');

    if (isChange) {
      if (modal) {
        // Throws while another popover opens or closes, before anything changes.
        layer.showPopover();
      }

      // The native methods throw on a dialog that the other one opened. The
      // close returns focus to the element that had it at the opening, which the
      // native method below records again.
      changes += 1;
      dialog.close();
      layer.classList.toggle('in-page', !modal);

      if (!modal) {
        layer.hidePopover();
      }
    } else if (isShown() || isDrawnInPage()) {
      if (showsLayer) {
        // While another popover opens or closes, the layer can be hidden and not
        // shown again. The closed dialog, as a popover, throws then, before the
        // layer changes. Inert, it takes no focus.
        dialog.inert = true;
        dialog.popover = 'manual';

        try {
          dialog.showPopover();
        } finally {
          // Hides it too.
          dialog.popover = null;
        }
      }

      // WebKit continues a transition of the backdrop that leaves the top layer
      // from an outdated value, unless its animation has been written to.
      for (const animation of animations()) {
        // oxlint-disable-next-line no-self-assign -- the write is the point
        animation.currentTime = animation.currentTime;
      }

      if (isShown()) {
        layer.hidePopover();
      }

      if (modal !== isModal) {
        layer.classList.remove('in-page');
        // Reads the style without the layer, so that the opening starts anew.
        dialog.getBoundingClientRect();
      }
    }

    if (!showsLayer) {
      layer.classList.add('in-page');
    } else if (!isShown()) {
      layer.showPopover();
    }

    motion = null;
    // Inert, a dialog that changes its variant takes no focus as it opens.
    dialog.inert = isChange;
    isModal = modal;

    if (initial && !isChange) {
      // The attribute alone opens the dialog with no move of focus.
      dialog.open = true;
    } else if (modal) {
      dialog.showModal();
    } else {
      dialog.show();
    }

    if (isChange) {
      dialog.inert = false;

      if (hadFocus) {
        focused!.focus({ preventScroll: true });
      } else if (!modal) {
        // Nothing had focus, because the page was inert, and the native close
        // gave it to the element that had it at the opening.
        dialog.focus({ preventScroll: true });
        dialog.blur();
      }
    }

    if (initial || isChange) {
      finish();
    }
  };
}
