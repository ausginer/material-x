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
import type {
  PrerenderedBar,
  TabActions,
  TabContext,
  TabValues,
} from './utils.ts';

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
 * selects an item, the item's indicator moves from the place of the item whose
 * indicator a frame drew last, and a scrollable bar brings the item into view.
 *
 * `prerendered` is what `readPrerenderedBar` read before the container's own
 * root replaced the declarative one. The bar starts where the visitor scrolled
 * it there, unless the page selected the item that is selected in the first
 * frame. Then, and where the visitor didn't scroll it, the bar starts with that
 * item in view. The item that is selected in the declarative root counts as
 * drawn.
 *
 * @returns The container's items.
 */
export function useTabsBehavior(
  host: ControlledElement,
  bar: HTMLElement,
  slot: HTMLSlotElement,
  context: TabContext,
  { scrolled, selected: selectedInMarkup }: PrerenderedBar,
  { update }: TabsCallbacks = {},
): Children<TabValues, TabActions, TabItem> {
  // The item whose indicator a frame drew last, while it is an item: the place
  // that the next selected item's indicator moves from. The visitor hasn't seen
  // an item that the page selects and leaves before a frame, so it isn't one.
  let drawn: TabItem | undefined;
  // The item that the page selected last, while it is an item. It tells which
  // item is selected while two are, and whether the page selected that one or
  // added it selected.
  let latest: TabItem | undefined;
  // The item that the markup has selected, until it joins.
  let marked = selectedInMarkup;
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

  // Reads the state and not the property: an item that joins as the page selects
  // it has the property already and gets the state after the join. Its report
  // then counts as a new selection.
  const look = (item: TabItem) => {
    if (item.matches(':state(selected)')) {
      selected.add(item);
    } else {
      selected.delete(item);
    }
  };

  // Takes an item that the container has just read.
  const join = (item: TabItem) => {
    look(item);

    if (item === marked) {
      marked = undefined;

      if (item.selected) {
        drawn = item;
      }
    }
  };

  const getSelected = () =>
    latest?.selected ? latest : items.get().find((item) => item.selected);

  // Observes the selected item's indicator alone. The callback runs after a
  // frame's layout and before the frame is drawn. A hidden item has no box, and
  // WebKit can draw an item without its sheet in the first frame after it
  // joined. The first report can come without a box, and another comes once
  // there is one.
  const observer = new ResizeObserver(([entry]) => {
    if (entry!.contentRect.width > 0) {
      drawn = getSelected();
      takePosition();
    }
  });

  // Runs after each change of the items or of their selection.
  const observeSelected = () => {
    const item = getSelected();

    // An indicator that is observed already isn't reported again.
    observer.disconnect();

    if (item) {
      items.actionsOf(item).observeIndicator(observer);
    }
  };

  const { revealSelected, start, takePosition } = useBarScroll(
    host,
    bar,
    scrolled,
    () => {
      const item = getSelected();

      if (!item) {
        return undefined;
      }

      const { getBox, getIndicatorBox } = items.actionsOf(item);
      const box = getBox();

      // Every item that has a box and its sheet has an indicator with a box.
      return box.width > 0 && getIndicatorBox().width === 0 ? undefined : box;
    },
    () => latest?.selected ?? false,
  );

  const change = (item: TabItem) => {
    if (item.selected && !selected.has(item)) {
      const assigned = slot.assignedElements({ flatten: true });

      // The page has put the item outside this bar, and the next read of the
      // slot releases it.
      if (!assigned.includes(item)) {
        return;
      }

      // The line is still at the drawn item when the page selects it again
      // before a frame.
      if (item !== drawn) {
        // `drawn` can have left the slot since the last read, and its box is
        // then out of this bar.
        items
          .actionsOf(item)
          .moveIndicatorFrom(
            drawn && assigned.includes(drawn)
              ? items.actionsOf(drawn).getIndicatorBox()
              : undefined,
          );
      }

      latest = item;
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
      append: join,
      update(current) {
        current.forEach(join);

        if (drawn && !current.includes(drawn)) {
          drawn = undefined;
        }

        if (latest && !current.includes(latest)) {
          latest = undefined;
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
