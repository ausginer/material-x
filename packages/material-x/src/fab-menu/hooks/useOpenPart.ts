import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import {
  internals,
  use,
  type ControlledElement,
} from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';

/** The elements of the FAB menu's shadow tree that open and close. */
export type OpenPart = Readonly<{
  /** The FAB, which opens the popover and closes it. */
  fab: HTMLElement;
  /** The close icon in the FAB. */
  glyph: Element;
  /** The `manual` popover around `popover`. */
  layer: HTMLElement;
  /** The `auto` popover that holds the FAB and the items. */
  popover: HTMLElement;
  /** The scroll container of the items. */
  list: HTMLElement;
}>;

/**
 * Opens and closes the FAB menu's popover from its FAB, and keeps the custom
 * state `open` and what the FAB has of it: its expanded state, and `tonal`,
 * which only a closed FAB takes from the host. Each opening scrolls the items to
 * their end, which is next to the FAB.
 *
 * A held Enter or Space presses the FAB at most once. A native button acts at
 * each repeat of Enter, so a held key would open and close the FAB menu in turn,
 * also when it was first pressed on an item whose `click` moved focus to the FAB.
 *
 * An `auto` popover leaves the top layer when it closes, before its closing is
 * drawn. So the layer around it stays shown until the motion has ended, and
 * the FAB menu is closing while the layer is shown without the state `open`.
 * The styles read the two in the same way.
 */
export function useOpenPart(
  host: ControlledElement,
  { fab, glyph, layer, popover, list }: OpenPart,
): void {
  const innards = internals(host);

  const isPopoverOpen = () => popover.matches(':popover-open');
  const isLayerShown = () => layer.matches(':popover-open');

  // Without `tonal`, the FAB has the colors of the close button.
  const reflectTonal = () => {
    fab.toggleAttribute(
      'tonal',
      host.hasAttribute('tonal') && !innards.states.has('open'),
    );
  };

  const reflectOpen = (isOpen: boolean) => {
    toggleState(innards, 'open', isOpen);
    fab.setAttribute('aria-expanded', String(isOpen));
    // The closing items are still drawn, and take no press and no focus.
    list.inert = !isOpen;
    reflectTonal();
  };

  // The close icon turns for as long as the FAB moves, and the list stays
  // visible until its last item has faded, which is longer under reduced motion.
  // The read computes the style, so it has the transitions that the close has
  // just started. A new opening cancels them, which settles their promises too.
  const hideLayerAfterMotion = async () => {
    await Promise.allSettled(
      [glyph, list]
        .flatMap((element) => element.getAnimations())
        .map(async ({ finished }) => await finished),
    );

    // A layer that has left the document is hidden and can't be hidden again.
    if (!innards.states.has('open') && isLayerShown()) {
      layer.hidePopover();
    }
  };

  const close = () => {
    // Read before the list is inert.
    const hasFocus = list.matches(':focus-within');

    reflectOpen(false);

    // The popover's own return isn't enough, because it returns focus to the
    // element that had it before the opening.
    if (hasFocus) {
      fab.focus({ preventScroll: true });
    }

    void hideLayerAfterMotion();
  };

  // Each close that the browser reports runs it, whether by `Escape`, a press
  // outside or the FAB menu, and before the popover's own return of focus. So
  // the state is off when focus returns to the FAB.
  popover.addEventListener('beforetoggle', ({ newState }) => {
    if (newState === 'closed') {
      close();
    }
  });

  // WebKit fires no event when it closes the popover for a dialog that opens.
  // The styles start an animation on a closed popover whose layer is shown.
  popover.addEventListener('animationstart', () => {
    if (innards.states.has('open') && !isPopoverOpen()) {
      close();
    }
  });

  useAttributes(host, { tonal: reflectTonal });

  use(host, {
    // The browser closes a popover that leaves the document and fires no
    // `beforetoggle`. `moveBefore()` may leave it open.
    disconnected() {
      reflectOpen(isPopoverOpen());
    },
  });

  // The other keys repeat: a held Tab moves focus on from the FAB.
  const cancelRepeat = (event: KeyboardEvent) => {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
    }
  };

  fab.addEventListener('keydown', cancelRepeat);
  // When the page stops a repeat's `keydown`, only its `keypress` reaches the
  // FAB.
  fab.addEventListener('keypress', cancelRepeat);

  fab.addEventListener('click', () => {
    if (isPopoverOpen()) {
      popover.hidePopover();
      return;
    }

    // A popover that is out of the document can't be shown.
    if (!host.isConnected) {
      return;
    }

    // A press gives a button no focus in Safari.
    fab.focus({ preventScroll: true });

    // An opening during closing finds the layer shown.
    if (!isLayerShown()) {
      // In WebKit, an element whose ancestor enters the top layer has no earlier
      // style. The release of a press raises the FAB, and this read starts that
      // motion while the FAB still has the style of the press.
      getComputedStyle(fab).getPropertyValue('opacity');
      layer.showPopover();
    }

    popover.showPopover();
    // This read gives the FAB in the top layer the closed one's style, which the
    // opening starts from. It comes after both popovers, because WebKit drops
    // the scroll position of a list that enters the top layer after a read of
    // its box. Before the layer is shown, the list has none.
    getComputedStyle(fab).getPropertyValue('opacity');
    reflectOpen(true);
    // A scroll position can outlive the close.
    list.scrollTop = list.scrollHeight;
  });
}
