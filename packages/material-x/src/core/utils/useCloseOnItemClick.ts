/**
 * Closes `popover` when the `click` of one of its items reaches `host`, unless
 * a listener canceled it (`repo:RD-147`). A `click` that a listener stopped
 * before it reached the host closes nothing.
 *
 * @param host - The element that hears the items' events: the popover itself,
 *   or the host of the shadow tree that holds it.
 * @param slot - The slot of the popover's items.
 * @param itemClass - The class of the items. Other slotted content closes
 *   nothing.
 */
export function useCloseOnItemClick(
  host: HTMLElement,
  popover: HTMLElement,
  slot: HTMLSlotElement,
  itemClass: abstract new () => HTMLElement,
): void {
  host.addEventListener('click', (event) => {
    // The path is the one at the start of the dispatch, so it has the item also
    // when a listener has removed it from the slot since (#1242).
    const path = event.composedPath();
    const slotIndex = path.indexOf(slot);
    // The slot's own content comes before it in the path, with only the slots
    // that forward it between the two.
    const clicked = path.findLast(
      (node, index) => index < slotIndex && !(node instanceof HTMLSlotElement),
    );

    if (!(clicked instanceof itemClass)) {
      return;
    }

    // The component's listener runs before the page's on the host, and a
    // microtask would run after it, during a dispatch by the user agent, so the
    // decision is a task later.
    setTimeout(() => {
      if (!event.defaultPrevented && popover.matches(':popover-open')) {
        popover.hidePopover();
      }
    });
  });
}
