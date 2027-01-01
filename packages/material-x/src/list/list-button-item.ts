import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import template from './list-button-item.tpl.html' with { type: 'html' };
import {
  type ListInteractiveItemCoreTraits,
  useInteractiveListItemBehavior,
  useInteractiveListItemCore,
  type ListInteractiveItemCoreCSSProperties,
  type ListInteractiveItemCoreProperties,
} from './ListInteractiveItemCore.ts';
import { useListItemBehavior } from './ListItemCore.ts';

export type ListButtonItemProperties = ListInteractiveItemCoreProperties;
export type ListButtonItemEvents = EmptyObject;
export type ListButtonItemCSSProperties = ListInteractiveItemCoreCSSProperties;

const ListButtonItemConstructor: Composed<
  ControlledElementConstructor,
  ListInteractiveItemCoreTraits
> = compose(ControlledElement);

/**
 * Under `prefers-reduced-motion: reduce`, a press changes the item's shape,
 * and a lift in `mx-sortable-list` its elevation, at once.
 *
 * @tag mx-list-button-item
 *
 * @summary Interactive list items trigger actions with native button behavior.
 *
 * @attr {boolean} selected - Applies selected visual state, and sets the
 *   button's own `aria-current="true"`. An `aria-current` of the host comes
 *   first.
 * @attr {boolean} disabled - Disables interaction. In `mx-sortable-list`,
 *   the user can't reorder the item. Controls in `actions` aren't disabled.
 *
 * @slot - Primary label text.
 * @slot lead - Leading icon, avatar, or image. Nothing interactive: the slot
 *   is inside the button, and a press on it activates the item.
 * @slot overline - Overline text.
 * @slot support - Supporting text below the label.
 * @slot trail - Trailing icon or text. Nothing interactive, as for `lead`.
 * @slot actions - The item's secondary actions and controls, such as an
 *   `mx-icon-button`, a checkbox, a switch or a sortable handle. They sit
 *   beside the button, at the item's trailing end, and take at most half of
 *   the item, or more for a control that can't get narrower, such as an
 *   `mx-button` with a label. Each is a tab stop of its own after the button,
 *   and isn't part of the item's name. A press between them activates nothing.
 *   A disabled item draws them dimmed and doesn't disable them.
 *
 * @csspart impl - Internal native button element.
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
 * @cssstate focus-visible - The native button matches `:focus-visible`, which the
 * element itself never does.
 *
 * @event click - Fired when the item is activated, with the item as its
 *   target, or the element of `lead`, `trail` or the label that the user
 *   pressed. A `click` on an element of `actions` bubbles through the item too,
 *   with that element as its target: tell them apart by the target.
 */
export default class ListButtonItem extends ListButtonItemConstructor {
  constructor() {
    super();
    const root = useInteractiveListItemCore(this, template);
    const target = root.querySelector<HTMLButtonElement>('.host')!;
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
      'true',
      updateSortable,
    );
  }
}

customElements.define('mx-list-button-item', ListButtonItem);

declare global {
  interface HTMLElementTagNameMap {
    'mx-list-button-item': ListButtonItem;
  }
}
