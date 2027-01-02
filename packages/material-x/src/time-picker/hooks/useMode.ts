import { setAttribute } from '@ydinjs/core/attribute.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { use, type ControlledElement } from '@ydinjs/core/element.js';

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
 * class `typed` in `input`, and its name says where it goes. The switch isn't
 * written to the attribute `mode`, whose next write ends it, also a write of the
 * value that the attribute has.
 *
 * @param change - Takes the mode after each switch and each write of `mode`, also
 *   when it is the mode that the picker is in. It isn't called at the start: a
 *   picker without the attribute begins in `initial`.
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
    inputlabel: updateName,
    pickerlabel: updateName,
  });
  // `useAttributes` skips a write of the value that the attribute has, and such
  // a write ends the user's switch too.
  use(host, {
    attrChanged(name) {
      if (name === 'mode') {
        reset();
      }
    },
  });

  return reset;
}
