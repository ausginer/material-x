import type { Held } from '../core/utils/useChildren.ts';
/**
 * The navigation items, which a navigation container finds its items by. An
 * item's part has only the holder of the container's release: the container
 * gives it its layout as a custom state.
 *
 * @internal
 */
export const navigationItems: WeakMap<Element, Held> = new WeakMap<
  Element,
  Held
>();

/** The custom state of an item that a container lays out horizontally. */
export const HORIZONTAL_STATE = 'layout-horizontal';
