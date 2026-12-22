import { setAttribute } from '@ydinjs/core/attribute.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import type { ControlledElement } from '@ydinjs/core/element.js';

export type ModeElements = Readonly<{
  toggle: HTMLElement;
  icon: HTMLElement;
}>;

export type ModeController<M extends string> = Readonly<{
  /** The mode now: the user's, else the attribute's. */
  read(): M;
  /** Draws the toggle again. */
  update(): void;
  /** Drops the user's mode. */
  reset(): void;
}>;

/** A picker with Material's toggle between its own mode and `input`. */
export type ModeHost<M extends string> = ControlledElement &
  Readonly<{
    mode: M | null;
    inputlabel: string | null;
    pickerlabel: string | null;
  }>;

/**
 * The mode of a picker, which its toggle switches between `input` and the mode
 * before it. The user's switch isn't written to the `mode` attribute, and a
 * write of the attribute ends it. `change` runs when the mode changes.
 */
export function useMode<M extends string>(
  host: ModeHost<M | 'input'>,
  { toggle, icon }: ModeElements,
  initial: M,
  getIcon: (mode: M) => string,
  change: () => void,
): ModeController<M | 'input'> {
  let chosen: M | 'input' | null = null;

  const read = () => chosen ?? host.mode ?? initial;
  /** The mode that the toggle goes to from `input`. */
  const picker = (): M =>
    host.mode && host.mode !== 'input' ? host.mode : initial;
  const update = () => {
    const isInput = read() === 'input';
    icon.textContent = isInput ? getIcon(picker()) : 'keyboard';
    setAttribute(
      toggle,
      'aria-label',
      isInput ? host.pickerlabel : host.inputlabel,
    );
  };
  const apply = () => {
    update();
    change();
  };

  toggle.addEventListener('click', () => {
    chosen = read() === 'input' ? picker() : 'input';
    apply();
  });

  useAttributes(host, {
    mode() {
      chosen = null;
      apply();
    },
    inputlabel: update,
    pickerlabel: update,
  });

  return {
    read,
    update,
    reset() {
      chosen = null;
      apply();
    },
  };
}
