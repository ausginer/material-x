import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import {
  type RovingTabStopUpdate,
  useRovingTabindex,
} from '@ydinjs/core/controllers/useRovingTabindex.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { useChildren } from '../core/utils/useChildren.ts';
import { useCore } from '../core/utils/useCore.ts';
import barStyles from './styles/bar/main.css.ts' with { type: 'css' };
import { SCROLLABLE_STATE, SECONDARY_STATE, type TabPart } from './utils.ts';

/** An item of a tabs container: an `mx-tab` or an `mx-link-tab`. */
export type TabItem = ControlledElement & Readonly<{ selected: boolean }>;

/**
 * Gives a tabs container its shadow root, from `template`, whose part `bar`
 * holds the default slot, and its host the ARIA of `aria`.
 */
export function useTabsCore(
  host: ControlledElement,
  template: HTMLTemplateElement,
  aria: Partial<ARIAMixin>,
): ShadowRoot {
  return useCore(host, [template], aria, [barStyles]);
}

/** What a container does when its items or their selection change. */
export type TabsCallbacks = Readonly<{
  /** Runs after each read of the items, and each change of a selection. */
  update?: (items: readonly TabItem[]) => void;
}>;

/**
 * What a tabs container does with `bar` and `slot`, the default slot that the
 * bar holds: it joins its items, the elements assigned to `slot` that `parts`
 * holds, gives each its variant and layout as custom states, and makes them
 * one tab stop, the selected item while focus is outside them. When the page
 * selects an item, the item's indicator moves from the place of the item that
 * was selected before it, and a scrollable bar brings the item into view.
 *
 * @returns The container's items, in the slot's order.
 */
export function useTabsBehavior(
  host: ControlledElement,
  bar: HTMLElement,
  slot: HTMLSlotElement,
  parts: WeakMap<Element, TabPart>,
  { update }: TabsCallbacks = {},
): () => readonly TabItem[] {
  let items: readonly TabItem[] = [];
  let secondary = false;
  let scrollable = false;
  // The item whose indicator was drawn last, while it is an item: the place
  // that the next selected item's indicator moves from.
  let shown: TabItem | undefined;

  const updateTabStop: RovingTabStopUpdate = useRovingTabindex<TabItem>(host, {
    slot: '.bar > slot',
    isItem: (element): element is TabItem => parts.has(element),
    getCurrent: (current) => current.find((item) => item.selected),
    getAxis: () => 'horizontal',
    // The controller reads the slot apart from the container, so an item may
    // not be joined yet, or be held by another container since.
    applyTabStop(item, isTabStop) {
      if (items.includes(item)) {
        parts.get(item)!.setTabStop(isTabStop);
      }
    },
  });

  // Scrolls the bar along its inline axis, and nothing else, until the item
  // is wholly in view. Chromium and WebKit round a scroll position to whole
  // pixels, and Firefox keeps the fraction, so the shift is rounded away from
  // the item's edges: no engine then leaves part of the item out of view.
  const reveal = (item: TabItem) => {
    if (!scrollable) {
      return;
    }

    const view = bar.getBoundingClientRect();
    const { left, right } = parts.get(item)!.getBox();

    if (left < view.left) {
      bar.scrollLeft += Math.floor(left - view.left);
    } else if (right > view.right) {
      bar.scrollLeft += Math.ceil(
        Math.min(right - view.right, left - view.left),
      );
    }
  };

  const onSelectedChange = (item: TabItem) => {
    if (item.selected) {
      if (shown && shown !== item) {
        parts.get(item)!.moveIndicatorFrom(parts.get(shown)!.getIndicatorBox());
      }

      shown = item;
      reveal(item);
    }

    updateTabStop();
    update?.(items);
  };

  const getItems = useChildren<TabPart, TabItem>(host, slot, parts, {
    join(item, part) {
      const innards = internals(item);
      toggleState(innards, SECONDARY_STATE, secondary);
      toggleState(innards, SCROLLABLE_STATE, scrollable);
      part.onSelectedChange = () => {
        onSelectedChange(item);
      };
    },
    leave(item, part) {
      const innards = internals(item);
      toggleState(innards, SECONDARY_STATE, false);
      toggleState(innards, SCROLLABLE_STATE, false);
      part.onSelectedChange = undefined;
      part.setPanel?.(null);
      // A tab outside a container is in the tab order.
      part.setTabStop(true);
    },
    update(current) {
      items = current;

      if (!shown || !items.includes(shown)) {
        shown = items.find((item) => item.selected);
      }

      updateTabStop();
      update?.(items);
    },
  });

  const setState = (state: string, value: boolean) => {
    for (const item of getItems()) {
      toggleState(internals(item), state, value);
    }
  };

  useAttributes(host, {
    variant(_, value) {
      secondary = value === 'secondary';
      setState(SECONDARY_STATE, secondary);
    },
    layout(_, value) {
      scrollable = value === 'scrollable';
      setState(SCROLLABLE_STATE, scrollable);
    },
  });

  return getItems;
}
