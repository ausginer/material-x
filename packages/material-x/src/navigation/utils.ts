/**
 * The navigation items, which a navigation container finds its items by. An
 * item has no receiver: the container gives it its layout as a custom state.
 *
 * @internal
 */
export const navigationItems: WeakMap<Element, true> = new WeakMap<
  Element,
  true
>();

/** The custom state of an item that a container lays out horizontally. */
export const HORIZONTAL_STATE = 'layout-horizontal';
