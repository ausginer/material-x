/**
 * Which of a slot's elements {@link trackSlottedItems} takes as items.
 *
 * @typeParam T - The items.
 */
export interface SlottedItemsOptions<T extends HTMLElement> {
  /**
   * Accepts the slot's elements that are items. Without it, every HTML element
   * that reaches the slot is an item.
   */
  readonly isItem?: (element: Element) => element is T;
  /**
   * Takes the items from the slot's elements and their light-DOM descendants,
   * in tree order, rather than from the slot's elements alone. Use it for items
   * that a page puts inside other elements, such as the items of a list in the
   * slot. Give `isItem` with it: without it, every HTML element is an item.
   *
   * Shadow trees are not searched. A `<slot>` of a shadow tree among the
   * descendants stands for the elements that reach it, and their descendants.
   *
   * `onChange` then also runs when an element is added to or removed from the
   * subtrees of the slot's elements, when a `<slot>` in them passes other
   * elements on, when `hidden` or `disabled` changes on any element in them,
   * and when an element in them is defined later.
   */
  readonly nested?: boolean;
}

function isHTMLElement(element: Element): element is HTMLElement {
  return element instanceof HTMLElement;
}

/** Whether `element` is a `<slot>` that passes elements on. */
function isForwardedSlot(element: Element): element is HTMLSlotElement {
  return (
    element instanceof HTMLSlotElement &&
    element.getRootNode() instanceof ShadowRoot
  );
}

/**
 * Finds a component's items among the elements that a page puts in its slot,
 * and tells the component when they change. Use it when the component has no
 * other way to know its items, such as when they are plain buttons. A
 * `slotchange` event alone doesn't tell of an item that is hidden, disabled or
 * defined later.
 *
 * In this example, the constructor of a button bar moves focus between the
 * buttons in its slot. `host` is the button bar, and `slot` is in its shadow
 * root:
 *
 * ```ts given host: import('@ydinjs/core/element.js').ControlledElement, slot: HTMLSlotElement
 * import {
 *   type RovingTabStopUpdate,
 *   useRovingTabindex,
 * } from '@ydinjs/core/controllers/useRovingTabindex.js';
 *
 * const getButtons = trackSlottedItems(slot, () => updateTabStop(), {
 *   isItem: (element) => element instanceof HTMLButtonElement,
 * });
 *
 * const updateTabStop: RovingTabStopUpdate = useRovingTabindex(host, getButtons);
 * ```
 *
 * An element reaches `slot` when it is assigned to it, or when a `<slot>` of
 * another shadow tree that is assigned to it passes the element on, as in a
 * page's own element that wraps the component. That `<slot>` is no item.
 *
 * Call the function while the component is constructed, before `slot` has its
 * first `slotchange`, which is when the items are first read. They are followed
 * for the slot's whole life, also while the component is out of the document.
 *
 * @typeParam T - The items.
 * @param slot - The slot, in the component's shadow root.
 * @param onChange - Runs once the items are read, after each change of the
 *   slot's content, of an item's `hidden` or `disabled` attribute, or of the
 *   `hidden` attribute of a `<slot>` that passes elements on, and when a
 *   slotted element is defined later. {@link SlottedItemsOptions.nested} adds
 *   more changes.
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
  // The elements that reach the slot and, with `nested`, the ones that a
  // forwarded slot inside them passes on. Their subtrees have the items.
  let roots: Element[] = [];
  // The forwarded slots on the way to the roots, whose `hidden` hides what they
  // pass on.
  let forwarded: HTMLSlotElement[] = [];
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

  // Finds the roots again, and returns the elements that can be items, in the
  // order in which the slot shows them.
  const getCandidates = (): readonly Element[] => {
    roots = [];
    forwarded = [];
    const candidates: Element[] = [];

    const addRoot = (element: Element) => {
      if (!isForwardedSlot(element)) {
        roots.push(element);
      }

      add(element);
    };

    const add = (element: Element) => {
      if (isForwardedSlot(element)) {
        forwarded.push(element);
        // The slot shows its fallback content while no node is assigned to it.
        const passed = element.assignedNodes().length
          ? element.assignedElements()
          : [...element.children];
        passed.forEach(addRoot);
        return;
      }

      candidates.push(element);

      if (nested) {
        [...element.children].forEach(add);
      }
    };

    slot.assignedElements().forEach(addRoot);

    return candidates;
  };

  const read = () => {
    const candidates = getCandidates();
    items = candidates.filter((element): element is T => isItem(element));
    onChange();

    observer.disconnect();

    for (const element of nested ? roots : items) {
      observer.observe(element, {
        attributeFilter: ['hidden', 'disabled'],
        childList: nested,
        subtree: nested,
      });
    }

    for (const element of forwarded) {
      observer.observe(element, { attributeFilter: ['hidden'] });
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

  // The `slotchange` of a forwarded slot inside the roots bubbles to here too.
  slot.addEventListener('slotchange', read);

  return () => items;
}
