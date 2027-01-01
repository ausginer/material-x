/**
 * Writes attributes on an element that someone else owns, such as an element a
 * consumer passes to a component, only while that owner hasn't written them.
 * Use it to give such an element defaults that the owner can replace at any
 * time.
 *
 * In this example, a component makes the consumer's `handle` a button for as
 * long as it uses it:
 *
 * ```ts given handle: HTMLElement
 * const claims = new AttributeClaimer(handle);
 *
 * claims.set({ role: 'button', tabindex: '0', 'aria-label': 'Reorder' });
 *
 * // When the component no longer uses the handle:
 * claims.release();
 * ```
 *
 * When the consumer has given the handle an `aria-label`, that one stays, also
 * after `release`.
 *
 * An attribute's _own value_ is the value this instance wrote and still holds.
 * It stays the instance's own until anyone else writes or removes that
 * attribute. After that, the instance leaves the attribute as it is: a value
 * someone else wrote is never written over or removed. Someone else's write
 * counts at once, also in the same task, and also when the element itself makes
 * it in reaction to the instance's write, such as in its
 * `attributeChangedCallback`.
 *
 * The caller creates one instance per element, and calls {@link release} when
 * the claims end.
 *
 * For the attributes that a host mirrors to an element of its own shadow tree,
 * use `setOwnARIA` in `@ydinjs/core/controllers/useARIA.js`. It keeps the
 * component's own value under the value that the host has.
 */
export class AttributeClaimer {
  readonly #element: Element;
  readonly #owned = new Set<string>();
  readonly #observer: MutationObserver;

  /**
   * Makes a claimer for `element`, which writes nothing until the first call of
   * {@link set}. {@link AttributeClaimer} says which values it leaves alone, and
   * when to call {@link release}.
   *
   * @param element - The element whose attributes the instance claims.
   */
  constructor(element: Element) {
    this.#element = element;
    // oxlint-disable-next-line ydin/no-mutation-observer -- it tells the consumer's writes from the instance's own
    this.#observer = new MutationObserver((records) => {
      this.#disown(records);
    });
    this.#observer.observe(element, { attributes: true });
  }

  /**
   * Claims each attribute that `values` names.
   *
   * - A string is written when the element doesn't have the attribute, or has
   *   this instance's own value. It is then the instance's own value. So an
   *   attribute that someone else removed is written again.
   * - `null` removes the instance's own value, and leaves a value that someone
   *   else wrote.
   * - An attribute that `values` doesn't name is left as it is.
   *
   * @param values - Attribute names and their values.
   */
  set(values: Readonly<Record<string, string | null>>): void {
    this.#write(() => {
      for (const [name, value] of Object.entries(values)) {
        if (value === null) {
          this.#remove(name);
        } else if (
          this.#owned.has(name)
            ? this.#element.getAttribute(name) !== value
            : !this.#element.hasAttribute(name)
        ) {
          this.#element.setAttribute(name, value);
          this.#owned.add(name);
          this.#disownReactions();
        }
      }
    });
  }

  /**
   * Removes every value that is still this instance's own, and stops
   * observing the element. Call it once, and call nothing on the instance
   * after it.
   */
  release(): void {
    this.#write(() => {
      for (const name of this.#owned) {
        this.#remove(name);
      }
    });
    this.#observer.disconnect();
  }

  /**
   * Each record that reaches this method is another writer's, so its attribute
   * stops being the instance's own.
   */
  #disown(records: readonly MutationRecord[]): void {
    for (const { attributeName } of records) {
      this.#owned.delete(attributeName!);
    }
  }

  #remove(name: string): void {
    if (this.#owned.delete(name)) {
      this.#element.removeAttribute(name);
      this.#disownReactions();
    }
  }

  /**
   * Called after each of the instance's own writes and removals. The first
   * pending record is that write's own. Any other is a write that the element
   * made in reaction to it, which another writer's write is.
   */
  #disownReactions(): void {
    this.#disown(this.#observer.takeRecords().slice(1));
  }

  /**
   * Runs the instance's own writes and removals. The pending records are
   * another writer's, so they are applied first.
   */
  #write(run: () => void): void {
    this.#disown(this.#observer.takeRecords());
    run();
  }
}
