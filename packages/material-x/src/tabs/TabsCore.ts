import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import {
  type RovingTabStopUpdate,
  useRovingTabindex,
} from '@ydinjs/core/controllers/useRovingTabindex.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import { followForwardedSlots } from '../core/utils/followForwardedSlots.ts';
import { type Children, useChildren } from '../core/utils/useChildren.ts';
import { useCore } from '../core/utils/useCore.ts';
import { useBarScroll } from './hooks/useBarScroll.ts';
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
 * was selected before it, and a scrollable bar brings the item into view. The
 * bar starts at `scrolled`, which `readBarScroll` read before the container's
 * own root replaced the declarative one, or else with the selected item in view.
 *
 * @returns The container's items.
 */
export function useTabsBehavior(
  host: ControlledElement,
  bar: HTMLElement,
  slot: HTMLSlotElement,
  context: TabContext,
  scrolled: number,
  { update }: TabsCallbacks = {},
): Children<TabValues, TabActions, TabItem> {
  // The selected item or, while none is selected, the item that was selected
  // last, while it is an item: the place that the next selected item's indicator
  // moves from.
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

  // An item can join with `selected` set, before or after the page deselects
  // the former one, so this runs after each change that isn't a new selection.
  // While two items are selected, `shown` stays the one selected last.
  const updateShown = () => {
    if (!shown?.selected) {
      shown = items.get().find((item) => item.selected) ?? shown;
    }
  };

  const { revealSelected, start } = useBarScroll(host, bar, scrolled, () =>
    shown?.selected ? items.actionsOf(shown).getBox() : undefined,
  );

  const change = (item: TabItem) => {
    if (item.selected && !selected.has(item)) {
      if (shown && shown !== item) {
        items
          .actionsOf(item)
          .moveIndicatorFrom(items.actionsOf(shown).getIndicatorBox());
      }

      shown = item;
      revealSelected();
      start();
    } else {
      updateShown();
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
      append(item) {
        look(item);

        // The page can select another item before the read that this join queues.
        if (item.selected) {
          updateShown();
        }
      },
      update(current) {
        current.forEach(look);

        if (shown && !current.includes(shown)) {
          shown = undefined;
        }

        updateShown();
        start();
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
      items.give({ scrollable: value === 'scrollable' });
      start();
    },
  });

  return items;
}
