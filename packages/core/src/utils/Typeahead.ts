/**
 * Finds the item that the user's typing names, as the ARIA Authoring Practices'
 * typeahead for a listbox, a menu or a tree. Use it in the widget's `keydown`
 * listener, so that a user gets to an item by the first letters of its label.
 *
 * In this example, a menu moves focus to the item. `getItems` returns the items
 * that can take focus:
 *
 * ```ts given menu: HTMLElement, getItems: () => readonly HTMLElement[]
 * const typeahead = new Typeahead<HTMLElement>((item) => item.textContent);
 *
 * menu.addEventListener('keydown', (event) => {
 *   const { key, timeStamp, altKey, ctrlKey, metaKey } = event;
 *   const isActivation = key === ' ' && !typeahead.isTyping(timeStamp);
 *
 *   if (key.length > 1 || altKey || ctrlKey || metaKey || isActivation) {
 *     return;
 *   }
 *
 *   const items = getItems();
 *   const active = items.find((item) => item === event.target);
 *   event.preventDefault();
 *   typeahead.find(key, timeStamp, items, active)?.focus();
 * });
 * ```
 *
 * - **A string** is the characters typed less than `delay` milliseconds apart.
 *   A longer pause starts a new one.
 * - **The match** is the first item whose label starts with the string, case
 *   insensitively, searched from the item after the one that was active when
 *   the string started, and wrapping. So typing more of a label keeps the item
 *   that its start matched.
 * - **A string of one repeated character** moves through the items whose label
 *   starts with that character, from the item after the active one.
 *
 * The caller decides which keys are characters. A space is one only while a
 * string is being typed, where it is part of a label, so the caller reads
 * {@link Typeahead.isTyping} before it treats a space as an activation.
 *
 * @typeParam T - The item type.
 */
export class Typeahead<T> {
  readonly #label: (item: T) => string;
  readonly #delay: number;
  #text = '';
  #time = -Infinity;
  // The item that was active when the string started.
  #origin: T | undefined;

  /**
   * Makes a typeahead with no string yet. {@link Typeahead} says how a string
   * names an item, and which keys the caller treats as characters.
   *
   * @param label - Returns the text that an item's string is matched against.
   * @param delay - The longest pause, in milliseconds, between two characters
   *   of one string.
   */
  constructor(label: (item: T) => string, delay = 500) {
    this.#label = label;
    this.#delay = delay;
  }

  /**
   * Whether a character typed at `time` continues the string being typed.
   *
   * @param time - The time of the key, such as `KeyboardEvent.timeStamp`, on
   *   the clock of the times given to {@link Typeahead.find}.
   */
  isTyping(time: number): boolean {
    return time - this.#time < this.#delay;
  }

  /**
   * Adds a typed character to the string and returns the item that the string
   * names.
   *
   * @param character - The typed character.
   * @param time - The time of the key, such as `KeyboardEvent.timeStamp`.
   * @param items - The items that can match, in their order.
   * @param active - The item that is active now, if any.
   * @returns The matching item, or `undefined` if no item matches.
   */
  find(
    character: string,
    time: number,
    items: readonly T[],
    active: T | undefined,
  ): T | undefined {
    if (!this.isTyping(time)) {
      this.#text = '';
      this.#origin = active;
    }

    this.#time = time;
    this.#text += character.toLowerCase();

    const first = String.fromCodePoint(this.#text.codePointAt(0)!);
    const isRepeated = this.#text.replaceAll(first, '') === '';
    const search = isRepeated ? first : this.#text;
    const from = isRepeated ? active : this.#origin;
    // An item that isn't in `items` starts the search at the first one.
    const start = from === undefined ? 0 : items.indexOf(from) + 1;

    for (let offset = 0; offset < items.length; offset++) {
      const item = items[(start + offset) % items.length]!;

      if (this.#label(item).toLowerCase().startsWith(search)) {
        return item;
      }
    }

    return undefined;
  }
}
