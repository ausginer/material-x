import { use, type ControlledElement } from '@ydinjs/core/element.js';

/**
 * Runs `onClose` when the browser has closed `popover` without a
 * `beforetoggle` or a `toggle`, as WebKit does for a dialog that opens. It
 * doesn't run it for a popover that leaves the document while it is open.
 *
 * A closed popover has no box, which a `ResizeObserver` reports. Each opening
 * starts a new observation, because the first report of one comes in any case,
 * and so also for a popover that has closed before a frame showed it open. So
 * does each `focusout`: a popover that keeps its box for the focus that a
 * dialog gives back (`repo:RD-155` property 8) loses focus when the dialog
 * opens, and its box doesn't change.
 *
 * @param popover - A popover of the host's shadow tree.
 */
export function useUnreportedClose(
  host: ControlledElement,
  popover: HTMLElement,
  onClose: () => void,
): void {
  const isOpen = () => popover.matches(':popover-open');

  // Whether the popover has opened, and no close of it is known.
  let observing = false;

  const observer = new ResizeObserver(() => {
    if (!isOpen()) {
      stop();
      onClose();
    }
  });

  const stop = () => {
    observing = false;
    observer.disconnect();
  };

  popover.addEventListener('beforetoggle', ({ newState }) => {
    if (newState === 'open') {
      observing = true;
      observer.observe(popover);
    } else {
      stop();
    }
  });

  popover.addEventListener('focusout', () => {
    if (observing) {
      // WebKit starts no new observation of an element that it observes.
      observer.unobserve(popover);
      observer.observe(popover);
    }
  });

  use(host, {
    disconnected() {
      // `moveBefore()` may leave the popover open.
      if (!isOpen()) {
        stop();
      }
    },
  });
}
