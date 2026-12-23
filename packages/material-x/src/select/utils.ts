import type { ChildContext } from '../core/utils/useChildContext.ts';
import type Option from './option.ts';

export function isEnabled(option: Option): boolean {
  return !option.disabled;
}

/** What a select gives its option. */
export type OptionValues = {
  /** Whether the select's `value` selects the option. */
  selected: boolean;
  /** Whether the option is the active one of the open menu. */
  active: boolean;
};

/** What a select asks of its option. */
export type OptionActions = Readonly<{
  /** The option's label: the text of its default slot, as a native option's. */
  label: () => string;
}>;

/**
 * The options, which a select finds its options by.
 *
 * @internal
 */
export const optionContext: ChildContext<OptionValues, OptionActions> =
  new WeakMap();
