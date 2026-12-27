import type { ControlledElement } from '@ydinjs/core/element.js';

/**
 * Whether the key that moves focus goes backward, read before the roving
 * controller moves it: moving backward into an input chip lands on its remove
 * button.
 *
 * @remarks Call it before `useRovingTabindex`, whose `keydown` listener on the
 * host then runs after this one's.
 *
 * @returns The function that tells it for the last key.
 */
export function useBackwardKey(host: ControlledElement): () => boolean {
  let isBackward = false;

  host.addEventListener('keydown', ({ key }) => {
    isBackward =
      (key === 'ArrowLeft' || key === 'ArrowRight') &&
      (key === 'ArrowLeft') === (getComputedStyle(host).direction !== 'rtl');
  });

  return () => isBackward;
}
