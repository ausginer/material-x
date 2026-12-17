import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import hostBoxStyles from '../core/styles/elevation/host-box.css.ts' with { type: 'css' };
import template from './list-item.tpl.html' with { type: 'html' };
import {
  type ListItemCoreTraits,
  useListItemBehavior,
  useListItemCore,
  type ListItemCoreCSSProperties,
  type ListItemCoreEvents,
  type ListItemCoreProperties,
} from './ListItemCore.ts';
import staticBoxStyles from './styles/item/static-box.css.ts' with { type: 'css' };

export type ListItemProperties = ListItemCoreProperties;
export type ListItemEvents = ListItemCoreEvents;
export type ListItemCSSProperties = ListItemCoreCSSProperties;

const ListItemConstructor: Composed<
  ControlledElementConstructor,
  ListItemCoreTraits
> = compose(ControlledElement);

/**
 * The item element is the list item's box. A static item takes no focus of
 * its own, and a `tabindex` set on it stands, in either list. In
 * `mx-sortable-list`, an item without a handle is a tab stop, with the list
 * item's focus indicator.
 *
 * @tag mx-list-item
 *
 * @summary Static list items display content inside a list.
 *
 * @slot - Primary label text.
 * @slot lead - Leading icon, avatar, or image.
 * @slot overline - Overline text.
 * @slot support - Supporting text below the label.
 * @slot trail - Trailing icon, control, or text.
 * @slot actions - Secondary actions and controls, after `trail`, as in the
 *   interactive items. They take at most half of the item, or more for a button
 *   that is wider, because a button is never narrower than its label.
 */
export default class ListItem extends ListItemConstructor {
  constructor() {
    super();
    const root = useListItemCore(this, template, [
      hostBoxStyles,
      staticBoxStyles,
    ]);
    useListItemBehavior(
      this,
      this,
      root.querySelector<HTMLSlotElement>('.lead')!,
      root.querySelector<HTMLSlotElement>('.trail')!,
      root.querySelector<HTMLSlotElement>('.actions')!,
      root.querySelectorAll('slot'),
    );
  }
}

customElements.define('mx-list-item', ListItem);

declare global {
  interface HTMLElementTagNameMap {
    'mx-list-item': ListItem;
  }
}
