import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import { readTime, type Minutes } from '../utils.ts';

/** A time that the user and the page change. */
export type TimeCell = Readonly<{
  get(): Minutes;
  /** The time that the attribute gives. */
  getInitial(): Minutes;
  /** Whether the user or a script has set the time since the last reset. */
  isSet(): boolean;
  /** Sets the time, which the attribute then no longer changes. */
  set(time: Minutes): void;
  /** Gives the time back to the attribute. */
  reset(): void;
}>;

/**
 * Holds the time whose initial value is the attribute `value`. It follows the
 * attribute until the user or a script sets it. `onChange` runs after each
 * change of the attribute, which changes the initial time of a set one too.
 */
export function useTime(
  host: ControlledElement,
  onChange: () => void,
): TimeCell {
  let initial: Minutes = 0;
  let current: Minutes | undefined;

  useAttributes(host, {
    value(_, value) {
      initial = readTime(value);
      onChange();
    },
  });

  return {
    get: () => current ?? initial,
    getInitial: () => initial,
    isSet: () => current !== undefined,
    set(time) {
      current = time;
    },
    reset() {
      current = undefined;
    },
  };
}
