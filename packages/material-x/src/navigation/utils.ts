import type { ChildContext } from '../core/utils/useChildContext.ts';

/** What a navigation container gives its items. */
export type NavigationItemValues = {
  /** Whether the container lays the item out horizontally. */
  horizontal: boolean;
};

/**
 * The navigation items, which a navigation container finds its items by.
 *
 * @internal
 */
export const navigationContext: ChildContext<NavigationItemValues> =
  new WeakMap();
