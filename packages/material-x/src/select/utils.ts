import type { Held } from '../core/utils/useChildren.ts';
/** What a select reaches of its option. */
export type OptionReceiver = Held &
  Readonly<{
    /** The option's label: the text of its default slot, as a native option's. */
    label: () => string;
    /**
     * Has the option call `callback` when its label, its `value` or its
     * `disabled` changes, or stop calling it, with `null`.
     */
    watch: (callback: (() => void) | null) => void;
  }>;

/**
 * The receiver of each option, which a select finds its options by. It maps an
 * element to its own receiver.
 *
 * @internal
 */
export const optionReceivers: WeakMap<Element, OptionReceiver> = new WeakMap<
  Element,
  OptionReceiver
>();
