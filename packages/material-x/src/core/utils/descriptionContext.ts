import type { ChildContext } from './useChildContext.ts';

/** What a tooltip gives an anchor that has a description of its own. */
export type DescriptionValues = {
  /**
   * The elements of the tooltip's text, in order. The anchor's control is
   * described by them after the anchor's own supporting text, unless the page
   * describes the anchor's host.
   */
  description: readonly Element[];
};

/**
 * The elements that have a description of their own, such as a text field's
 * `support` slot. A tooltip gives such an anchor its text as a value and
 * writes nothing on the anchor's host, so a description there is always the
 * page's.
 *
 * @internal
 */
export const descriptionContext: ChildContext<DescriptionValues> =
  new WeakMap();
