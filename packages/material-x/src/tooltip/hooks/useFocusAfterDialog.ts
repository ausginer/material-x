import {
  internals,
  use,
  type ControlledElement,
} from '@ydinjs/core/element.js';

/**
 * Focuses the anchor once a dialog that closed the tooltip gives focus back to
 * the tooltip's content (`repo:RD-155` property 8). The dialog remembers the
 * element that had focus when it opened, such as an action, and a closed
 * popover's content can't take focus.
 *
 * So the host has the custom state `returns-focus` from the time that the
 * content takes focus. While the tooltip is open, the state does nothing. A
 * closed tooltip that still has it keeps its content focusable, unseen. It
 * loses the state when focus leaves the open tooltip's content, when it closes
 * with no dialog, and when focus reaches the closed tooltip. In WebKit, a
 * dialog that opens closes the popover without an event, so the state is there
 * before the close.
 *
 * @param anchorSlot - The slot whose first element is the anchor.
 *
 * @returns A function that the tooltip calls before it closes itself, because
 * no dialog gives focus back then.
 */
export function useFocusAfterDialog(
  host: ControlledElement,
  popover: HTMLElement,
  anchorSlot: HTMLSlotElement,
): () => void {
  const { states } = internals(host);
  // Whether the popover is about to close, or has closed. The tooltip then
  // focuses its anchor before a dialog takes the focus.
  let closing = false;
  // Whether focus has left the tooltip since it closed, as it does to a dialog.
  let left = false;

  const isOpen = () => popover.matches(':popover-open');

  const forget = () => {
    states.delete('returns-focus');
  };

  host.addEventListener('focusin', (event) => {
    const isInPopover = event.composedPath().includes(popover);

    if (isOpen()) {
      if (isInPopover) {
        left = false;
        states.add('returns-focus');
      }
    } else if (states.delete('returns-focus') && isInPopover) {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      const anchor = anchorSlot.assignedElements({ flatten: true })[0] as
        | HTMLElement
        | undefined;
      anchor?.focus({ preventScroll: true });
    }
  });

  host.addEventListener('focusout', () => {
    left = !isOpen();

    if (!left && !closing) {
      forget();
    }
  });

  // Both run before the listeners that focus the anchor and fire `close`,
  // which are on the popover too.
  popover.addEventListener(
    'beforetoggle',
    ({ newState }) => {
      closing = newState === 'closed';

      if (!closing) {
        forget();
      }
    },
    { capture: true },
  );
  // Focus that is still in the tooltip went to no dialog. Chromium's host
  // doesn't match while the focus is in the popover.
  popover.addEventListener(
    'toggle',
    ({ newState }) => {
      if (
        newState === 'closed' &&
        [host, popover].some((element) => element.matches(':focus-within'))
      ) {
        forget();
      }
    },
    { capture: true },
  );

  // A tooltip that is removed while it is open closes without an event, and
  // Firefox and WebKit fire no `focusout` for it. `moveBefore()` may leave it
  // open.
  use(host, {
    disconnected() {
      if (!left && !isOpen()) {
        forget();
      }
    },
  });

  return forget;
}
