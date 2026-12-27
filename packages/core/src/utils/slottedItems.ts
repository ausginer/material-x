/**
 * Which of a slot's elements {@link trackSlottedItems} takes as items.
 *
 * @typeParam T - The items.
 */
export interface SlottedItemsOptions<T extends HTMLElement> {
  /**
   * Accepts the slot's elements that are items. Without it, every HTML element
   * assigned to the slot is an item.
   */
  readonly isItem?: (element: Element) => element is T;
  /**
   * Takes the items from the slot's elements and their light-DOM descendants,
   * in tree order, rather than from the slot's elements alone. Give `isItem`
   * with it: without it, every HTML element is an item. Shadow trees are not
   * searched.
   */
  readonly nested?: boolean;
}

function isHTMLElement(element: Element): element is HTMLElement {
  return element instanceof HTMLElement;
}

/**
 * Finds a component's items among the elements assigned to `slot`, and follows
 * their changes. It is for a component that has no other way to know its items,
 * and gives `useRovingTabindex` the function that returns them.
 *
 * `onChange` runs after each of these changes: the slot's content; an item's
 * `hidden` or `disabled` attribute; and the definition of a slotted element
 * that is defined later. With `options.nested`, it also runs when an element is
 * added to or removed from the assigned elements' subtrees, when `hidden` or
 * `disabled` changes on any element in them, and when an element in them is
 * defined later. A custom element name's definition is awaited at most once at a
 * time, and a wait keeps no element reachable.
 *
 * @remarks Call it while the component is constructed, before `slot` has its
 * first `slotchange`. The items are followed for the slot's whole life, also
 * while the component is out of the document.
 *
 * @typeParam T - The items.
 * @param slot - The slot, in the component's shadow root.
 * @param onChange - Runs after each change, once the items are read.
 * @param options - Which elements are items.
 * @returns The function that returns the items of the last read, in tree order.
 */
export function trackSlottedItems<T extends HTMLElement = HTMLElement>(
  slot: HTMLSlotElement,
  onChange: () => void,
  {
    // The default guard accepts every HTML element, which `T` then describes.
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    isItem = isHTMLElement as (element: Element) => element is T,
    nested = false,
  }: SlottedItemsOptions<T> = {},
): () => readonly T[] {
  let items: readonly T[] = [];
  let assigned: readonly Element[] = [];
  // The names whose definition is awaited. A wait holds the name and not the
  // element, so an element that leaves the items isn't kept reachable when its
  // name is never defined.
  const awaited = new Set<string>();

  // oxlint-disable-next-line ydin/no-mutation-observer -- the elements are the page's, and nothing else reports their changes
  const observer = new MutationObserver((records) => {
    // Only nested items observe a subtree's elements.
    if (records.some(({ type }) => type === 'childList')) {
      read();
    } else {
      onChange();
    }
  });

  const getCandidates = () =>
    nested
      ? assigned.flatMap((element) => [
          element,
          ...element.querySelectorAll('*'),
        ])
      : assigned;

  const read = () => {
    const candidates = getCandidates();
    items = candidates.filter((element): element is T => isItem(element));
    onChange();

    observer.disconnect();

    for (const element of nested ? assigned : items) {
      observer.observe(element, {
        attributeFilter: ['hidden', 'disabled'],
        childList: nested,
        subtree: nested,
      });
    }

    for (const element of candidates) {
      // A customized built-in element is never an item, and its local name is
      // no name that `whenDefined` accepts.
      if (
        element instanceof HTMLElement &&
        element.localName.includes('-') &&
        !element.matches(':defined') &&
        !awaited.has(element.localName)
      ) {
        // The wait holds the name, so that it doesn't hold the element.
        const name = element.localName;
        awaited.add(name);
        void customElements.whenDefined(name).then(() => {
          readDefined(name);
        });
      }
    }
  };

  const readDefined = (name: string) => {
    awaited.delete(name);
    assigned = slot.assignedElements();

    const named = getCandidates().filter(({ localName }) => localName === name);

    if (named.length > 0) {
      for (const element of named) {
        // A node cloned from a template isn't upgraded by its definition until
        // it is connected.
        customElements.upgrade(element);
      }

      read();
    }
  };

  slot.addEventListener('slotchange', () => {
    assigned = slot.assignedElements();
    read();
  });

  return () => items;
}
