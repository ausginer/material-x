import { setAttribute } from '@ydinjs/core/attribute.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import type { ControlledElement } from '@ydinjs/core/element.js';

/** A picker whose `mode` is one of `M` or `input`. */
export type ModeHost<M extends string> = ControlledElement &
  Readonly<{
    mode: M | 'input' | null;
    inputlabel: string | null;
    pickerlabel: string | null;
  }>;

/**
 * The mode of a picker, and the button that switches it between `input` and
 * the last other mode, or `initial` when there was none. The button has the
 * class `typed` in `input`, and `to-dial` while that other mode is the dial,
 * for its picture, and its name says where it goes. The switch isn't written to the
 * attribute `mode`, whose next write ends it.
 *
 * @param change - Takes each new mode. It isn't called for `initial`, which the
 *   picker is in before any attribute.
 * @returns The function that ends the user's switch.
 */
export function useMode<M extends string>(
  host: ModeHost<M>,
  switcher: HTMLElement,
  initial: M,
  change: (mode: M | 'input') => void,
): () => void {
  let isInput = false;
  let other = initial;

  const updateName = () => {
    setAttribute(
      switcher,
      'aria-label',
      isInput ? host.pickerlabel : host.inputlabel,
    );
  };
  const apply = (mode: M | 'input') => {
    isInput = mode === 'input';

    if (mode !== 'input') {
      other = mode;
    }

    switcher.classList.toggle('typed', isInput);
    switcher.classList.toggle('to-dial', other === 'dial');
    updateName();
    change(mode);
  };
  const reset = () => {
    apply(host.mode ?? initial);
  };

  switcher.addEventListener('click', () => {
    apply(isInput ? other : 'input');
  });
  useAttributes(host, {
    mode: reset,
    inputlabel: updateName,
    pickerlabel: updateName,
  });

  return reset;
}
