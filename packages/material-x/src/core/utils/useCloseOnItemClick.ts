import type { KeepOpen } from '../traits/keep-open.ts';

/**
 * Closes `popover` at the `click` of one of its items, unless the item has
 * `keepopen` or is disabled (`repo:RD-280`). A `click` in other slotted
 * content closes nothing.
 *
 * The `click` closes it in the capture phase, before the page's listeners on
 * the item and on the host. A dialog that one of them opens then finds the focus
 * where the close has put it, and gives it back there.
 *
 * @param host - The element that hears the items' events: the popover itself,
 *   or the host of the shadow tree that holds it.
 * @param slot - The slot of the popover's items.
 * @param itemClass - The class of the items.
 */
export function useCloseOnItemClick(
  host: HTMLElement,
  popover: HTMLElement,
  slot: HTMLSlotElement,
  itemClass: abstract new () => KeepOpen & Readonly<{ disabled?: boolean }>,
): void {
  host.addEventListener(
    'click',
    (event) => {
      // The path is the one at the start of the dispatch, so it has the item
      // also when a listener above the host has removed it from the slot since.
      const path = event.composedPath();
      const slotIndex = path.indexOf(slot);
      // The slot's own content comes before it in the path, with only the slots
      // that forward it between the two.
      const clicked = path.findLast(
        (node, index) =>
          index < slotIndex && !(node instanceof HTMLSlotElement),
      );

      if (
        clicked instanceof itemClass &&
        !clicked.disabled &&
        !clicked.keepopen &&
        // A menu that has never been connected isn't a popover yet, and
        // `hidePopover()` throws on it.
        popover.matches(':popover-open')
      ) {
        popover.hidePopover();
      }
    },
    { capture: true },
  );
}
