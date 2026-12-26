import type { ControlledElement } from '@ydinjs/core/element.js';

/**
 * Fires `cancel` and `close` at the host when `dialog`, the native dialog of
 * its shadow tree, fires its own, which don't bubble and aren't composed. The
 * page prevents the host's `cancel` to keep the dialog open. An event of the
 * same name that bubbles from a slotted element, such as the `cancel` of a file
 * input whose picker the user dismisses, reaches the page by itself.
 */
export function useDialogEvents(
  host: ControlledElement,
  dialog: HTMLDialogElement,
): void {
  dialog.addEventListener('cancel', (event) => {
    if (
      event.target === dialog &&
      !host.dispatchEvent(new Event('cancel', { cancelable: event.cancelable }))
    ) {
      event.preventDefault();
    }
  });
  dialog.addEventListener('close', ({ target }) => {
    if (target === dialog) {
      host.dispatchEvent(new Event('close'));
    }
  });
}
