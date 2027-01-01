import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { useRipple } from '../core/animations/ripple/ripple.ts';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import focusStyles from '../core/styles/focus/focus.css.ts' with { type: 'css' };
import {
  type FocusForwarding,
  useFocusForwarding,
} from '../core/traits/focus-forwarding.ts';
import type { KeepOpen, KeepOpenProps } from '../core/traits/keep-open.ts';
import {
  useARIAReferences,
  withoutReferences,
} from '../core/utils/useARIAReferences.ts';
import { useCore } from '../core/utils/useCore.ts';
import { cancelKeyRepeats } from './cancelKeyRepeats.ts';
import template from './fab-menu-item.tpl.html' with { type: 'html' };
import itemStyles from './styles/item/main.css.ts' with { type: 'css' };

export type FABMenuItemProperties = KeepOpenProps;
export type FABMenuItemEvents = Readonly<{
  click: HTMLElementEventMap['click'];
}>;
export type FABMenuItemCSSProperties = Record<never, never>;

const FABMenuItemConstructor: Composed<
  ControlledElementConstructor,
  [typeof FocusForwarding, typeof KeepOpen]
> = compose(ControlledElement);

/**
 * An item is a child of an `mx-fab-menu`, which gives it its colors and its
 * place. It is a button, and its label names it.
 *
 * **Activation.** A press, `Enter` and `Space` fire `click` at the item, and a
 * held key fires it once. The FAB menu closes before the page's listeners on the
 * item run, unless the item has `keepopen`. Activation changes no state of the
 * item.
 *
 * @tag mx-fab-menu-item
 *
 * @summary An action of an `mx-fab-menu`.
 *
 * @attr {boolean} keepopen - Keeps the FAB menu open at the item's `click`. The
 *   FAB menu reads it before the page's listeners on the item run, so set it
 *   before the `click`. Every other way to close the FAB menu still works.
 *
 * @slot - The label.
 * @slot icon - The leading icon.
 *
 * @csspart impl - Internal native button element.
 *
 * @cssstate focus-visible - The native button matches `:focus-visible`, which the
 * element itself never does.
 *
 * @event click - Fired at the item when the user activates it. It bubbles, is
 *   composed and is cancelable. The FAB menu is closed by then, unless the item
 *   has `keepopen`. Canceling or stopping it doesn't keep the FAB menu open.
 */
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

    useARIA(this, target, withoutReferences);
    useARIAReferences(this, [target], [target]);
    useFocusForwarding(this, target);
    cancelKeyRepeats(target);
    useRipple(this, root.querySelector<HTMLElement>('.ripple')!, target);
  }
}

customElements.define('mx-fab-menu-item', FABMenuItem);

declare global {
  interface HTMLElementTagNameMap {
    'mx-fab-menu-item': FABMenuItem;
  }
}
