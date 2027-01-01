import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { type ControlledElement, internals } from '@ydinjs/core/element.js';
import type { Composed } from '@ydinjs/core/traits/composition.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import '../core/styles/elevation/elevation.runtime.ts';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import { useChildContext } from '../core/utils/useChildContext.ts';
import { useCore } from '../core/utils/useCore.ts';
import defaultStyles from './styles/item/main.css.ts' with { type: 'css' };
import {
  listItemContext,
  type SortableItem,
  type SortableItemWriter,
} from './utils.ts';

export type ListItemCoreTraits = readonly [];
export type ListItemCore = InstanceType<
  Composed<typeof ControlledElement, ListItemCoreTraits>
>;

export type ListItemCoreProperties = Record<never, never>;
export type ListItemCoreEvents = Readonly<{
  click: HTMLElementEventMap['click'];
}>;
export type ListItemCoreCSSProperties = Readonly<{
  '--md-list-item-container-color'?: string;
  '--md-list-item-container-height'?: string;
  '--md-list-item-container-shape'?: string;
  '--md-list-item-leading-space'?: string;
  '--md-list-item-trailing-space'?: string;
  '--md-list-item-leading-icon-size'?: string;
  '--md-list-item-trailing-icon-size'?: string;
}>;

/**
 * Gives a list item its shadow root, with `template`, the `listitem` role and
 * the list item's styles, and then `styles`.
 *
 * @returns The host's shadow root.
 */
export function useListItemCore(
  host: ListItemCore,
  template: HTMLTemplateElement,
  styles: ReadonlyArray<CSSStyleSheet | string>,
  init?: Partial<ShadowRootInit>,
): ShadowRoot {
  return useCore(
    host,
    [template],
    { role: 'listitem' },
    [elevationStyles, defaultStyles, ...styles],
    init,
  );
}

/**
 * Attaches a list item's behavior to the elements of its shadow tree that the
 * component finds and passes: `box`, the item's box, which is the host for a
 * static item, its `lead`, `trail` and `actions` slots, and every slot of its
 * tree. `onDrag` runs when a sortable list starts to move the item, by a pointer
 * or a key.
 *
 * @returns The function that writes the item's sortable semantics again, if it
 * has them. An item with a `disabled` state calls it after each change of the
 * state.
 */
export function useListItemBehavior(
  host: ListItemCore,
  box: HTMLElement,
  lead: HTMLSlotElement,
  trail: HTMLSlotElement,
  actions: HTMLSlotElement,
  slots: Iterable<HTMLSlotElement>,
  onDrag?: () => void,
): () => void {
  useHasSlottedPolyfill(host, slots);

  // While a sortable list is the item's parent, its writer applies the
  // list's semantics to the item's own elements, and returns the update that
  // each slot change and each change of `disabled` run. A plain list's items carry none of that code.
  // A reconnection writes them again, as after a move inside the list, which
  // changes no child of it. It writes them after the connection's other
  // controllers, such as the one that forwards the host's `aria-*` to the
  // control.
  let writer: SortableItemWriter | undefined;
  let item: SortableItem | undefined;

  const updateSortable = () => {
    item?.update();
  };

  const sort = () => {
    item?.release();
    item = writer?.(host, box, lead, trail, actions);
  };

  useChildContext(
    host,
    listItemContext,
    {
      writer(value) {
        writer = value;
        sort();
      },
      dragged(value = false) {
        toggleState(internals(host), 'drag', value);

        if (value) {
          onDrag?.();
        }
      },
    },
    { handle: () => item?.handle() ?? null },
  );

  const updateLead = () => {
    toggleState(
      internals(host),
      'lead-large',
      lead
        .assignedNodes({ flatten: true })
        .some((n) => n instanceof HTMLElement && 'large' in n.dataset),
    );
  };

  // The insertion of an item that was built earlier with a forwarded slot can
  // change what reaches `lead` without a `slotchange`.
  useConnected(host, () => {
    updateLead();
    queueMicrotask(sort);
  });

  lead.addEventListener('slotchange', () => {
    updateLead();
    updateSortable();
  });

  trail.addEventListener('slotchange', updateSortable);
  actions.addEventListener('slotchange', updateSortable);

  return updateSortable;
}
