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
import { switchState } from '@ydinjs/core/utils/DOM.js';
import { useARIAReferences } from '../core/utils/useARIAReferences.ts';
import { useCloseOnItemClick } from '../core/utils/useCloseOnItemClick.ts';
import { useCloseOnTab } from '../core/utils/useCloseOnTab.ts';
import { useCore } from '../core/utils/useCore.ts';
import '../fab/fab.ts';
import FABMenuItem from './fab-menu-item.ts';
import type { FABMenuLike, FABMenuLikeProps } from './fab-menu-like.ts';
import './fab-menu.runtime.ts';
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
 * **Opening.** A press on the FAB, `Enter` and `Space` open the FAB menu: the
 * FAB turns into the close button, with the items above it. No attribute,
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
 * ancestor clips it. The items are always above the FAB, with their trailing
 * edges on the FAB's, so they need room above it and on its leading side. Where
 * the window is too short for them, they scroll behind the FAB, and the FAB menu
 * opens at the items next to it. A label that is too long for the window goes on
 * to more lines.
 *
 * **Keyboard and focus.** Opening keeps focus on the FAB. `Tab` then moves
 * through the items from the top, and `Enter` and `Space` activate the focused
 * one, once for each press, however long the key is held. The arrow keys move no
 * focus. `focus()` focuses the FAB, open or closed. While focus is in an item,
 * Chromium and Firefox leave it there.
 *
 * **Closing.** A press on the FAB, `Escape`, a press outside, `Tab` out of the
 * FAB menu and an item's `click` close it, and focus that was in an item returns
 * to the FAB.
 *
 * **Activation.** An item's `click` closes the FAB menu before the page's
 * listeners on the item and on the FAB menu run. Canceling or stopping the
 * `click` there doesn't keep the FAB menu open. `keepopen` on an item does.
 *
 * ```html
 * <mx-fab-menu-item keepopen>Add another</mx-fab-menu-item>
 * ```
 *
 * So an item's `click` listener can open a modal dialog, and focus returns to
 * the FAB when the dialog closes. A page that opens a dialog in another way while
 * focus is in an item, or in the `click` listener of an item with `keepopen`,
 * calls `focus()` on the FAB menu at the dialog's `close` event. Otherwise focus
 * is lost after the dialog. A capturing listener above the FAB menu, such as on
 * the document, runs before the FAB menu closes, so a page opens no dialog and
 * removes no item there.
 *
 * A `keydown` listener of the page that calls an item's `click()` cancels the
 * key with `preventDefault()`. The FAB menu closes in that listener, and the key
 * then acts at the FAB, which has focus. For example, `Enter` opens the FAB menu
 * again. With `keepopen` on the item the FAB menu stays open, and `Enter` or
 * `Space` that isn't canceled activates the item a second time.
 *
 * In the `click` listener the item may have no box any more, because the FAB menu
 * is closed. A page that places something at the item measures it earlier, or
 * uses the FAB menu. A page that removes an item with `keepopen` in its `click`
 * listener focuses the next item.
 *
 * **Name.** Give the FAB menu a name with `aria-label` or `aria-labelledby` that
 * describes its actions. The FAB has it, open and closed, and has the element's
 * `aria-describedby` or the text of a tooltip around it.
 *
 * @tag mx-fab-menu
 *
 * @summary A FAB that opens a list of related actions.
 *
 * @attr {"regular"|"medium"|"large"} size - The FAB's size. Without the
 * attribute, `regular`.
 * @attr {"tertiary"|"primary"|"secondary"} color - The color of the FAB
 * and the items. Without the attribute, `tertiary`.
 * @attr {boolean} tonal - Gives the closed FAB its tonal style. The open FAB
 * and the items don't change.
 *
 * @slot - The `mx-fab-menu-item` elements.
 * @slot icon - The FAB's icon. While the FAB menu is open, a close icon is in its
 * place.
 *
 * @csspart fab - The FAB, an `mx-fab`.
 *
 * @cssstate open - The FAB menu is open. It isn't set while the closing is drawn.
 * A tooltip around the FAB menu doesn't show on hover, focus or a long press
 * then.
 * @cssstate focus-visible - The FAB has a visible focus, which the element itself
 * never matches.
 */
export default class FABMenu extends FABMenuConstructor {
  static override readonly observedAttributes: readonly string[] = [
    'aria-label',
  ];

  constructor() {
    super();

    const root = useCore(this, [template], {}, [defaultStyles], {
      delegatesFocus: true,
    });
    const fab = root.querySelector<HTMLElement>('.fab')!;
    const popover = root.querySelector<HTMLElement>('.popover')!;
    const list = root.querySelector<HTMLElement>('.items')!;
    const slot = root.querySelector<HTMLSlotElement>('.items > slot')!;
    const innards = internals(this);

    useAttributes(this, {
      size: (oldValue, newValue) => switchState(innards, oldValue, newValue),
      color: (oldValue, newValue) => switchState(innards, oldValue, newValue),
    });
    useAttributes(this, {
      size: transfer(fab, 'size'),
      color: transfer(fab, 'color'),
      'aria-label': transfer(fab, 'aria-label'),
    });
    useARIAReferences(this, [fab], [fab]);

    useOpenPart(this, {
      fab,
      glyph: root.querySelector('.glyph')!,
      layer: root.querySelector<HTMLElement>('.layer')!,
      popover,
      list,
    });
    useRevealedFocus(this, list);
    useCloseOnTab(this, popover);
    useCloseOnItemClick(this, popover, slot, FABMenuItem);
  }
}

customElements.define('mx-fab-menu', FABMenu);

declare global {
  interface HTMLElementTagNameMap {
    'mx-fab-menu': FABMenu;
  }
}
