/**
 * Gives focus to the anchor at the `click` of an action, before the page's
 * listeners on the action run. A modal dialog that a listener opens then
 * returns focus to the anchor when it closes, and not to an action whose
 * popover it has closed. An action whose `click` leaves the tooltip open gets
 * its focus back.
 *
 * A `click` with focus outside the actions moves no focus, unless it is a
 * press's: a press gives a button no focus in Safari.
 *
 * @param anchorSlot - The slot whose first element is the anchor.
 * @param actionSlot - The slot of the actions.
 */
export function useActionClickFocus(
  host: HTMLElement,
  popover: HTMLElement,
  anchorSlot: HTMLSlotElement,
  actionSlot: HTMLSlotElement,
): void {
  // The element that last took focus among the actions.
  let focused: HTMLElement | undefined;

  actionSlot.addEventListener('focusin', ({ target }) => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    focused = target as HTMLElement;
  });

  host.addEventListener(
    'click',
    (event) => {
      const path = event.composedPath();
      const index = path.indexOf(actionSlot);

      if (index < 0) {
        return;
      }

      const hasFocus = actionSlot
        .assignedElements()
        .some((element) => element.matches(':focus-within'));

      if (!hasFocus && !event.detail) {
        return;
      }

      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      const returnTo = hasFocus ? focused : (path[index - 1] as HTMLElement);
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      const anchor = anchorSlot.assignedElements()[0] as
        | HTMLElement
        | undefined;

      anchor?.focus({ preventScroll: true });

      // A listener may open the dialog in a task of its own. The first task
      // here runs before that one, and the second after it.
      setTimeout(() => {
        setTimeout(() => {
          // A listener may have moved focus on.
          if (
            popover.matches(':popover-open') &&
            anchor?.matches(':focus-within')
          ) {
            returnTo?.focus({ preventScroll: true });
          }
        });
      });
    },
    { capture: true },
  );
}
