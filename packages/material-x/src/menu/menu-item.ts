// oxlint-disable import/no-mutable-exports
import { Bool } from '@ydinjs/core/attribute.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { useEvents } from '@ydinjs/core/controllers/useEvents.js';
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
import { AttributeClaimer } from '@ydinjs/core/utils/AttributeClaimer.js';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import { useCore } from '../core/utils/useCore.ts';
import { readLabel } from './menu-item-core.ts';
import menuItemTemplate from './menu-item.tpl.html' with { type: 'html' };
import itemStyles from './styles/item/main.css.ts' with { type: 'css' };

export type MenuItemProperties = DisableableProps;
export type MenuItemEvents = Readonly<{
  click: HTMLElementEventMap['click'];
}>;
export type MenuItemCSSProperties = Record<never, never>;

const MenuItemConstructor: Composed<
  ControlledElementConstructor,
  [typeof Disableable]
> = compose(ControlledElement);

/** The item's label: the text of its default slot. */
export let label: (item: MenuItem) => string;

/**
 * @tag mx-menu-item
 *
 * @summary An item of an `mx-menu`.
 *
 * @description
 * An item is a child of an `mx-menu`. It takes focus from the menu's keys and
 * from a press, and has no tab stop: it writes `tabindex="-1"` when it
 * connects without a `tabindex`.
 *
 * **Activation.** A press, `Enter` and `Space` fire `click` at the item, and
 * the menu then closes, unless a listener cancelled the `click`. Listen for
 * `click` to act on the item. Activation changes no state of the item.
 *
 * @attr {boolean} disabled - Disables the item. It still takes focus, so that
 *   a screen reader finds it, and it fires no `click`.
 *
 * @slot - The label. Its text is what typeahead matches.
 * @slot lead - A leading icon.
 * @slot support - Supporting text, below the label.
 * @slot trail - A trailing icon, or trailing text such as a shortcut.
 *
 * @event click - Fired at the item when the user activates it. It bubbles, is
 *   composed and is cancelable. Cancelling it keeps the menu open.
 */
export default class MenuItem extends MenuItemConstructor {
  static {
    label = (item: MenuItem): string => readLabel(item.#slot);
  }

  readonly #slot: HTMLSlotElement;

  constructor() {
    super();

    const root = useCore(this, [menuItemTemplate], { role: 'menuitem' }, [
      itemStyles,
    ]);

    this.#slot = root.querySelector<HTMLSlotElement>('.label')!;

    const innards = internals(this);

    useAttributes(this, {
      disabled: via(Bool, (_, value) => {
        innards.ariaDisabled = value ? 'true' : null;
      }),
    });

    // The consumer's `tabindex` stands.
    const claims = new AttributeClaimer(this);

    useConnected(this, () => {
      claims.set({ tabindex: '-1' });
    });

    // A disabled item's `click` stops at the item: a capturing listener at the
    // target runs before every bubbling one.
    useEvents(this, {
      click: [
        (event) => {
          if (this.disabled) {
            event.preventDefault();
            event.stopImmediatePropagation();
          }
        },
        { capture: true },
      ],
    });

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
