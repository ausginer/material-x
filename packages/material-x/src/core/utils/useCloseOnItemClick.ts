/**
 * Closes `popover` when the `click` of one of its items reaches `host`, unless
 * a listener cancelled it (`repo:RD-147`). A `click` that a listener stopped
 * before it reached the host closes nothing.
 *
 * @param host - The element that hears the items' events: the popover itself,
 *   or the host of the shadow tree that holds it.
 * @param getItems - Returns the popover's items.
 */
export function useCloseOnItemClick(
  host: HTMLElement,
  popover: HTMLElement,
  getItems: () => readonly HTMLElement[],
): void {
  host.addEventListener('click', (event) => {
    const items: readonly EventTarget[] = getItems();

    if (!event.composedPath().some((node) => items.includes(node))) {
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
