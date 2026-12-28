import { use, type ControlledElement } from '@ydinjs/core/element.js';

/**
 * Runs `onClose` when the browser has closed `popover` without a
 * `beforetoggle` or a `toggle`, as WebKit does for a dialog that opens. It
 * doesn't run it for a popover that leaves the document while it is open.
 *
 * A closed popover has no box, which a `ResizeObserver` reports. Each opening
 * starts a new observation, because the first report of one comes in any case,
 * and so also for a popover that has closed before a frame showed it open.
 *
 * @param popover - A popover of the host's shadow tree.
 */
export function useUnreportedClose(
  host: ControlledElement,
  popover: HTMLElement,
  onClose: () => void,
): void {
  const isOpen = () => popover.matches(':popover-open');

  const observer = new ResizeObserver(() => {
    if (!isOpen()) {
      observer.disconnect();
      onClose();
    }
  });

  popover.addEventListener('beforetoggle', ({ newState }) => {
    if (newState === 'open') {
      observer.observe(popover);
    } else {
      observer.disconnect();
    }
  });

  use(host, {
    disconnected() {
      // `moveBefore()` may leave the popover open.
      if (!isOpen()) {
        observer.disconnect();
      }
    },
  });
}
