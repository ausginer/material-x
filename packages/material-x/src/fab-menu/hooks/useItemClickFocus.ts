/**
 * Gives focus to the FAB at the `click` of an item, before the page's listeners
 * on the item run, if focus is among the items. A modal dialog that a listener
 * opens then returns focus to the FAB when it closes, and not to an item that is
 * closed. An item whose `click` leaves the FAB menu open gets its focus back.
 *
 * @param getItems - Returns the FAB menu's items.
 */
export function useItemClickFocus(
  host: HTMLElement,
  fab: HTMLElement,
  popover: HTMLElement,
  list: HTMLElement,
  getItems: () => readonly HTMLElement[],
): void {
  host.addEventListener(
    'click',
    (event) => {
      const items = getItems();
      const clicked = items.find((item) => event.composedPath().includes(item));

      if (!clicked || !list.matches(':focus-within')) {
        return;
      }

      // A press gives a button no focus in Safari, and the list has it there.
      const focused =
        items.find((item) => item.matches(':focus-within')) ?? clicked;

      fab.focus({ preventScroll: true });

      // The close on an item's `click` comes in a task that a later listener
      // queues, so the first task here runs before it and the second after it.
      setTimeout(() => {
        setTimeout(() => {
          // A listener may have moved focus on.
          if (
            popover.matches(':popover-open') &&
            fab.matches(':focus-within')
          ) {
            focused.focus({ preventScroll: true });
          }
        });
      });
    },
    { capture: true },
  );
}
