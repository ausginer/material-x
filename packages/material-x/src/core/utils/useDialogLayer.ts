import { use, type ControlledElement } from '@ydinjs/core/element.js';
import { openDialog } from './focusDialog.ts';

/**
 * Opens the dialog in its layer, as a modal dialog or not. An `initial` opening
 * isn't modal, moves no focus and has no motion. During a closing, the variant
 * that is closing continues from what is drawn, and the other one ends the
 * closing first. Either way a dialog whose layer is shown is then above
 * everything that is open.
 *
 * On an open dialog, only the other variant of an in-page dialog may be asked
 * for. The dialog then changes its variant with no motion and no `close`, and
 * is above everything that is open when it becomes modal. Focus in the dialog
 * goes back to the element that had it. The dialog itself gets the focus when
 * that element takes none again, or is outside a dialog that becomes modal: a
 * control could be pressed by the next key, which was meant for something else.
 *
 * Any other opening of an in-page dialog moves no focus into the dialog and
 * scrolls nothing, and one of a dialog in the shown layer focuses the dialog
 * itself. Moving focus to an element in it is the caller's.
 *
 * Throws an `InvalidStateError` while another popover opens or closes, and
 * leaves the dialog and a running closing as they were. An opening that doesn't
 * show the layer never throws.
 */
export type OpenDialogLayer = (modal: boolean, initial?: boolean) => void;

/**
 * The element that has focus, inside the open shadow trees of the element that
 * its document names. The search starts in the tree of `host` and goes outwards
 * to the first tree with an active element, because a closed tree around the
 * host hides the elements in it from the trees outside.
 */
function findFocused(host: HTMLElement): HTMLElement | null {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  let root = host.getRootNode() as Document | ShadowRoot;

  while (!root.activeElement && root instanceof ShadowRoot) {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    root = root.host.getRootNode() as Document | ShadowRoot;
  }

  let element = root.activeElement;

  while (element?.shadowRoot?.activeElement) {
    element = element.shadowRoot.activeElement;
  }

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return element as HTMLElement | null;
}

/**
 * Whether `focused`, the element that has focus, is in `dialog` as the page is
 * drawn. `:focus-within` sees through closed shadow trees, and doesn't match for
 * an `<iframe>` that has the focus.
 */
function hasFocus(
  dialog: HTMLDialogElement,
  focused: HTMLElement | null,
): boolean {
  let node: Node | null | undefined = focused;

  while (node && node !== dialog) {
    node =
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      (node as Element).assignedSlot ??
      node.parentNode ??
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      (node as ShadowRoot).host;
  }

  return !!node || dialog.matches(':focus-within');
}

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
  /** The native `close` events to come of changes of variant. */
  let changes = 0;

  const isShown = () => layer.matches(':popover-open');
  const isDrawnInPage = () => layer.classList.contains('in-page');
  // An animation of the page's own can be infinite: the closing would never end,
  // and `finish()` throws on that.
  const transitions = () =>
    layer
      .getAnimations({ subtree: true })
      .filter((animation) => animation instanceof CSSTransition);
  const finish = () => {
    for (const transition of transitions()) {
      transition.finish();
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
      transitions().map(async ({ finished }) => await finished),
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
    const focused = isChange ? findFocused(host) : null;
    const hadFocus = isChange && hasFocus(dialog, focused);
    const isKept = () => findFocused(host) === focused;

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
      // from an outdated value, unless the transition has been written to.
      for (const transition of transitions()) {
        // oxlint-disable-next-line no-self-assign -- the write is the point
        transition.currentTime = transition.currentTime;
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
    // A closing left it inert.
    dialog.inert = false;
    isModal = modal;

    if (initial && !isChange) {
      // The attribute alone opens the dialog with no move of focus.
      dialog.open = true;
    } else {
      openDialog(
        dialog,
        modal,
        isChange || !showsLayer ? [dialog] : dialog.children,
      );
    }

    if (isChange) {
      // The native close moves focus out of the dialog, and Chromium's `show()`
      // of the inert dialog takes it from any element. An element that still has
      // it isn't focused again, because Chromium then takes it from the field
      // inside a frame.
      if ((hadFocus || !modal) && !isKept()) {
        // Firefox stops at a scroller for Tab, and refuses its `focus()`. A
        // lasting `tabindex` would add a stop in the other engines.
        const isOwn = dialog.contains(focused);

        if (isOwn) {
          focused!.tabIndex = -1;
        }

        focused?.focus({ preventScroll: true });

        if (isOwn) {
          focused!.removeAttribute('tabindex');
        }

        if (!hadFocus && !isKept()) {
          // Nothing had focus, because the page was inert, and the native close
          // gave it to the element that had it at the opening.
          dialog.focus({ preventScroll: true });
          dialog.blur();
        }
      }

      if (hadFocus ? !isKept() : modal) {
        dialog.focus({ preventScroll: true });
      }
    }

    if (initial || isChange) {
      finish();
    }
  };
}
