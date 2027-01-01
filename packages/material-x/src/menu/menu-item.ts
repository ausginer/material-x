import { Bool } from '@ydinjs/core/attribute.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type {
  Disableable,
  DisableableProps,
} from '@ydinjs/core/traits/disableable.js';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import type { KeepOpen, KeepOpenProps } from '../core/traits/keep-open.ts';
import { useCore } from '../core/utils/useCore.ts';
import { useDefaultAttributes } from '../core/utils/useDefaultAttributes.ts';
import menuItemTemplate from './menu-item.tpl.html' with { type: 'html' };
import itemStyles from './styles/item/main.css.ts' with { type: 'css' };
import { menuItemLabels, readLabel } from './utils.ts';

export type MenuItemProperties = DisableableProps & KeepOpenProps;
export type MenuItemEvents = Readonly<{
  click: HTMLElementEventMap['click'];
}>;
export type MenuItemCSSProperties = Record<never, never>;

const MenuItemConstructor: Composed<
  ControlledElementConstructor,
  [typeof Disableable, typeof KeepOpen]
> = compose(ControlledElement);

/**
 * An item is a child of an `mx-menu`. It takes focus from the menu's keys and
 * from a press, and has no tab stop: it writes `tabindex="-1"` when it
 * connects without a `tabindex`.
 *
 * **Activation.** A press, `Enter` and `Space` fire `click` at the item, and a
 * held key fires it once. The menu closes before the page's listeners on the
 * item run, unless the item has `keepopen`. Listen for `click` to act on the
 * item. Activation changes no state of the item.
 *
 * @tag mx-menu-item
 *
 * @summary An item of an `mx-menu`.
 *
 * @attr {boolean} disabled - Disables the item. It still takes focus, so that
 *   a screen reader finds it, and it fires no `click`.
 * @attr {boolean} keepopen - Keeps the menu open at the item's `click`. The menu
 *   reads it before the page's listeners on the item run, so set it before the
 *   `click`. Every other way to close the menu still works.
 *
 * @slot - The label. Its text is what typeahead matches.
 * @slot lead - A leading icon.
 * @slot support - Supporting text, below the label.
 * @slot trail - A trailing icon, or trailing text such as a shortcut.
 *
 * @event click - Fired at the item when the user activates it. It bubbles, is
 *   composed and is cancelable. The menu is closed by then, unless the item has
 *   `keepopen`. Canceling or stopping it doesn't keep the menu open.
 */
export default class MenuItem extends MenuItemConstructor {
  constructor() {
    super();

    const root = useCore(this, [menuItemTemplate], { role: 'menuitem' }, [
      itemStyles,
    ]);

    const slot = root.querySelector<HTMLSlotElement>('.label')!;

    menuItemLabels.set(this, () => readLabel(slot));

    const innards = internals(this);

    useAttributes(this, {
      disabled: via(Bool, (_, value) => {
        innards.ariaDisabled = value ? 'true' : null;
      }),
    });

    useDefaultAttributes(this, { tabindex: '-1' });

    // A disabled item's `click` stops at the item: a capturing listener at the
    // target runs before every bubbling one.
    this.addEventListener(
      'click',
      (event) => {
        if (this.disabled) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      },
      { capture: true },
    );

    // TODO: Remove when :has-slotted is baseline.
    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));
  }
}

customElements.define('mx-menu-item', MenuItem);

declare global {
  interface HTMLElementTagNameMap {
    'mx-menu-item': MenuItem;
  }
}
