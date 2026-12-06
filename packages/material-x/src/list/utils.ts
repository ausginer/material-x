import type { Held } from '../core/utils/useChildren.ts';
/** What a sortable list runs for one of its items. */
export type SortableItem = Readonly<{
  /** Writes the item's sortable semantics again, after a slot change. */
  update: () => void;
  /** Removes what the item wrote, when it leaves the list. */
  release: () => void;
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
