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

  // `shown` stays the former item when the page deselects it, and another item
  // can be selected by then. While two are, `shown` is the one that the page
  // selected last.
  const getSelected = () =>
    shown?.selected ? shown : items.get().find((item) => item.selected);

  // An item that joined selected becomes `shown` once a frame draws its
  // indicator, because until then the visitor sees the line at `shown`. The
  // callback runs after a frame's layout and before the frame is drawn.
  const observer = new ResizeObserver(() => {
    const item = getSelected();

    // A hidden item has no box, and WebKit can draw an item without its sheet
    // in the first frame after it joined. The first report can come without a
    // box, and another comes once there is one.
    if (item && items.actionsOf(item).getIndicatorBox().width > 0) {
      observer.disconnect();
      shown = item;
    }
  });

  // Runs after each change of the items or of their selection.
  const observeSelected = () => {
    const item = getSelected();

    if (item && item !== shown) {
      items.actionsOf(item).observeIndicator(observer);
    }
  };

  const { revealSelected, start } = useBarScroll(host, bar, scrolled, () => {
    const item = getSelected();

    return item && items.actionsOf(item).getBox();
  });

  const change = (item: TabItem) => {
    if (item.selected && !selected.has(item)) {
      if (shown && shown !== item) {
        // `shown` can have left the slot since the last read, and its box is
        // then out of this bar.
        items
          .actionsOf(item)
          .moveIndicatorFrom(
            slot.assignedElements({ flatten: true }).includes(shown)
              ? items.actionsOf(shown).getIndicatorBox()
              : undefined,
          );
      }

      shown = item;
      revealSelected();
      start();
    }

    look(item);
    observeSelected();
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

        observeSelected();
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
