import type { ControlledElement } from '@ydinjs/core/element.js';
import type MenuItem from '../menu-item.ts';

/**
 * Gives focus back to the element that had it when the menu opened, at the
 * `click` of an item and before the page's listeners on the item run
 * (`repo:RD-263`). A modal dialog that a listener opens then returns focus to
 * that element when it closes, and not to an item, which the closed menu hides.
 * An item whose `click` leaves the menu open gets its focus back.
 *
 * After a key's `click`, the item gets it back before the browser sends another
 * key event, so no repeat of the key and no other key acts at that element. The
 * menu makes that `click` itself with the returned function, whose call ends
 * after each listener has run. A press's `click` is the browser's, and nothing
 * tells the menu when it has ended, so the focus goes back in a task.
 *
 * Focus moves only when an item has it. Focus elsewhere, such as in a field of
 * the page inside the menu, stays there.
 *
 * The element is the page's. The menu knows it only from the `focusin` that
 * reaches the host, and reads nothing of it but whether it has focus.
 *
 * @param getItems - Returns the menu's items.
 *
 * @returns A function that clicks an item for a key.
 */
export function useItemClickFocus(
  host: ControlledElement,
  getItems: () => readonly MenuItem[],
): (item: MenuItem) => void {
  // The element that focus came from at the first `focusin` from outside since
  // the opening. It is null when nothing had focus, and undefined before that
  // `focusin`.
  let opener: HTMLElement | null | undefined;
  // The item from which a `click` has moved focus and the element that has it,
  // until the item gets it back.
  let moved: Readonly<{ item: MenuItem; target: HTMLElement }> | undefined;
  // The last `click`, once it has reached the host. The menu closes on it,
  // unless a listener cancels it.
  let reached: MouseEvent | undefined;

  const giveBack = () => {
    // A listener may have moved focus on.
    if (
      moved?.target.matches(':focus-within') &&
      host.matches(':popover-open')
    ) {
      moved.item.focus({ preventScroll: true });
    }

    moved = undefined;
  };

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
      reached = undefined;

      const items = getItems();
      const clicked = items.find((item) => event.composedPath().includes(item));
      const focused = items.find((item) => item.matches(':focus-within'));

      if (!opener || !clicked || clicked.disabled || !focused) {
        return;
      }

      // The menu can open again, from another element, before the tasks below.
      moved = { item: focused, target: opener };
      opener.focus({ preventScroll: true });

      // The menu closes on the `click` in a task that its later listener
      // queues, and a page's listener may open the dialog in a task too. The
      // first task here runs before them, and the second after them.
      setTimeout(() => {
        setTimeout(giveBack);
      });
    },
    { capture: true },
  );

  host.addEventListener('click', (event) => {
    reached = event;
  });

  return (item) => {
    item.click();

    if (!reached || reached.defaultPrevented) {
      giveBack();
    }
  };
}
