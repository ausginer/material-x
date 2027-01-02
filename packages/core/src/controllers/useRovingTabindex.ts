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
   * Returns the component's current item, such as its selected one, or nothing.
   * It is the tab stop while focus is in no item, unless it can't take focus.
   * Run the component's {@link RovingTabStopUpdate} when it changes.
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
   * Applies the tab stop in place of the hook, for items that write their own
   * `tabindex`, such as custom elements whose button is in their shadow tree.
   * Each time the tab stop is chosen, it is called once for each item, in the
   * items' order, with whether that item is the tab stop. The hook then writes
   * no `tabindex` on any item and gives none back.
   *
   * The component undoes what the function applied to an element that stops
   * being an item, because no call tells the function of it.
   */
  readonly applyTabStop?: (item: T, isTabStop: boolean) => void;
}

/**
 * Tells {@link useRovingTabindex} to choose the tab stop again. Call it after
 * each change of the component's items, of its current item, of an item's
 * `hidden` or `disabled` attribute, and of the `hidden` attribute of a `<slot>`
 * that passes items on. Without the call, the tab stop can stay on an item that
 * has left or can't take focus.
 *
 * The tab stop is chosen in a microtask, once for all the calls of one task,
 * and a call reads no style. So call it at each change, without collecting
 * them. Without {@link RovingTabindexOptions.applyTabStop}, an element that is
 * no longer an item then gets back the `tabindex` attribute that it had before
 * the hook first wrote on it, or none. With it, the component undoes what that
 * function applied to the element.
 */
export type RovingTabStopUpdate = () => void;

/**
 * The slots that pass elements on to `host` from outside it, each under the
 * elements that are assigned to it: the slots in the host's light tree, which a
 * page's own element that wraps the host has there, and the slots of further
 * wrappers in what those pass on. It reads from the host down, because an
 * element's `assignedSlot` is `null` in a wrapper with a closed shadow root. A
 * slot outside any shadow tree has no assigned elements.
 */
function getForwardedSlots(
  host: Element,
): ReadonlyMap<Element, HTMLSlotElement> {
  const slots = new Map<Element, HTMLSlotElement>();

  const readSlot = (slot: HTMLSlotElement) => {
    for (const element of slot.assignedElements()) {
      slots.set(element, slot);

      if (element instanceof HTMLSlotElement) {
        readSlot(element);
      }

      readDescendants(element);
    }
  };

  const readDescendants = (element: Element) => {
    element.querySelectorAll('slot').forEach(readSlot);
  };

  readDescendants(host);

  return slots;
}

/**
 * Returns the function that says whether an item of `host` can take focus, or,
 * with `ignoresDisplay`, whether its attributes and those of the elements
 * around it let it. It reads the forwarded slots at most once, and only for an
 * item that isn't the host's descendant, so use it within one operation.
 */
function createFocusCheck(
  host: ControlledElement,
  ignoresDisplay = false,
): (item: HTMLElement) => boolean {
  let slots: ReadonlyMap<Element, HTMLSlotElement> | undefined;

  return (item) => {
    if (item.hasAttribute('disabled')) {
      return false;
    }

    if (!host.contains(item)) {
      slots ??= getForwardedSlots(host);
    }

    // The item and the elements between it and the host. A nested item's
    // computed `display` isn't `none` when only an ancestor's is. An item that
    // a wrapper passes on isn't a descendant of the host, and the way goes
    // through the slot that passes it on.
    for (
      let element: HTMLElement | null = item;
      element && element !== host;
      element = slots?.get(element) ?? element.parentElement
    ) {
      // `hidden` is read first because it is never stale: an engine can keep the
      // former computed `display` in a subtree that isn't rendered. The computed
      // `display` is empty while the host is out of the document, and the item
      // counts then.
      if (
        element.hidden ||
        (!ignoresDisplay && getComputedStyle(element).display === 'none')
      ) {
        return false;
      }
    }

    return true;
  };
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
 * The items of one host, and the item that focus was in last. The items are
 * what the component returns at each use, so none is an element that the
 * component no longer counts among them.
 */
class RovingItems<T extends HTMLElement> {
  readonly #host: ControlledElement;
  readonly #getItems: () => readonly T[];
  readonly #applyTabStop: (item: T, isTabStop: boolean) => void;
  // The item that focus was in last.
  #chosen: T | undefined;

  constructor(
    host: ControlledElement,
    getItems: () => readonly T[],
    applyTabStop: (item: T, isTabStop: boolean) => void,
  ) {
    this.#host = host;
    this.#getItems = getItems;
    this.#applyTabStop = applyTabStop;
  }

  /**
   * Forgets the chosen item when it is no longer an item, and remembers
   * `focused`, which has no `focusin` as an item when it is focused in the task
   * that adds it.
   */
  refresh(focused: T | undefined): void {
    if (focused && createFocusCheck(this.#host)(focused)) {
      this.#chosen = focused;
    } else if (this.#chosen && !this.#getItems().includes(this.#chosen)) {
      this.#chosen = undefined;
    }
  }

  /**
   * The items that can take focus.
   */
  get eligible(): readonly T[] {
    return this.#getItems().filter(createFocusCheck(this.#host));
  }

  /**
   * The item that focus is in, if any.
   */
  get focused(): T | undefined {
    // The items answer for themselves, so the tree around the host isn't
    // read. An item matches while focus is on it, in its shadow tree, in its
    // descendants or in what a slot of these shows, and the first in tree order
    // is the outermost.
    return this.#getItems().find((item) => item.matches(':focus-within'));
  }

  /**
   * The item that `event` comes from, if any.
   */
  from(event: Event): T | undefined {
    // The path also names an item of the host's own shadow tree, where the
    // event's target can be an element slotted into the item or, at the host,
    // the host itself. Read once, because each call builds it.
    const path = event.composedPath();
    return this.#getItems().find((item) => path.includes(item));
  }

  /**
   * The item that is or contains `node`. It doesn't see that an item shows a
   * `node` that is slotted into it.
   */
  holding(node: EventTarget | null | undefined): T | undefined {
    return node instanceof Node
      ? this.#getItems().find((item) => item.contains(node))
      : undefined;
  }

  /**
   * Gives the tab stop to `target`, and takes it from every other item.
   */
  setTabStop(target?: T): void {
    for (const item of this.#getItems()) {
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
   * The tab stop: the focused item, else the current one, else the item that
   * focus was in last, else the first, among the items that can take focus. When
   * there is none, the same choice, without the focused item, among those that a
   * computed `display` alone hides.
   */
  getTabStop(
    focused: T | undefined,
    getCurrent?: (items: readonly T[]) => T | null | undefined,
  ): T | undefined {
    const items = this.#getItems();
    const canTakeFocus = createFocusCheck(this.#host);

    if (focused && canTakeFocus(focused)) {
      return focused;
    }

    const preferred = [getCurrent?.(items), this.#chosen];
    // The search stops at the first that passes, because each answer can read a
    // computed style.
    const findFirst = (check: (item: T) => boolean) =>
      preferred.find(
        (item): item is T => !!item && items.includes(item) && check(item),
      ) ?? items.find(check);

    // An engine can keep the former computed `display` of an item that is shown
    // again in a subtree that isn't rendered. Such an item needs its tab stop
    // once the subtree is rendered, and nothing tells it from an item that a
    // style hides, on which a tab stop does nothing.
    return (
      findFirst(canTakeFocus) ?? findFirst(createFocusCheck(this.#host, true))
    );
  }

  /**
   * The item `step` places from `from` among the items that can take focus,
   * wrapping at both ends unless `stops`, when a step past an end has no item.
   * `from` counts as a place even when it can't take focus, so a step from it
   * goes to its neighbor.
   */
  step(from: T, step: -1 | 1, stops: boolean): T | undefined {
    const canTakeFocus = createFocusCheck(this.#host);
    const places = this.#getItems().filter(
      (item) => item === from || canTakeFocus(item),
    );
    const index = places.indexOf(from) + step;

    if (stops && (index < 0 || index === places.length)) {
      return undefined;
    }

    const target = places.at(index % places.length);

    return target === from && !canTakeFocus(from) ? undefined : target;
  }
}

/**
 * Makes the items of a composite, such as a radio group, tabs or a toolbar, one
 * stop of the Tab key, and moves focus between them with the arrow keys, `Home`
 * and `End`. Use it so that a keyboard user passes the whole composite with one
 * press of Tab, and not with one for each item.
 *
 * In this example, the constructor of a tab bar does this for the tabs that a
 * page puts in its slot, and Tab enters the bar at the selected tab. `host` is
 * the tab bar, and `slot` is in its shadow root:
 *
 * ```ts given host: import('../element.ts').ControlledElement, slot: HTMLSlotElement
 * import { trackSlottedItems } from '@ydinjs/core/utils/slottedItems.js';
 *
 * const getTabs = trackSlottedItems(slot, () => updateTabStop());
 *
 * const updateTabStop: RovingTabStopUpdate = useRovingTabindex(host, getTabs, {
 *   getCurrent: (tabs) => tabs.find((tab) => tab.ariaSelected === 'true'),
 *   getAxis: () => 'horizontal',
 * });
 * ```
 *
 * `trackSlottedItems` calls `updateTabStop` when the tabs change. The tab bar
 * also calls it itself, after it selects another tab.
 *
 * - **The tab stop** is the item that focus is in. While focus is in none, it
 *   is the current item that `options.getCurrent` returns, else the item that
 *   focus was in last, else the first item. An item that can't take focus is
 *   passed over, and when none can, Tab doesn't reach the items. The hook gives
 *   the tab stop `tabIndex` 0 and every other item -1, unless
 *   `options.applyTabStop` applies the tab stop.
 * - **An item can take focus** when it has no `disabled` attribute, and neither
 *   it nor an element between it and the host has a `hidden` attribute or a
 *   computed `display` of `none`. When a page's own element around the host
 *   passes the item on, the `<slot>` that does so is one of these elements.
 * - **The keys:** `Home` and `End` move focus to the first and the last item
 *   that can take focus. The arrows of `options.getAxis` move it to the
 *   previous and the next one, and wrap at both ends unless
 *   `options.stopAtEnds` is set. A key that moves focus prevents its default. A
 *   key does nothing when it has a modifier (`Shift`, `Alt`, `Ctrl`, `Meta`),
 *   when its default is already prevented, or when it doesn't come from inside
 *   an item. So an item that needs an arrow key for itself prevents the key's
 *   default.
 *
 * The caller makes sure that:
 *
 * - It runs the returned function after each change that
 *   {@link RovingTabStopUpdate} names, because the hook observes neither the
 *   items nor their attributes. It follows only focus and the host's connection
 *   itself.
 * - An item is hidden with its `hidden` attribute. When a style change alone
 *   hides or shows an item, the keys follow it at once, but the tab stop stays
 *   as it is until it is chosen again.
 * - The items have their roles and their ARIA states, and the selection changes
 *   where it has to, such as in `options.onKeyFocus`. The hook writes no ARIA
 *   and changes no selection.
 *
 * @typeParam T - The component's items.
 * @param host - Host element of the items. It must have an open shadow root
 *   when this function is called, also when no item is in it: the hook follows
 *   the items' focus there.
 * @param getItems - Returns the component's items now, in tree order, from the
 *   host's slots or its shadow tree. It is called at each key and each time the
 *   tab stop is chosen. For the elements of a slot, `trackSlottedItems` in
 *   `@ydinjs/core/utils/slottedItems.js` gives this function.
 * @param options - The component's current item, axis, ends, selection and tab
 *   stop.
 * @returns The function that tells the hook to choose the tab stop again.
 */
export function useRovingTabindex<T extends HTMLElement = HTMLElement>(
  host: ControlledElement,
  getItems: () => readonly T[],
  {
    getCurrent,
    getAxis,
    onKeyFocus,
    stopAtEnds = false,
    onEnd,
    applyTabStop,
  }: RovingTabindexOptions<T> = {},
): RovingTabStopUpdate {
  // The `tabindex` attribute of each item that the default write wrote on, as
  // it was before the first write since the element became an item. The next
  // update removes an element that left, so none is kept reachable.
  const former = new Map<T, string | null>();

  const items = new RovingItems<T>(
    host,
    getItems,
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
    if (former.size > 0) {
      const kept = new Set(getItems());

      for (const [element, attribute] of former) {
        if (!kept.has(element)) {
          setAttribute(element, 'tabindex', attribute);
          former.delete(element);
        }
      }
    }

    // Read once, because the getter asks each item.
    const { focused } = items;
    items.refresh(focused);
    chooseTabStop(focused);
  };

  // While the host was out, no item had a computed `display`.
  useConnected(host, update);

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

    const from = items.from(event);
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
  // Focus that moves between two items of the host's own shadow tree fires
  // nothing at the host, so its root hears it. An event of a slotted item passes
  // through the root too.
  const root = host.shadowRoot!;
  root.addEventListener('focusin', (event) => {
    // Clicking an item should update the tab stop immediately.
    const item = items.from(event);

    if (item && !item.hasAttribute('disabled')) {
      items.choose(item);
    }
  });
  root.addEventListener('focusout', (event) => {
    // Focus moving into another item gives it the tab stop at its `focusin`.
    // Focus moving into an element that is slotted into an item makes a choice
    // here first, because the event has no path of the related target. The
    // related target is `null` when focus leaves the document. The DOM types
    // know no focus events of a shadow root.
    if (!items.holding((event as FocusEvent).relatedTarget)) {
      chooseTabStop(undefined);
    }
  });

  let isQueued = false;

  return () => {
    if (!isQueued) {
      isQueued = true;
      queueMicrotask(() => {
        isQueued = false;
        update();
      });
    }
  };
}
