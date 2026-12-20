import type { FABMenuLayout } from './fab-menu-like.ts';

/** What a FAB menu reaches of its item. */
export type FABMenuItemReceiver = Readonly<{
  /**
   * Gives the item its FAB menu's layout, which sets its role, its tab stop
   * and its drawing, or takes it back, with `null`.
   */
  setLayout: (layout: FABMenuLayout | null) => void;
}>;

/**
 * The receiver of each item, which a FAB menu finds its items by. It maps an
 * element to its own receiver.
 *
 * @internal
 */
export const fabMenuItemReceivers: WeakMap<Element, FABMenuItemReceiver> =
  new WeakMap<Element, FABMenuItemReceiver>();
