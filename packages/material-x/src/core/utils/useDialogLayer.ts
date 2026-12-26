import { use, type ControlledElement } from '@ydinjs/core/element.js';

/**
 * Opens the closed dialog in its layer, as a modal dialog or not. An `initial`
 * opening isn't modal, moves no focus and has no motion. During a closing, the
 * variant that is closing continues from what is drawn, and the other one ends
 * the closing first. Either way the dialog is then above everything that is
 * open.
 *
 * Throws an `InvalidStateError` while another popover opens or closes, and
 * leaves the dialog and a running closing as they were.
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
 * From the close on, the dialog is inert. A host that leaves the document closes
 * its dialog, with no motion, unless the browser keeps the layer shown, as
 * Chromium does for `moveBefore()`.
 */
export function useDialogLayer(
  host: ControlledElement,
  layer: HTMLElement,
  dialog: HTMLDialogElement,
): OpenDialogLayer {
  let isModal = false;
  /** The end of the running closing's motion. */
  let motion: Promise<unknown> | null = null;

  const isShown = () => layer.matches(':popover-open');
  const animations = () => layer.getAnimations({ subtree: true });

  const end = () => {
    motion = null;
    dialog.inert = false;

    if (isShown()) {
      layer.hidePopover();
    }
  };

  // Every way of closing removes `open`, and the callback runs before the next
  // frame and the next input. The dialog's own events come in a later task.
  // oxlint-disable-next-line ydin/no-mutation-observer -- it observes the component's own shadow tree
  new MutationObserver(() => {
    if (dialog.open || !isShown()) {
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
    disconnected() {
      // The browser hides a layer that leaves the document. `moveBefore()` can
      // keep it shown, with the dialog as it was.
      if (!isShown()) {
        dialog.close();
        end();
      }
    },
  });

  return (modal, initial = false) => {
    if (isShown()) {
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

      // WebKit continues a transition of the backdrop that leaves the top layer
      // from an outdated value, unless its animation has been written to.
      for (const animation of animations()) {
        // oxlint-disable-next-line no-self-assign -- the write is the point
        animation.currentTime = animation.currentTime;
      }

      layer.hidePopover();

      if (modal !== isModal) {
        // Reads the style without the layer, so that the opening starts anew.
        dialog.getBoundingClientRect();
      }
    }

    layer.showPopover();
    motion = null;
    dialog.inert = false;
    isModal = modal;

    if (initial) {
      // The attribute alone opens the dialog with no move of focus.
      dialog.open = true;

      for (const animation of animations()) {
        animation.finish();
      }
    } else if (modal) {
      dialog.showModal();
    } else {
      dialog.show();
    }
  };
}
