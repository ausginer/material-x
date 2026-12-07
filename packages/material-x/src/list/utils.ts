import type { Held } from '../core/utils/useChildren.ts';
/** What a sortable list runs for one of its items. */
export type SortableItem = Readonly<{
  /** Writes the item's sortable semantics again, after a slot change. */
  update: () => void;
  /** Removes what the item wrote, when it leaves the list. */
  release: () => void;
  /** The item's handle as its last write found it, or `null`. */
  handle: () => HTMLElement | null;
}>;

/**
 * Applies the sortable semantics to the item's own elements, `host` and its
 * `control`, and returns what the item runs afterwards.
 */
export type SortableItemWriter = (
  host: HTMLElement,
  control: HTMLElement,
) => SortableItem;

/** What a list reaches of its item. */
export type ListItemReceiver = Held &
  Readonly<{
    /**
     * Has the item apply a sortable list's semantics with `writer`, or remove
     * them, with `null`.
     */
    sort: (writer: SortableItemWriter | null) => void;
    /**
     * The handle that the item found among its `lead` and `trail` slots'
     * elements, or `null` when it has none or applies no sortable semantics.
     */
    handle: () => HTMLElement | null;
  }>;

/**
 * The receiver of each list item, which a list finds its items by. It maps an
 * element to its own receiver.
 *
 * @internal
 */
export const listItems: WeakMap<Element, ListItemReceiver> = new WeakMap<
  Element,
  ListItemReceiver
>();
