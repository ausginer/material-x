import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import type { EmptyObject } from 'type-fest';
import { $ripple, useRipple } from '../core/animations/ripple/ripple.ts';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import focusStyles from '../core/styles/focus/focus.css.ts' with { type: 'css' };
import {
  type FocusForwarding,
  useFocusForwarding,
} from '../core/traits/focus-forwarding.ts';
import { useCore } from '../core/utils/useCore.ts';
import { menuItemLabels, readLabel } from '../menu/utils.ts';
import template from './fab-menu-item.tpl.html' with { type: 'html' };
import itemStyles from './styles/item/main.css.ts' with { type: 'css' };
import { fabMenuItemReceivers } from './utils.ts';

export type FABMenuItemProperties = EmptyObject;
export type FABMenuItemEvents = Readonly<{
  click: HTMLElementEventMap['click'];
}>;
export type FABMenuItemCSSProperties = Record<never, never>;

const FABMenuItemConstructor: Composed<
  ControlledElementConstructor,
  [typeof FocusForwarding]
> = compose(ControlledElement);

/**
 * An item of an `mx-fab-menu`. It is a button in the floating layout, with a
 * tab stop, and a menu item in the menu layout, with no tab stop, drawn as an
 * `mx-menu-item`. Its FAB menu sets which.
 *
 * **Activation.** A press, `Enter` and `Space` fire `click` at the item.
 * When the `click` reaches the FAB menu, the FAB menu closes, unless a
 * listener cancelled it. Activation changes no state of the item.
 *
 * @tag mx-fab-menu-item
 *
 * @summary An item of an `mx-fab-menu`.
 *
 * @slot - The label.
 * @slot icon - The item's icon.
 *
 * @csspart impl - Internal native button element.
 *
 * @state menu - The item is in a FAB menu of the menu layout.
 *
 * @event click - Fired at the item when the user activates it. It bubbles and
 *   is composed.
 */
@withParts($ripple)
export default class FABMenuItem extends FABMenuItemConstructor {
  constructor() {
    super();

    const root = useCore(
      this,
      [template],
      {},
      [elevationStyles, focusStyles, itemStyles],
      { delegatesFocus: true },
    );
    const target = root.querySelector<HTMLButtonElement>('.host')!;
    const label = root.querySelector<HTMLSlotElement>('.label')!;
    const innards = internals(this);

    useRipple(this, root.querySelector<HTMLElement>('.ripple')!, target);
    // `mx-menu` focuses an item through its host.
    useFocusForwarding(this, target);

    // `mx-menu` takes an element as its item when it has a label here: the
    // menu's typeahead matches it.
    menuItemLabels.set(this, () => readLabel(label));

    fabMenuItemReceivers.set(this, {
      setLayout: (layout) => {
        const isMenu = layout === 'menu';

        toggleState(innards, 'menu', isMenu);

        if (isMenu) {
          target.setAttribute('role', 'menuitem');
          target.tabIndex = -1;
        } else {
          target.removeAttribute('role');
          target.removeAttribute('tabindex');
        }
      },
    });
  }
}

customElements.define('mx-fab-menu-item', FABMenuItem);

declare global {
  interface HTMLElementTagNameMap {
    'mx-fab-menu-item': FABMenuItem;
  }
}
