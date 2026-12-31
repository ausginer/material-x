/**
 * Called when the active item changes.
 *
 * @param previous - The item that was active, or `null`.
 * @param next - The item that is active now, or `null`.
 */
export type ActiveDescendantChangeCallback<T extends Element> = (
  previous: T | null,
  next: T | null,
) => void;

/**
 * The active item of a composite widget whose focus stays on one element, as
 * the ARIA Authoring Practices' `aria-activedescendant` pattern for a listbox,
 * a combobox's popup, a menu or a tree.
 *
 * - **The owner**, the focused element or its `ElementInternals`, has the
 *   active item as its `ariaActiveDescendantElement`, or none.
 * - **Navigation** moves by a number of items, clamped at both ends: there is
 *   no wrap.
 * - **The active item is scrolled into the container's view** on each change,
 *   by the container's scroll position alone, so no ancestor of the container
 *   and no page scrolls.
 *
 * The caller owns the items: which ones exist, their order, and which can be
 * active, such as the enabled ones.
 *
 * @remarks The container's scroll is in its block axis, from top to bottom. A
 * scale of the container, such as an opening transition's, is read from its
 * rendered size, so the item is revealed at the scroll position the end of the
 * transition shows it.
 *
 * @typeParam T - The item type.
 */
export class ActiveDescendant<T extends HTMLElement> {
  readonly #owner: ARIAMixin;
  readonly #container: HTMLElement;
  readonly #onChange: ActiveDescendantChangeCallback<T> | undefined;
  #active: T | null = null;

  /**
   * Makes a controller with no active item. {@link ActiveDescendant} says what
   * it does with the active item, and what the caller decides.
   *
   * @param owner - The focused element, or its `ElementInternals`, that has the
   *   active item as its active descendant.
   * @param container - The scroll container of the items.
   * @param onChange - Called after each change of the active item.
   */
  constructor(
    owner: ARIAMixin,
    container: HTMLElement,
    onChange?: ActiveDescendantChangeCallback<T>,
  ) {
    this.#owner = owner;
    this.#container = container;
    this.#onChange = onChange;
  }

  /** The active item, or `null`. */
  get active(): T | null {
    return this.#active;
  }

  /**
   * Makes `item` the active item, or makes none active, and scrolls the item
   * into the container's view.
   *
   * @param item - The item to make active, or `null` for none.
   */
  set(item: T | null): void {
    // oxlint-disable-next-line ydin/no-alias -- the field is written before `onChange` takes the item that was active
    const previous = this.#active;

    if (item !== previous) {
      this.#active = item;
      this.#owner.ariaActiveDescendantElement = item;
      this.#onChange?.(previous, item);
    }

    if (item) {
      this.#reveal(item);
    }
  }

  /**
   * Moves the active item by `offset` items in `items`, and stops at the first
   * and the last. With no active item in `items`, a positive offset makes the
   * first item active and a negative one the last.
   *
   * @param items - The items that can be active, in their order.
   * @param offset - The number of items to move by: negative toward the first.
   *   `-Infinity` and `Infinity` move to the first and the last.
   * @returns The active item, or `null` if `items` is empty.
   */
  move(items: readonly T[], offset: number): T | null {
    const index = this.#active ? items.indexOf(this.#active) : -1;
    const next =
      index < 0
        ? items.at(offset < 0 ? -1 : 0)
        : items[Math.min(Math.max(index + offset, 0), items.length - 1)];

    this.set(next ?? null);

    return this.#active;
  }

  #reveal(item: T): void {
    const box = this.#container.getBoundingClientRect();
    // The rendered size over the layout size: a transform's scale. A container
    // with no size shows nothing to scroll to.
    const scale = box.height / this.#container.offsetHeight;

    if (!scale) {
      return;
    }

    const { top, bottom } = item.getBoundingClientRect();
    const start = box.top + this.#container.clientTop * scale;
    const end = start + this.#container.clientHeight * scale;

    if (top < start) {
      this.#container.scrollTop -= (start - top) / scale;
    } else if (bottom > end) {
      this.#container.scrollTop += (bottom - end) / scale;
    }
  }
}
