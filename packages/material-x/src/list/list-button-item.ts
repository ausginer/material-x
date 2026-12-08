import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import { $ripple } from '../core/animations/ripple/ripple.ts';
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
 * @tag mx-list-button-item
 *
 * @summary Interactive list items trigger actions with native button behavior.
 *
 * Under `prefers-reduced-motion: reduce`, a press changes the item's shape,
 * and a lift in `mx-sortable-list` its elevation, at once.
 *
 * @attr {boolean} selected - Applies selected visual state, and sets the
 *   button's own `aria-current="true"`. An `aria-current` of the host comes
 *   first.
 * @attr {boolean} disabled - Disables interaction. In `mx-sortable-list`,
 *   the user can't reorder the item. Controls in the item's slots aren't
 *   disabled.
 *
 * @slot - Primary label text.
 * @slot lead - Leading icon, avatar, or image.
 * @slot overline - Overline text.
 * @slot support - Supporting text below the label.
 * @slot trail - Trailing icon, control, or text.
 *
 * @csspart impl - Internal native button element.
 *
 * @event click - Fired when the item is activated.
 */
@withParts($ripple)
export default class ListButtonItem extends ListButtonItemConstructor {
  constructor() {
    super();
    const root = useInteractiveListItemCore(this, template);
    const target = root.querySelector<HTMLButtonElement>('.host')!;
    useListItemBehavior(
      this,
      target,
      root.querySelector<HTMLSlotElement>('.lead')!,
      root.querySelector<HTMLSlotElement>('.trail')!,
      root.querySelectorAll('slot'),
    );
    useInteractiveListItemBehavior(
      this,
      target,
      root.querySelector<HTMLElement>('.ripple')!,
      'true',
    );
  }
}

customElements.define('mx-list-button-item', ListButtonItem);

declare global {
  interface HTMLElementTagNameMap {
    'mx-list-button-item': ListButtonItem;
  }
}
