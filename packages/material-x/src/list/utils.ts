import type { ChildContext } from '../core/utils/useChildContext.ts';

/** What a sortable list runs for one of its items. */
export type SortableItem = Readonly<{
  /**
   * Writes the item's sortable semantics again, after a slot change or a change
   * of the item's disabled state.
   */
  update: () => void;
  /** Removes what the item wrote, when it leaves the list. */
  release: () => void;
  /** The item's handle as its last write found it, or `null`. */
  handle: () => HTMLElement | null;
}>;

/**
 * Applies the sortable semantics to the item's own elements, `host` and its
 * `control`, and to its handle, which it finds in the item's `lead`, `trail`
 * and `actions` slots. Returns what the item runs afterwards.
 */
export type SortableItemWriter = (
  host: HTMLElement,
  control: HTMLElement,
  lead: HTMLSlotElement,
  trail: HTMLSlotElement,
  actions: HTMLSlotElement,
) => SortableItem;

/** What a sortable list gives its item. */
export type ListItemValues = {
  /** The writer with which the item applies the sortable semantics. */
  writer: SortableItemWriter;
  /** Whether the item is dragged. */
  dragged: boolean;
};

/** What a sortable list asks of its item. */
export type ListItemActions = Readonly<{
  /**
   * The handle that the item found among its slots' elements, or `null` when
   * it has none or applies no sortable semantics.
   */
  handle: () => HTMLElement | null;
}>;

/**
 * The list items, which a sortable list finds its items by.
 *
 * @internal
 */
export const listItemContext: ChildContext<ListItemValues, ListItemActions> =
  new WeakMap();
