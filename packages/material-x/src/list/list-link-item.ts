import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import {
  type Linkable,
  useDisableableLinkable,
  useLinkable,
  type LinkableProps,
} from '@ydinjs/core/traits/linkable.js';
import type { EmptyObject, Simplify } from 'type-fest';
import template from './list-link-item.tpl.html' with { type: 'html' };
import {
  type ListInteractiveItemCoreTraits,
  useInteractiveListItemBehavior,
  useInteractiveListItemCore,
  type ListInteractiveItemCoreCSSProperties,
  type ListInteractiveItemCoreProperties,
} from './ListInteractiveItemCore.ts';
import { useListItemBehavior } from './ListItemCore.ts';

export type ListLinkItemProperties = Simplify<
  ListInteractiveItemCoreProperties & LinkableProps
>;
export type ListLinkItemEvents = EmptyObject;
export type ListLinkItemCSSProperties = ListInteractiveItemCoreCSSProperties;

const ListLinkItemConstructor: Composed<
  ControlledElementConstructor,
  [...ListInteractiveItemCoreTraits, typeof Linkable]
> = compose(ControlledElement);

/**
 * Under `prefers-reduced-motion: reduce`, a press changes the item's shape,
 * and a lift in `mx-sortable-list` its elevation, at once.
 *
 * @tag mx-list-link-item
 *
 * @summary Interactive list items navigate with native anchor behavior.
 *
 * @attr {boolean} selected - Applies selected visual state, and sets the link's
 *   own `aria-current="page"`. An `aria-current` of the host comes first.
 * @attr {boolean} disabled - Disables navigation and focus. In
 *   `mx-sortable-list`, the user can't reorder the item. Controls in `actions`
 *   aren't disabled.
 * @attr {string} href - Link destination URL.
 * @attr {string} target - Navigation target (for example `_blank`).
 *
 * @slot - Primary label text.
 * @slot lead - Leading icon, avatar, or image. Nothing interactive: the slot
 *   is inside the link, and a press on it activates the item.
 * @slot overline - Overline text.
 * @slot support - Supporting text below the label.
 * @slot trail - Trailing icon or text. Nothing interactive, as for `lead`.
 * @slot actions - The item's secondary actions and controls, such as an
 *   `mx-icon-button`, a checkbox, a switch or a sortable handle. They sit
 *   beside the link, at the item's trailing end, and take at most half of
 *   the item, or more for a control that can't get narrower, such as an
 *   `mx-button` with a label. Each is a tab stop of its own after the link,
 *   and isn't part of the item's name. A press between them activates nothing.
 *   A disabled item draws them dimmed and doesn't disable them.
 *
 * @csspart impl - Internal native anchor element.
 *
 * @cssprop --md-list-item-container-color - Overrides the container color, a
 *   selected item's included.
 * @cssprop --md-list-item-container-height - Overrides the container's minimum
 *   height, whether the item has one, two or three lines.
 * @cssprop --md-list-item-container-shape - Overrides the container corner
 *   radius, at rest and pressed. One length or one percentage, for all the
 *   corners. A value that mixes the two, such as `calc(10% + 4px)`, draws 0px.
 * @cssprop --md-list-item-leading-space - Overrides the space between the
 *   container's leading edge and the content.
 * @cssprop --md-list-item-trailing-space - Overrides the space between the
 *   content and the container's trailing edge.
 * @cssprop --md-list-item-leading-icon-size - Overrides the size of an icon in
 *   `lead`.
 * @cssprop --md-list-item-trailing-icon-size - Overrides the size of an icon in
 *   `trail`.
 *
 * @cssstate focus-visible - The native link matches `:focus-visible`, which the
 * element itself never does.
 *
 * @event click - Fired when the item is activated, with the item as its
 *   target, or the element of `lead`, `trail` or the label that the user
 *   pressed. A `click` on an element of `actions` bubbles through the item too,
 *   with that element as its target: tell them apart by the target.
 */
export default class ListLinkItem extends ListLinkItemConstructor {
  constructor() {
    super();
    const root = useInteractiveListItemCore(this, template);
    const target = root.querySelector<HTMLAnchorElement>('.host')!;
    const actions = root.querySelector<HTMLSlotElement>('.actions')!;
    const updateSortable = useListItemBehavior(
      this,
      target,
      root.querySelector<HTMLSlotElement>('.lead')!,
      root.querySelector<HTMLSlotElement>('.trail')!,
      actions,
      root.querySelectorAll('slot'),
      () => endWave(),
    );
    const endWave = useInteractiveListItemBehavior(
      this,
      target,
      root.querySelector<HTMLElement>('.ripple')!,
      actions,
      'page',
      updateSortable,
    );
    useLinkable(this, target);
    const setDisabledTreatment = useDisableableLinkable(this, target);
    useAttributes(this, {
      disabled: (_, value) => setDisabledTreatment(value != null),
    });
  }
}

customElements.define('mx-list-link-item', ListLinkItem);

declare global {
  interface HTMLElementTagNameMap {
    'mx-list-link-item': ListLinkItem;
  }
}
