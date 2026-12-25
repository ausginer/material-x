import type { ControlledElement } from '@ydinjs/core/element.js';

/**
 * Fires `cancel` and `close` at the host when `dialog`, the native dialog of
 * its shadow tree, fires its own, which don't bubble and aren't composed. The
 * page prevents the host's `cancel` to keep the dialog open.
 */
export function useDialogEvents(
  host: ControlledElement,
  dialog: HTMLDialogElement,
): void {
  dialog.addEventListener('cancel', (event) => {
    if (
      !host.dispatchEvent(new Event('cancel', { cancelable: event.cancelable }))
    ) {
      event.preventDefault();
    }
  });
  dialog.addEventListener('close', () => {
    host.dispatchEvent(new Event('close'));
  });
}
