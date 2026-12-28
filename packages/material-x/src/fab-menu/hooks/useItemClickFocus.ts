/**
 * Gives focus to the FAB at the `click` of an item, before the page's listeners
 * on the item run, if focus is among the items. A modal dialog that a listener
 * opens then returns focus to the FAB when it closes, and not to an item that is
 * closed. An item whose `click` leaves the FAB menu open gets its focus back.
 *
 * Until then, no key but Escape acts at the FAB. The person's focus is on the
 * item, and a key that is held, or that comes while a listener still runs, would
 * press the FAB and close the FAB menu. An item that a listener has removed,
 * hidden or made inert can't take its focus back, and the FAB keeps it. A key
 * that has been held since the `click` still does nothing there, and a new press
 * acts.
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
  // Whether the FAB has the focus for a `click` whose tasks haven't run yet.
  let hasBorrowedFocus = false;
  // The keys pressed at the FAB since an item couldn't take its focus back, and
  // nothing while the FAB doesn't have the focus in place of such an item.
  let newKeys: Set<string> | undefined;

  const cancelKey = (event: KeyboardEvent) => {
    if (event.type === 'keydown' && !event.repeat) {
      newKeys?.add(event.key);
    }

    if (
      event.key !== 'Escape' &&
      (hasBorrowedFocus || (newKeys && !newKeys.has(event.key)))
    ) {
      event.preventDefault();
    }
  };

  // The one that presses a button depends on the key and the engine.
  fab.addEventListener('keydown', cancelKey);
  fab.addEventListener('keypress', cancelKey);
  fab.addEventListener('keyup', cancelKey);

  // The focus has left the FAB and comes back, so the FAB has it for itself. A
  // held Tab that brings it has to move it on.
  fab.addEventListener('focusin', () => {
    newKeys = undefined;
  });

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

      hasBorrowedFocus = true;
      fab.focus({ preventScroll: true });

      // The close on an item's `click` comes in a task that a later listener
      // queues, so the first task here runs before it and the second after it.
      setTimeout(() => {
        setTimeout(() => {
          hasBorrowedFocus = false;

          // A listener may have moved focus on.
          if (
            popover.matches(':popover-open') &&
            fab.matches(':focus-within')
          ) {
            focused.focus({ preventScroll: true });

            if (fab.matches(':focus-within')) {
              newKeys = new Set();
            }
          }
        });
      });
    },
    { capture: true },
  );
}
