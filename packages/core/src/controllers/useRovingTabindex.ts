import type { ControlledElement } from '../element.ts';
import { useConnected } from './useConnected.ts';
import { useEvents } from './useEvents.ts';
import { useSlot } from './useSlot.ts';

/**
 * The arrow keys that move focus between the items.
 *
 * - `horizontal`: `ArrowLeft` and `ArrowRight`, mirrored when the host's
 *   computed `direction` is `rtl`.
 * - `vertical`: `ArrowUp` and `ArrowDown`, never mirrored.
 * - `both`: the four arrows. `ArrowLeft` and `ArrowUp` move to the previous
 *   item, `ArrowRight` and `ArrowDown` to the next, and all four are mirrored
 *   when the host's computed `direction` is `rtl`.
 */
export type RovingAxis = 'horizontal' | 'vertical' | 'both';

/**
 * What a component tells {@link useRovingTabindex} about its items.
 *
 * @typeParam T - The component's items.
 */
export interface RovingTabindexOptions<T extends HTMLElement> {
  /**
   * Selector of the slot whose elements are the items, in the host's shadow
   * root. Defaults to the first `slot`.
   */
  readonly slot?: string;
  /**
   * Accepts the slot's elements that are items. Without it, every element
   * assigned to the slot is an item.
   */
  readonly isItem?: (element: Element) => element is T;
  /**
   * Returns the component's current item, such as its selected one, or nothing.
   * It is called with the items, in slot order, each time the tab stop is
   * chosen.
   */
  readonly getCurrent?: (items: readonly T[]) => T | null | undefined;
  /**
   * Returns the arrow keys that move focus. It is read at each key, so an
   * orientation that changes needs no other call. Defaults to `both`.
   */
  readonly getAxis?: () => RovingAxis;
  /**
   * Makes selection follow focus. It is called with the item that a key moved
   * focus to, once focus is on it. Focus that Tab, a pointer or a script moves
   * calls nothing.
   */
  readonly onKeyFocus?: (item: T) => void;
}

/**
 * Says that the component's current item may have changed, so the tab stop is
 * chosen again at once.
 */
export type RovingTabStopUpdate = () => void;

function isHTMLElement(element: Element): element is HTMLElement {
  return element instanceof HTMLElement;
}

function canTakeFocus(item: HTMLElement): boolean {
  // `hidden` is read first because it is never stale: an engine can keep the
  // former computed `display` in a subtree that isn't rendered. The computed
  // `display` is empty while the host is out of the document, and the item
  // counts then.
  return (
    !item.hasAttribute('disabled') &&
    !item.hidden &&
    getComputedStyle(item).display !== 'none'
  );
}

// Don't hijack modified key combos; let the browser handle them.
function hasKeyModifier(event: KeyboardEvent): boolean {
  return event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
}

/**
 * The items of one host, and the item that focus was in last.
 */
class RovingItems<T extends HTMLElement> {
  readonly #host: ControlledElement;
  #items: readonly T[] = [];
  // The item that focus was in last, while it is an item.
  #chosen: T | undefined;

  constructor(host: ControlledElement) {
    this.#host = host;
  }

  // Signal-style API: avoids `items.items` at the call site.
  // oxlint-disable-next-line accessor-pairs
  set value(value: readonly T[]) {
    this.#items = value;

    // An item that is focused in the task that adds it has no `focusin` as an
    // item.
    const { focused } = this;
    this.#chosen =
      (focused && canTakeFocus(focused) ? focused : undefined) ??
      value.find((item) => item === this.#chosen);
  }

  /**
   * The items that can take focus.
   */
  get eligible(): readonly T[] {
    return this.#items.filter(canTakeFocus);
  }

  /**
   * The item that focus is in, if any.
   */
  get focused(): T | undefined {
    // A connected host's root is a document or a shadow root. Any other root
    // has no `activeElement`, and nothing in it has focus.
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    const root = this.#host.getRootNode() as Partial<DocumentOrShadowRoot>;
    return this.holding(root.activeElement);
  }

  /**
   * The item that is or contains `node`, in the host's tree.
   */
  holding(node: EventTarget | null | undefined): T | undefined {
    return node instanceof Node
      ? this.#items.find((item) => item.contains(node))
      : undefined;
  }

  /**
   * Gives the tab stop to `target`, and takes it from every other item.
   */
  setTabStop(target?: T): void {
    for (const item of this.#items) {
      item.tabIndex = item === target ? 0 : -1;
    }
  }

  /**
   * Gives the tab stop to the item that focus entered, and remembers it.
   */
  choose(item: T): void {
    this.#chosen = item;
    this.setTabStop(item);
  }

  /**
   * The tab stop: the focused item, else `current`, else the item that focus
   * was in last, else the first, among the items that can take focus.
   */
  getTabStop(
    focused: T | undefined,
    getCurrent?: (items: readonly T[]) => T | null | undefined,
  ): T | undefined {
    const { eligible } = this;
    const current = getCurrent?.(this.#items);

    return (
      eligible.find((item) => item === focused) ??
      eligible.find((item) => item === current) ??
      eligible.find((item) => item === this.#chosen) ??
      eligible[0]
    );
  }

  /**
   * The item `step` places from `from` among the items that can take focus,
   * wrapping at both ends. `from` counts as a place even when it can't take
   * focus, so a step from it goes to its neighbour.
   */
  step(from: T, step: number): T | undefined {
    const places = this.#items.filter(
      (item) => item === from || canTakeFocus(item),
    );
    const target = places.at((places.indexOf(from) + step) % places.length);

    return target === from && !canTakeFocus(from) ? undefined : target;
  }
}

/**
 * Registers roving focus over the items of a composite, such as a radio group,
 * tabs or a toolbar.
 *
 * The items are the elements assigned to the slot that `options.isItem`
 * accepts. An item can take focus when it has no `disabled` attribute and no
 * `hidden` attribute, and its computed `display` isn't `none`. Exactly one item
 * that can take focus has `tabIndex` 0, or none when no item can, and every
 * other item has -1.
 *
 * While focus is in an item that can take focus, that item is the tab stop.
 * Otherwise, it is the first of these that can take focus: the current item
 * that `options.getCurrent` returns; the item that focus was in last, while it
 * is an item; the first item. The tab stop is chosen again when focus leaves
 * the items, when the component calls the returned function, when the slot's
 * content or an item's `hidden` or `disabled` attribute changes, when the host
 * connects, and when a slotted element is defined later.
 *
 * `Home` and `End` move focus to the first and the last item that can take
 * focus, and the arrows of `options.getAxis` to the previous and the next one,
 * wrapping at both ends. A key acts only when it has no modifier (`Shift`,
 * `Alt`, `Ctrl`, `Meta`), its default isn't prevented, and it comes from
 * inside an item, which it moves from. A key that moves focus prevents its
 * default, and then calls `options.onKeyFocus`.
 *
 * The controller writes no ARIA and changes no selection.
 *
 * @remarks Hide an item with its `hidden` attribute: when a style change alone
 * hides or shows an item, the keys follow it at once, and the tab stop is
 * chosen again only at the next of the changes above.
 *
 * @typeParam T - The component's items.
 * @param host - Host element whose slot holds the items.
 * @param options - The component's items, current item, axis and selection.
 * @returns The function that says the current item may have changed.
 */
export function useRovingTabindex<T extends HTMLElement = HTMLElement>(
  host: ControlledElement,
  {
    slot: slotSelector = 'slot',
    // The default guard accepts every element, which `T` then describes.
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    isItem = isHTMLElement as (element: Element) => element is T,
    getCurrent,
    getAxis,
    onKeyFocus,
  }: RovingTabindexOptions<T> = {},
): RovingTabStopUpdate {
  const items = new RovingItems<T>(host);

  const chooseTabStop = (focused: T | undefined) => {
    items.setTabStop(items.getTabStop(focused, getCurrent));
  };

  const update = () => {
    chooseTabStop(items.focused);
  };

  const observer = new MutationObserver(update);

  const read = (nodes: readonly Node[]) => {
    const value = nodes.filter(
      (node): node is T => node instanceof Element && isItem(node),
    );
    items.value = value;
    update();

    observer.disconnect();

    for (const item of value) {
      observer.observe(item, { attributeFilter: ['hidden', 'disabled'] });
    }
  };

  // While the host was out, no item had a computed `display`.
  useConnected(host, update);

  useSlot(host, slotSelector, (slot, nodes) => {
    read(nodes);

    for (const node of nodes) {
      // A customized built-in element is never an item, and its local name is
      // no name that `whenDefined` accepts.
      if (
        node instanceof HTMLElement &&
        node.localName.includes('-') &&
        !node.matches(':defined')
      ) {
        void customElements.whenDefined(node.localName).then(() => {
          const current = slot.assignedNodes();

          if (current.includes(node)) {
            // A node cloned from a template isn't upgraded by its definition
            // until it is connected.
            customElements.upgrade(node);
            read(current);
          }
        });
      }
    }
  });

  useEvents(host, {
    keydown(event) {
      const { key } = event;
      const isEdge = key === 'Home' || key === 'End';
      const isVertical = key === 'ArrowUp' || key === 'ArrowDown';

      if (
        (!isEdge &&
          !isVertical &&
          key !== 'ArrowLeft' &&
          key !== 'ArrowRight') ||
        event.defaultPrevented ||
        hasKeyModifier(event)
      ) {
        return;
      }

      // The target is retargeted to the host's tree, so a key from an item's
      // shadow tree comes from the item.
      const from = items.holding(event.target);
      if (!from) {
        return;
      }

      let target: T | undefined;

      if (isEdge) {
        target = items.eligible.at(key === 'Home' ? 0 : -1);
      } else {
        const axis = getAxis?.() ?? 'both';

        if (axis === (isVertical ? 'horizontal' : 'vertical')) {
          return;
        }

        const step = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1;
        const isMirrored =
          axis !== 'vertical' && getComputedStyle(host).direction === 'rtl';

        target = items.step(from, isMirrored ? -step : step);
      }

      if (!target) {
        return;
      }

      // Prevent scrolling when moving focus.
      event.preventDefault();
      items.choose(target);
      target.focus();
      onKeyFocus?.(target);
    },
    focusin(event) {
      // Clicking an item should update the tab stop immediately.
      const item = items.holding(event.target);

      if (item && !item.hasAttribute('disabled')) {
        items.choose(item);
      }
    },
    focusout(event) {
      // Focus moving into another item gives it the tab stop at its `focusin`.
      // The related target is retargeted to the host's tree, and is `null`
      // when focus leaves the document.
      if (!items.holding(event.relatedTarget)) {
        chooseTabStop(undefined);
      }
    },
  });

  return update;
}
