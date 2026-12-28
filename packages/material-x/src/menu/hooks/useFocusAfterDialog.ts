import {
  internals,
  use,
  type ControlledElement,
} from '@ydinjs/core/element.js';

/**
 * Focuses the element that had focus when the menu opened, once a dialog that
 * closed the menu gives focus back to the menu's content (`repo:RD-263`). The
 * dialog remembers the element that had focus when it opened, such as an item,
 * and a closed menu's content can't take focus.
 *
 * So the menu has the custom state `returns-focus` from the time that its
 * content takes focus. While the menu is open, the state does nothing. A
 * closed menu that still has it keeps its content focusable, unseen. It loses
 * the state when focus leaves the open menu, or when the menu closes and focus
 * goes back to that element or nowhere. In WebKit, a dialog that opens closes
 * the menu without an event, so the state is there before the close.
 *
 * The element is the page's. The menu knows it only from the `focusin` that
 * reaches the host.
 */
export function useFocusAfterDialog(host: ControlledElement): void {
  const { states } = internals(host);
  // The element that focus came from at the first `focusin` from outside since
  // the opening. It is null when nothing had focus, and undefined before that
  // `focusin`.
  let opener: HTMLElement | null | undefined;
  // Whether focus has left the menu since it closed, as it does to a dialog.
  let left = false;

  const isOpen = () => host.matches(':popover-open');

  host.addEventListener('beforetoggle', ({ newState }) => {
    if (newState === 'open') {
      opener = undefined;
      states.delete('returns-focus');
    }
  });

  host.addEventListener('focusin', ({ relatedTarget }) => {
    if (!isOpen()) {
      if (states.delete('returns-focus')) {
        opener?.focus({ preventScroll: true });
      }

      return;
    }

    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    if (opener === undefined && !host.contains(relatedTarget as Node | null)) {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      opener = relatedTarget as HTMLElement | null;
    }

    if (opener) {
      left = false;
      states.add('returns-focus');
    }
  });

  // The popover itself gives focus back to the opener when it closes without a
  // dialog.
  host.addEventListener('focusout', ({ relatedTarget }) => {
    left = !isOpen() && relatedTarget !== opener;

    if (!left) {
      states.delete('returns-focus');
    }
  });

  // Focus that is still in the closed menu went to no dialog, as when the
  // opener is disabled by then.
  host.addEventListener('toggle', ({ newState }) => {
    if (newState === 'closed' && host.matches(':focus-within')) {
      states.delete('returns-focus');
    }
  });

  // A menu that is removed while it is open closes without an event, and
  // Firefox and WebKit fire no `focusout` for it. `moveBefore()` may leave it
  // open.
  use(host, {
    disconnected() {
      if (!left && !isOpen()) {
        states.delete('returns-focus');
      }
    },
  });
}
