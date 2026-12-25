import { setAttribute } from '../attribute.ts';
import type { ControlledElement } from '../element.ts';
import { useConnected } from './useConnected.ts';

/**
 * The arrow keys that move focus between the items.
 *
 * - `horizontal`: `ArrowLeft` and `ArrowRight`, mirrored when the host's
 *   computed `direction` is `rtl`.
 * - `vertical`: `ArrowUp` and `ArrowDown`, never mirrored.
 * - `both`: the four arrows. `ArrowLeft` and `ArrowUp` move to the previous
 *   item, `ArrowRight` and `ArrowDown` to the next. `ArrowLeft` and
 *   `ArrowRight` are mirrored when the host's computed `direction` is `rtl`,
 *   and `ArrowUp` and `ArrowDown` never are.
 */
export type RovingAxis = 'horizontal' | 'vertical' | 'both';

/**
 * The end of the items that an arrow key would move past: the first or the
 * last item that can take focus.
 */
export type RovingEnd = 'first' | 'last';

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
   * Takes the items from the slot's elements and their light-DOM descendants,
   * in tree order, rather than from the slot's elements alone. The items of
   * all the slot's elements are one group. Give `isItem` with it: without it,
   * every element is an item. Shadow trees are not searched.
   */
  readonly nested?: boolean;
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
  /**
   * Makes the ends stop: an arrow key that would move past the first or the
   * last item that can take focus moves nothing, and its default isn't
   * prevented. Without it, the arrow keys wrap at both ends.
   */
  readonly stopAtEnds?: boolean;
  /**
   * Called, when the ends stop, with the end that an arrow key would move past
   * and the key's event. The function may move focus and prevent the default.
   */
  readonly onEnd?: (end: RovingEnd, event: KeyboardEvent) => void;
  /**
   * Applies the tab stop in place of the controller. Each time the tab stop is
   * chosen, it is called once for each item of the controller's last read of
   * its slot, in slot order, with whether that item is the tab stop, and the
   * controller writes no `tabindex` on any item and gives none back.
   *
   * An element that stops being an item, by its removal, its move or a change
   * of its `slot` attribute, is still an item until the controller's next read
   * of the slot. A choice before that read calls the function for it, such as
   * the choice at a `focusout` that the engine fires during the removal of a
   * focused item, or a call of the returned function in the same task. No call
   * tells the function that the element left. The element keeps what the
   * function applied until the component undoes it, and the component ignores
   * a call for an element that it no longer counts among its items.
   */
  readonly applyTabStop?: (item: T, isTabStop: boolean) => void;
}

/**
 * Says that the component's current item may have changed, so the tab stop is
 * chosen again at once.
 */
export type RovingTabStopUpdate = () => void;

function isHTMLElement(element: Element): element is HTMLElement {
  return element instanceof HTMLElement;
}

function canTakeFocus(item: HTMLElement, host: ControlledElement): boolean {
  if (item.hasAttribute('disabled')) {
    return false;
  }

  // The item and the elements between it and the host. A nested item's
  // computed `display` isn't `none` when only an ancestor's is.
  for (
    let element: HTMLElement | null = item;
    element && element !== host;
    element = element.parentElement
  ) {
    // `hidden` is read first because it is never stale: an engine can keep the
    // former computed `display` in a subtree that isn't rendered. The computed
    // `display` is empty while the host is out of the document, and the item
    // counts then.
    if (element.hidden || getComputedStyle(element).display === 'none') {
      return false;
    }
  }

  return true;
}

// Don't hijack modified key combos; let the browser handle them.
function hasKeyModifier({
  altKey,
  ctrlKey,
  metaKey,
  shiftKey,
}: KeyboardEvent): boolean {
  return altKey || ctrlKey || metaKey || shiftKey;
}

/**
 * The items of one host, and the item that focus was in last.
 */
class RovingItems<T extends HTMLElement> {
  readonly #host: ControlledElement;
  readonly #applyTabStop: (item: T, isTabStop: boolean) => void;
  #items: readonly T[] = [];
  // The item that focus was in last, while it is an item.
  #chosen: T | undefined;

  constructor(
    host: ControlledElement,
    applyTabStop: (item: T, isTabStop: boolean) => void,
  ) {
    this.#host = host;
    this.#applyTabStop = applyTabStop;
  }

  // Signal-style API: avoids `items.items` at the call site.
  // oxlint-disable-next-line accessor-pairs
  set value(value: readonly T[]) {
    this.#items = value;

    // An item that is focused in the task that adds it has no `focusin` as an
    // item. Read once, because the getter asks each item.
    const { focused } = this;
    this.#chosen =
      (focused && canTakeFocus(focused, this.#host) ? focused : undefined) ??
      value.find((item) => item === this.#chosen);
  }

  /**
   * The items that can take focus.
   */
  get eligible(): readonly T[] {
    return this.#items.filter((item) => canTakeFocus(item, this.#host));
  }

  /**
   * The item that focus is in, if any.
   */
  get focused(): T | undefined {
    // The items answer for themselves, so the tree around the host isn't
    // read. An item matches while focus is on it, in its shadow tree or in its
    // descendants, and the first in tree order is the outermost.
    return this.#items.find((item) => item.matches(':focus-within'));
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
      this.#applyTabStop(item, item === target);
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
    // Read once, because the getter reads the style of each item.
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
   * wrapping at both ends unless `stops`, when a step past an end has no item.
   * `from` counts as a place even when it can't take focus, so a step from it
   * goes to its neighbour.
   */
  step(from: T, step: -1 | 1, stops: boolean): T | undefined {
    const places = this.#items.filter(
      (item) => item === from || canTakeFocus(item, this.#host),
    );
    const index = places.indexOf(from) + step;

    if (stops && (index < 0 || index === places.length)) {
      return undefined;
    }

    const target = places.at(index % places.length);

    return target === from && !canTakeFocus(from, this.#host)
      ? undefined
      : target;
  }
}

/**
 * Registers roving focus over the items of a composite, such as a radio group,
 * tabs or a toolbar.
 *
 * The items are the elements assigned to the slot that `options.isItem`
 * accepts. With `options.nested`, they are the elements that it accepts among
 * the assigned elements and their light-DOM descendants, in tree order. An item
 * can take focus when it has no `disabled` attribute, and neither it nor an
 * element between it and the slot has a `hidden` attribute or a computed
 * `display` of `none`. Exactly one item that can take focus is the tab stop,
 * or none when no item can. By default, the controller gives the tab stop
 * `tabIndex` 0 and every other item -1, and an element that stops being an
 * item gets back the `tabindex` attribute that it had before the controller
 * first wrote on it, or none. With `options.applyTabStop`, the component
 * applies the tab stop instead, and the controller writes no `tabindex`.
 *
 * While focus is in an item that can take focus, that item is the tab stop.
 * Otherwise, it is the first of these that can take focus: the current item
 * that `options.getCurrent` returns; the item that focus was in last, while it
 * is an item; the first item. The tab stop is chosen again when focus leaves
 * the items, when the component calls the returned function, when the slot's
 * content or an item's `hidden` or `disabled` attribute changes, when the host
 * connects, and when a slotted element is defined later. With
 * `options.nested`, it is also chosen again when an element is added to or
 * removed from the assigned elements' subtrees, or a `hidden` or `disabled`
 * attribute changes on any element in them, and when an element in them is
 * defined later. The controller awaits a custom element name's definition at
 * most once at a time, and a wait keeps no element reachable.
 *
 * `Home` and `End` move focus to the first and the last item that can take
 * focus, and the arrows of `options.getAxis` to the previous and the next one,
 * wrapping at both ends. With `options.stopAtEnds`, an arrow that would move
 * past an end moves nothing, prevents nothing, and calls `options.onEnd`. A key
 * acts only when it has no modifier (`Shift`, `Alt`, `Ctrl`, `Meta`), its
 * default isn't prevented, and it comes from inside an item, which it moves
 * from. A key that moves focus prevents its default, and then calls
 * `options.onKeyFocus`.
 *
 * The controller writes no ARIA and changes no selection.
 *
 * @remarks Hide an item with its `hidden` attribute: when a style change alone
 * hides or shows an item, the keys follow it at once, and the tab stop is
 * chosen again only at the next of the changes above.
 *
 * @typeParam T - The component's items.
 * @param host - Host element whose slot holds the items.
 * @param options - The component's items, current item, axis, ends,
 *   selection and tab stop.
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
    nested,
    getAxis,
    onKeyFocus,
    stopAtEnds = false,
    onEnd,
    applyTabStop,
  }: RovingTabindexOptions<T> = {},
): RovingTabStopUpdate {
  // The `tabindex` attribute of each item that the default write wrote on, as
  // it was before the first write since the element became an item. Only items
  // are keys, so an element that left isn't kept reachable.
  const former = new Map<T, string | null>();

  const items = new RovingItems<T>(
    host,
    applyTabStop ??
      ((item, isTabStop) => {
        if (!former.has(item)) {
          former.set(item, item.getAttribute('tabindex'));
        }

        item.tabIndex = isTabStop ? 0 : -1;
      }),
  );

  const chooseTabStop = (focused: T | undefined) => {
    items.setTabStop(items.getTabStop(focused, getCurrent));
  };

  const update = () => {
    chooseTabStop(items.focused);
  };

  const slot = host.shadowRoot!.querySelector<HTMLSlotElement>(slotSelector)!;
  let assigned: readonly Node[] = [];
  // The names whose definition is awaited. A wait holds the name and not the
  // element, so an element that leaves the items isn't kept reachable when its
  // name is never defined.
  const awaited = new Set<string>();

  const observer = new MutationObserver((records) => {
    // Only nested items observe a subtree's elements.
    if (records.some(({ type }) => type === 'childList')) {
      read();
    } else {
      update();
    }
  });

  const getCandidates = () =>
    nested
      ? assigned.flatMap((node) =>
          node instanceof Element ? [node, ...node.querySelectorAll('*')] : [],
        )
      : assigned;

  const read = () => {
    const candidates = getCandidates();
    const value = candidates.filter(
      (node): node is T => node instanceof Element && isItem(node),
    );

    if (former.size > 0) {
      const kept = new Set(value);

      for (const [element, attribute] of former) {
        if (!kept.has(element)) {
          setAttribute(element, 'tabindex', attribute);
          former.delete(element);
        }
      }
    }

    items.value = value;
    update();

    observer.disconnect();

    if (nested) {
      for (const node of assigned) {
        if (node instanceof Element) {
          observer.observe(node, {
            attributeFilter: ['hidden', 'disabled'],
            childList: true,
            subtree: true,
          });
        }
      }
    } else {
      for (const item of value) {
        observer.observe(item, { attributeFilter: ['hidden', 'disabled'] });
      }
    }

    for (const node of candidates) {
      // A customized built-in element is never an item, and its local name is
      // no name that `whenDefined` accepts.
      if (
        node instanceof HTMLElement &&
        node.localName.includes('-') &&
        !node.matches(':defined') &&
        !awaited.has(node.localName)
      ) {
        // The wait holds the name, so that it doesn't hold the element.
        const name = node.localName;
        awaited.add(name);
        void customElements.whenDefined(name).then(() => {
          readDefined(name);
        });
      }
    }
  };

  const readDefined = (name: string) => {
    awaited.delete(name);
    assigned = slot.assignedNodes();

    const named = getCandidates().filter(
      (node): node is Element =>
        node instanceof Element && node.localName === name,
    );

    if (named.length > 0) {
      for (const node of named) {
        // A node cloned from a template isn't upgraded by its definition until
        // it is connected.
        customElements.upgrade(node);
      }

      read();
    }
  };

  // While the host was out, no item had a computed `display`.
  useConnected(host, update);

  slot.addEventListener('slotchange', () => {
    assigned = slot.assignedNodes();
    read();
  });

  host.addEventListener('keydown', (event) => {
    const isEdge = event.key === 'Home' || event.key === 'End';
    const isVertical = event.key === 'ArrowUp' || event.key === 'ArrowDown';

    if (
      (!isEdge &&
        !isVertical &&
        event.key !== 'ArrowLeft' &&
        event.key !== 'ArrowRight') ||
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
      target = items.eligible.at(event.key === 'Home' ? 0 : -1);
    } else {
      const axis = getAxis?.() ?? 'both';

      if (axis === (isVertical ? 'horizontal' : 'vertical')) {
        return;
      }

      const isBackward = event.key === 'ArrowLeft' || event.key === 'ArrowUp';
      // Only the horizontal arrows follow the inline direction.
      const isMirrored =
        !isVertical && getComputedStyle(host).direction === 'rtl';
      const step = isBackward === isMirrored ? 1 : -1;

      target = items.step(from, step, stopAtEnds);

      if (!target && stopAtEnds) {
        onEnd?.(step < 0 ? 'first' : 'last', event);
        return;
      }
    }

    if (!target) {
      return;
    }

    // Prevent scrolling when moving focus.
    event.preventDefault();
    items.choose(target);
    target.focus();
    onKeyFocus?.(target);
  });
  host.addEventListener('focusin', ({ target }) => {
    // Clicking an item should update the tab stop immediately.
    const item = items.holding(target);

    if (item && !item.hasAttribute('disabled')) {
      items.choose(item);
    }
  });
  host.addEventListener('focusout', ({ relatedTarget }) => {
    // Focus moving into another item gives it the tab stop at its `focusin`.
    // The related target is retargeted to the host's tree, and is `null`
    // when focus leaves the document.
    if (!items.holding(relatedTarget)) {
      chooseTabStop(undefined);
    }
  });

  return update;
}
