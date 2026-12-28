import type { ControlledElement } from '@ydinjs/core/element.js';
import type MenuItem from '../menu-item.ts';

/**
 * Gives focus back to the element that had it when the menu opened, at the
 * `click` of an item and before the page's listeners on the item run
 * (`repo:RD-263`). A modal dialog that a listener opens then returns focus to
 * that element when it closes, and not to an item, which the closed menu hides.
 * An item whose `click` leaves the menu open gets its focus back.
 *
 * Focus moves only when an item has it. Focus elsewhere, such as in a field of
 * the page inside the menu, stays there.
 *
 * The element is the page's. The menu knows it only from the `focusin` that
 * reaches the host, and reads nothing of it but whether it has focus.
 *
 * @param getItems - Returns the menu's items.
 */
export function useItemClickFocus(
  host: ControlledElement,
  getItems: () => readonly MenuItem[],
): void {
  // The element that focus came from at the first `focusin` from outside since
  // the opening. It is null when nothing had focus, and undefined before that
  // `focusin`.
  let opener: HTMLElement | null | undefined;

  host.addEventListener('beforetoggle', () => {
    opener = undefined;
  });

  host.addEventListener('focusin', ({ relatedTarget }) => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    if (opener === undefined && !host.contains(relatedTarget as Node | null)) {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      opener = relatedTarget as HTMLElement | null;
    }
  });

  host.addEventListener(
    'click',
    (event) => {
      const items = getItems();
      const clicked = items.find((item) => event.composedPath().includes(item));
      const focused = items.find((item) => item.matches(':focus-within'));

      if (!opener || !clicked || clicked.disabled || !focused) {
        return;
      }

      // The menu can open again, from another element, before the tasks below.
      // oxlint-disable-next-line ydin/no-alias -- `opener` is written later
      const target = opener;

      target.focus({ preventScroll: true });

      // The menu closes on the `click` in a task that its later listener
      // queues, and a page's listener may open the dialog in a task too. The
      // first task here runs before them, and the second after them.
      setTimeout(() => {
        setTimeout(() => {
          // A listener may have moved focus on.
          if (
            host.matches(':popover-open') &&
            target.matches(':focus-within')
          ) {
            focused.focus({ preventScroll: true });
          }
        });
      });
    },
    { capture: true },
  );
}
