import type { ControlledElement } from '@ydinjs/core/element.js';
import type { InputChipLike } from '../input-chip.ts';

/**
 * What the two buttons of an input chip do: a press on `remove`, and Backspace
 * or Delete on either button, fire `remove`, the arrows move between the
 * buttons, and a `click` aimed at the host is `primary`'s activation.
 */
export function useChipActions(
  host: ControlledElement & InputChipLike,
  primary: HTMLButtonElement,
  remove: HTMLButtonElement,
): void {
  const dispatchRemove = () => {
    host.dispatchEvent(new Event('remove', { bubbles: true }));
  };

  // The remove button's `click` would reach the host retargeted, where the
  // page listens for the primary action's.
  remove.addEventListener('click', (event) => {
    event.stopPropagation();
    dispatchRemove();
  });

  // A `click` aimed at the host, such as the page's `click()` or a press
  // outside both buttons, is the primary button's activation. With
  // `removeonly`, it is also a press on the inert primary button, which
  // does nothing.
  host.addEventListener(
    'click',
    (event) => {
      if (event.composedPath()[0] !== host) {
        return;
      }

      event.stopImmediatePropagation();

      if (!host.removeonly) {
        primary.click();
      }
    },
    { capture: true },
  );

  // A key from either button. A key whose default is prevented here doesn't
  // reach a chip set's arrows.
  host.addEventListener('keydown', (event) => {
    const [button] = event.composedPath();

    if (
      (button !== primary && button !== remove) ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return;
    }

    if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault();
      dispatchRemove();
      return;
    }

    if (
      (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') ||
      host.removeonly
    ) {
      return;
    }

    const isForward =
      (event.key === 'ArrowRight') !==
      (getComputedStyle(host).direction === 'rtl');
    const target = isForward ? remove : primary;

    if (button !== target) {
      event.preventDefault();
      target.focus();
    }
  });
}
