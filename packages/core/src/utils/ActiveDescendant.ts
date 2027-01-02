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
 * a combobox's popup, a menu or a tree. Use it when focus can't move to the
 * items, such as when the user types in a field while the arrow keys move
 * through a list.
 *
 * In this example, `input` keeps the focus, `listbox` scrolls, and `getEnabled`
 * returns the options that can be active:
 *
 * ```ts given input: HTMLInputElement, listbox: HTMLElement, getEnabled: () => readonly HTMLElement[]
 * const active = new ActiveDescendant<HTMLElement>(
 *   input,
 *   listbox,
 *   (previous, next) => {
 *     previous?.classList.remove('active');
 *     next?.classList.add('active');
 *   },
 * );
 *
 * input.addEventListener('keydown', (event) => {
 *   if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
 *     event.preventDefault();
 *     active.move(getEnabled(), event.key === 'ArrowDown' ? 1 : -1);
 *   }
 * });
 * ```
 *
 * Each change gives the active item to the focused element as its
 * `ariaActiveDescendantElement`, and scrolls the item into the container's
 * view. It scrolls the container alone, and no ancestor of it or the page.
 *
 * The caller makes sure that:
 *
 * - It gives the items at each move: which ones exist, their order, and which
 *   can be active, such as the enabled ones.
 * - It shows which item is active, as `onChange` does in the example. The item
 *   doesn't have focus, so the browser draws no focus ring on it.
 * - The container scrolls in its block axis, from top to bottom.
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
   * into the container's view. It can be called while an opening transition
   * scales the container: the item is in view when the transition ends.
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
