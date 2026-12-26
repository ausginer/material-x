import { revealBox, revealItem } from '../../core/utils/revealItem.ts';

/**
 * Scrolls `list`, which holds the host's items, so that the item that takes
 * focus from the keyboard is whole within its scroll padding, which leaves out
 * the part that the FAB covers. A press scrolls nothing, because the release has
 * to find the pressed item where it was.
 *
 * An item is revealed at its place in the layout, because the opening may still
 * scale and move it.
 */
export function useRevealedFocus(host: HTMLElement, list: HTMLElement): void {
  host.addEventListener('focusin', (event) => {
    // The innermost target, because an item's host has no box.
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    const focused = event.composedPath()[0] as HTMLElement;

    // The host is the target for its own FAB.
    if (event.target === host || !focused.matches(':focus-visible')) {
      return;
    }

    // An element of the page inside a positioned one of the page.
    if (focused.offsetParent) {
      revealItem(list, focused);
      return;
    }

    // An item's offset is from the top of the list's popover, which is the
    // window's top. It leaves out transforms, the scroll position and a CSS
    // `zoom` of the page, whose factor is the list's rendered size over its own.
    const zoom = list.getBoundingClientRect().height / list.offsetHeight;
    const top = (focused.offsetTop - list.scrollTop) * zoom;

    revealBox(list, { top, bottom: top + focused.offsetHeight * zoom });
  });
}
