import { revealItem } from '../../core/utils/revealItem.ts';

/**
 * Scrolls `list`, which holds the host's items, so that the item that takes
 * focus from the keyboard is whole within its scroll padding, which leaves out
 * the part that the close button covers. A press scrolls nothing, because the
 * release has to find the pressed item where it was.
 */
export function useRevealedFocus(host: HTMLElement, list: HTMLElement): void {
  host.addEventListener('focusin', (event) => {
    // The innermost target, because an item's host has no box.
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    const focused = event.composedPath()[0] as Element;

    // The host is the target for its own buttons, the FAB and the close button.
    if (event.target !== host && focused.matches(':focus-visible')) {
      revealItem(list, focused);
    }
  });
}
