/**
 * Gives focus to the anchor at the `click` of an action, before the page's
 * listeners on the action run. A modal dialog that a listener opens then
 * returns focus to the anchor when it closes, and not to an action whose
 * popover it has closed. An action whose `click` leaves the tooltip open gets
 * its focus back.
 *
 * While the anchor has focus only for the `click`, no key acts at it. The
 * tooltip cancels and stops each key event that goes there: the rest of the key
 * that clicked the action, its repeats, and another key. The person never sees
 * that focus, so none of them is meant for the anchor. `Escape` goes through,
 * and closes the tooltip. Once the tooltip has closed, focus stays on the
 * anchor, so a new press acts there.
 *
 * A `click` with focus outside the actions moves no focus, unless it comes
 * from a press whose `mousedown` nobody canceled: such a press gives a button no
 * focus in Safari. A page cancels the `mousedown` to keep focus where it is.
 *
 * A slot's elements are the ones that reach it, also through the slots that a
 * page's own element forwards to it.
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
  // The `mousedown` of a press on an action, until its `click`. The page's
  // listeners run after this one, so the `click` reads whether one canceled it.
  let mousedown: MouseEvent | undefined;
  // The anchor, while it has focus only for a `click`.
  let borrowing: HTMLElement | undefined;

  const isOpen = () => popover.matches(':popover-open');

  actionSlot.addEventListener('focusin', ({ target }) => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    focused = target as HTMLElement;
  });

  actionSlot.addEventListener(
    'mousedown',
    (event) => {
      mousedown = event;
    },
    { capture: true },
  );

  const keepFromAnchor = (event: KeyboardEvent) => {
    if (
      !borrowing ||
      event.key === 'Escape' ||
      !event.composedPath().includes(borrowing)
    ) {
      return;
    }

    // A repeat isn't a new press.
    if (event.type === 'keydown' && !event.repeat && !isOpen()) {
      borrowing = undefined;
      return;
    }

    event.preventDefault();
    event.stopImmediatePropagation();
  };

  for (const type of ['keydown', 'keypress', 'keyup'] as const) {
    host.addEventListener(type, keepFromAnchor, { capture: true });
  }

  host.addEventListener(
    'click',
    (event) => {
      const path = event.composedPath();
      const actions = actionSlot.assignedElements({ flatten: true });
      const clicked = actions.find((action) => path.includes(action));

      if (!clicked) {
        return;
      }

      // Kept because the `click` moves focus below.
      const hasFocus = actions.some((action) =>
        action.matches(':focus-within'),
      );

      // A `click` from a key or a script has a `detail` of 0. Such a
      // `click` can follow a press that ended outside the actions.
      const isUncanceledPress =
        event.detail > 0 && mousedown?.defaultPrevented === false;
      mousedown = undefined;

      if (!hasFocus && !isUncanceledPress) {
        return;
      }

      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      const returnTo = hasFocus ? focused : (clicked as HTMLElement);
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      const anchor = anchorSlot.assignedElements({ flatten: true })[0] as
        | HTMLElement
        | undefined;

      borrowing = anchor;
      anchor?.focus({ preventScroll: true });

      // A listener may open the dialog in a task of its own. The first task
      // here runs before that one, and the second after it.
      setTimeout(() => {
        setTimeout(() => {
          borrowing = undefined;

          // A listener may have moved focus on.
          if (isOpen() && anchor?.matches(':focus-within')) {
            returnTo?.focus({ preventScroll: true });
          }
        });
      });
    },
    { capture: true },
  );
}
