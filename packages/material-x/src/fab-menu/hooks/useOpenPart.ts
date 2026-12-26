import {
  internals,
  use,
  type ControlledElement,
} from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';

/** The elements of the FAB menu's shadow tree that open and close. */
export type OpenPart = Readonly<{
  /** The FAB, which opens the popover. */
  fab: HTMLElement;
  /** The `manual` popover around `popover`. */
  layer: HTMLElement;
  /** The `auto` popover that holds the close button and the items. */
  popover: HTMLElement;
  /** The button that takes the FAB's place while the popover is open. */
  close: HTMLElement;
  /** The scroll container of the items. */
  list: HTMLElement;
}>;

/**
 * Opens the FAB menu's popover from its FAB and closes it from its close
 * button, moves focus between the two buttons, and keeps the custom state
 * `open` and the FAB's expanded state. Each opening scrolls the items to their
 * end, which is next to the FAB.
 *
 * An `auto` popover leaves the top layer when it closes, before its closing is
 * drawn. So the layer around it stays shown until the motion has ended, and
 * the FAB menu is closing while the layer is shown without the state `open`.
 * The styles read the two in the same way.
 */
export function useOpenPart(
  host: ControlledElement,
  { fab, layer, popover, close, list }: OpenPart,
): void {
  const innards = internals(host);

  const reflectOpen = (isOpen: boolean) => {
    toggleState(innards, 'open', isOpen);
    fab.setAttribute('aria-expanded', String(isOpen));
    // The closing popover is still drawn, and takes no press and no focus.
    popover.inert = !isOpen;
  };

  const isLayerShown = () => layer.matches(':popover-open');

  // The close button's motion is the last to end. The read computes the style,
  // so the list has the transitions that the close has just started. A new
  // opening cancels them, which settles their promises too.
  const hideLayerAfterMotion = async () => {
    await Promise.allSettled(
      close.getAnimations().map(async ({ finished }) => await finished),
    );

    // A layer that has left the document is hidden and can't be hidden again.
    if (!innards.states.has('open') && isLayerShown()) {
      layer.hidePopover();
    }
  };

  // Each close runs it, whether by `Escape`, a press outside or the FAB menu,
  // and before the popover's own return of focus. So the state is off, and the
  // FAB can take focus, when focus returns to it.
  popover.addEventListener('beforetoggle', ({ newState }) => {
    const isOpen = newState === 'open';
    // Read before the popover is inert.
    const hasFocus = popover.matches(':focus-within');

    reflectOpen(isOpen);

    if (isOpen) {
      return;
    }

    // The popover's own return isn't enough. It returns focus to the element
    // that had it before, and a press gives the FAB none in WebKit.
    if (hasFocus) {
      fab.focus({ preventScroll: true });
    }

    void hideLayerAfterMotion();
  });

  use(host, {
    // The browser closes a popover that leaves the document and fires no
    // `beforetoggle`. `moveBefore()` may leave it open.
    disconnected() {
      reflectOpen(popover.matches(':popover-open'));
    },
  });

  fab.addEventListener('click', () => {
    // A popover that is out of the document can't be shown.
    if (!host.isConnected) {
      return;
    }

    // An opening during closing finds the layer shown.
    if (!isLayerShown()) {
      layer.showPopover();
    }

    popover.showPopover();
    // A scroll position can outlive the close.
    list.scrollTop = list.scrollHeight;
    close.focus();
  });

  close.addEventListener('click', () => {
    popover.hidePopover();
  });
}
