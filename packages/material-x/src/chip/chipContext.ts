import type { ChildContext } from '../core/utils/useChildContext.ts';

/** What a chip set gives its chip. */
export type ChipValues = {
  /**
   * Whether the chip's actions are the set's tab stop, inside its own shadow
   * tree. Outside a set, they are in the tab order.
   */
  tabStop: boolean;
};

/** What a chip set asks of its chip. */
export type ChipActions = Readonly<{
  /** Focuses the chip's last action: an input chip's remove button. */
  focusLast: () => void;
  /**
   * Whether one of the chip's actions is its document's focused element, also
   * while another window has focus and no element matches `:focus`.
   */
  hasFocus: () => boolean;
}>;

/**
 * The chips, which a chip set finds its chips by.
 *
 * @internal
 */
export const chipContext: ChildContext<ChipValues, ChipActions> = new WeakMap();
