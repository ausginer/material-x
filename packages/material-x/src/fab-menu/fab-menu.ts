import {
  transfer,
  useAttributes,
} from '@ydinjs/core/controllers/useAttributes.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { switchState, toggleState } from '@ydinjs/core/utils/DOM.js';
import { useRipple } from '../core/animations/ripple/ripple.ts';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import focusStyles from '../core/styles/focus/focus.css.ts' with { type: 'css' };
import { useARIAReferences } from '../core/utils/useARIAReferences.ts';
import { useCloseOnItemClick } from '../core/utils/useCloseOnItemClick.ts';
import { useCloseOnTab } from '../core/utils/useCloseOnTab.ts';
import { useCore } from '../core/utils/useCore.ts';
import '../fab/fab.ts';
import FABMenuItem from './fab-menu-item.ts';
import type { FABMenuLike, FABMenuLikeProps } from './fab-menu-like.ts';
import template from './fab-menu.tpl.html' with { type: 'html' };
import { useOpenPart } from './hooks/useOpenPart.ts';
import { useRevealedFocus } from './hooks/useRevealedFocus.ts';
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };

export type { FABColor, FABSize } from '../fab/fab-like.ts';
export type {
  FABMenuItemCSSProperties,
  FABMenuItemEvents,
  FABMenuItemProperties,
} from './fab-menu-item.ts';

export type FABMenuProperties = Readonly<FABMenuLikeProps>;
export type FABMenuEvents = Record<never, never>;
export type FABMenuCSSProperties = Record<never, never>;

const FABMenuConstructor: Composed<
  ControlledElementConstructor,
  [typeof FABMenuLike]
> = compose(ControlledElement);

/**
 * **Opening.** A press on the FAB, `Enter` and `Space` open the FAB menu: a
 * close button takes the FAB's place, with the items above it. No attribute,
 * property, method or event of the element opens or closes it.
 *
 * ```html
 * <mx-fab-menu aria-label="Message actions">
 *   <mx-icon slot="icon">add</mx-icon>
 *   <mx-fab-menu-item>
 *     <mx-icon slot="icon">edit</mx-icon>
 *     Edit
 *   </mx-fab-menu-item>
 *   <mx-fab-menu-item>
 *     <mx-icon slot="icon">share</mx-icon>
 *     Share
 *   </mx-fab-menu-item>
 * </mx-fab-menu>
 * ```
 *
 * **Placement.** Place the element where you would place a FAB, usually at the
 * window's bottom trailing corner. The open FAB menu is in the top layer, so no
 * ancestor clips it. The items are always above the close button. Where the
 * window is too short for them, they scroll behind the close button, and the FAB
 * menu opens at the items next to it.
 *
 * **Keyboard and focus.** Opening focuses the close button. `Tab` then moves
 * through the items from the top, and `Enter` and `Space` activate the focused
 * one. The arrow keys move no focus. `focus()` focuses the FAB while the FAB
 * menu is closed, and the close button while it is open.
 *
 * **Closing.** The close button, `Escape`, a press outside, `Tab` out of the FAB
 * menu and an item's `click` close it, and focus that was in it returns to the
 * FAB. A `click` that a listener cancels, or stops before it reaches the FAB
 * menu, leaves it open.
 *
 * **Name.** Give the FAB menu a name with `aria-label` or `aria-labelledby` that
 * describes its actions. The FAB and the close button both have it, and both
 * have the element's `aria-describedby` or the text of a tooltip around it.
 *
 * @tag mx-fab-menu
 *
 * @summary A FAB that opens a list of related actions.
 *
 * @attr {"regular"|"medium"|"large"} size - The FAB's size. Without the
 * attribute, `regular`.
 * @attr {"tertiary"|"primary"|"secondary"} color - The color of the FAB, the
 * close button and the items. Without the attribute, `tertiary`.
 * @attr {boolean} tonal - Gives the FAB its tonal style. The close button and
 * the items don't change.
 *
 * @slot - The `mx-fab-menu-item` elements.
 * @slot icon - The FAB's icon.
 *
 * @csspart fab - The FAB, an `mx-fab`.
 *
 * @cssstate open - The FAB menu is open. It isn't set while the closing is drawn.
 * A tooltip around the FAB menu doesn't show on hover, focus or a long press
 * then.
 * @cssstate focus-visible - The FAB or the close button has a visible focus, which
 * the element itself never matches.
 */
export default class FABMenu extends FABMenuConstructor {
  static override readonly observedAttributes: readonly string[] = [
    'aria-label',
  ];

  constructor() {
    super();

    const root = useCore(
      this,
      [template],
      {},
      [elevationStyles, focusStyles, defaultStyles],
      { delegatesFocus: true },
    );
    const fab = root.querySelector<HTMLElement>('.fab')!;
    const popover = root.querySelector<HTMLElement>('.popover')!;
    const close = root.querySelector<HTMLElement>('.close')!;
    const list = root.querySelector<HTMLElement>('.items')!;
    const slot = root.querySelector<HTMLSlotElement>('.items > slot')!;
    const innards = internals(this);

    useAttributes(this, {
      size: (oldValue, newValue) => switchState(innards, oldValue, newValue),
      color: (oldValue, newValue) => switchState(innards, oldValue, newValue),
      tonal: (_, newValue) => toggleState(innards, 'tonal', newValue !== null),
      'aria-label': transfer(close, 'aria-label'),
    });
    useAttributes(this, {
      size: transfer(fab, 'size'),
      color: transfer(fab, 'color'),
      tonal: transfer(fab, 'tonal'),
      'aria-label': transfer(fab, 'aria-label'),
    });
    useARIAReferences(this, [fab, close], [fab, close]);

    // The FAB and the items are in the host too, and have ripples of their own.
    useRipple(this, root.querySelector<HTMLElement>('.ripple')!, close, close);

    useOpenPart(this, {
      fab,
      layer: root.querySelector<HTMLElement>('.layer')!,
      popover,
      close,
      list,
    });
    useRevealedFocus(this, list);
    useCloseOnTab(this, popover);
    useCloseOnItemClick(this, popover, () =>
      slot
        .assignedElements({ flatten: true })
        .filter((element) => element instanceof FABMenuItem),
    );
  }
}

customElements.define('mx-fab-menu', FABMenu);

declare global {
  interface HTMLElementTagNameMap {
    'mx-fab-menu': FABMenu;
  }
}
