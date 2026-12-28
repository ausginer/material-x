import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import {
  type RovingTabStopUpdate,
  useRovingTabindex,
} from '@ydinjs/core/controllers/useRovingTabindex.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import { followForwardedSlots } from '../core/utils/followForwardedSlots.ts';
import { type Children, useChildren } from '../core/utils/useChildren.ts';
import { useCore } from '../core/utils/useCore.ts';
import barStyles from './styles/bar/main.css.ts' with { type: 'css' };
import type { TabActions, TabContext, TabValues } from './utils.ts';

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
  /**
   * Runs after each read of the items, and each time an item reports a change
   * of its `selected` or its `hidden`.
   */
  update?: (items: readonly TabItem[]) => void;
}>;

/**
 * What a tabs container does with `bar` and `slot`, the default slot that the
 * bar holds: it joins its items, the elements assigned to `slot` that `context`
 * holds, gives each its variant and layout, and makes them
 * one tab stop, the selected item while focus is outside them. When the page
 * selects an item, the item's indicator moves from the place of the item that
 * was selected before it, and a scrollable bar brings the item into view.
 *
 * @returns The container's items.
 */
export function useTabsBehavior(
  host: ControlledElement,
  bar: HTMLElement,
  slot: HTMLSlotElement,
  context: TabContext,
  { update }: TabsCallbacks = {},
): Children<TabValues, TabActions, TabItem> {
  let scrollable = false;
  // The item whose indicator was drawn last, while it is an item: the place
  // that the next selected item's indicator moves from.
  let shown: TabItem | undefined;
  // The items that were selected when the container last looked at them. An item
  // reports its `hidden` too, and only this tells that from a new selection.
  const selected = new WeakSet<TabItem>();

  const updateTabStop: RovingTabStopUpdate = useRovingTabindex<TabItem>(
    host,
    () => items.get(),
    {
      getCurrent: (current) => current.find((item) => item.selected),
      getAxis: () => 'horizontal',
      applyTabStop(item, tabStop) {
        items.giveTo(item, { tabStop });
      },
    },
  );

  const look = (item: TabItem) => {
    if (item.selected) {
      selected.add(item);
    } else {
      selected.delete(item);
    }
  };

  // Scrolls the bar along its inline axis, and nothing else, until the item
  // is wholly in view. Chromium and WebKit round a scroll position to whole
  // pixels, and Firefox keeps the fraction, so the shift is rounded away from
  // the item's edges: no engine then leaves part of the item out of view.
  const reveal = (item: TabItem) => {
    if (!scrollable) {
      return;
    }

    const view = bar.getBoundingClientRect();
    const { left, right } = items.actionsOf(item).getBox();

    if (left < view.left) {
      bar.scrollLeft += Math.floor(left - view.left);
    } else if (right > view.right) {
      bar.scrollLeft += Math.ceil(
        Math.min(right - view.right, left - view.left),
      );
    }
  };

  const change = (item: TabItem) => {
    if (item.selected && !selected.has(item)) {
      if (shown && shown !== item) {
        items
          .actionsOf(item)
          .moveIndicatorFrom(items.actionsOf(shown).getIndicatorBox());
      }

      shown = item;
      reveal(item);
    }

    look(item);
    updateTabStop();
    update?.(items.get());
  };

  const items = useChildren<TabValues, TabActions, TabItem>(
    host,
    slot,
    context,
    {
      change,
      append: look,
      update(current) {
        current.forEach(look);

        if (!shown || !current.includes(shown)) {
          shown = current.find((item) => item.selected);
        }

        updateTabStop();
        update?.(current);
      },
    },
  );

  followForwardedSlots(slot, updateTabStop);

  useAttributes(host, {
    variant(_, value) {
      items.give({ secondary: value === 'secondary' });
    },
    layout(_, value) {
      scrollable = value === 'scrollable';
      items.give({ scrollable });
    },
  });

  return items;
}
