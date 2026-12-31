import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { switchState } from '@ydinjs/core/utils/DOM.js';
import '../core/styles/elevation/elevation.runtime.ts';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import { useCloseOnItemClick } from '../core/utils/useCloseOnItemClick.ts';
import { useCloseOnTab } from '../core/utils/useCloseOnTab.ts';
import { useCore } from '../core/utils/useCore.ts';
import { useDefaultAttributes } from '../core/utils/useDefaultAttributes.ts';
import { useFocusReturn } from './hooks/useFocusReturn.ts';
import { useMenuKeyboard } from './hooks/useMenuKeyboard.ts';
import MenuItem from './menu-item.ts';
import type { MenuLike, MenuLikeProps } from './menu-like.ts';
import menuTemplate from './menu.tpl.html' with { type: 'html' };
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };

export type { MenuColor } from './menu-like.ts';
export type {
  MenuItemCSSProperties,
  MenuItemEvents,
  MenuItemProperties,
} from './menu-item.ts';

export type MenuProperties = Readonly<MenuLikeProps>;
export type MenuEvents = Readonly<{
  beforetoggle: ToggleEvent;
  toggle: ToggleEvent;
}>;
export type MenuCSSProperties = Record<never, never>;

// `mx-select` composes this element as its popup, and draws its options with
// the item's core and styles. A change to this file, to `utils.ts` or
// to `styles/` runs the select's rows too (RD-91).
const MenuConstructor: Composed<
  ControlledElementConstructor,
  [typeof MenuLike]
> = compose(ControlledElement);

/**
 * **Opening.** The menu is a popover: it writes `popover="auto"` when it
 * connects without a `popover`. A button with `popovertarget`, or with
 * `commandfor` and `command="toggle-popover"`, opens it, and so does
 * `showPopover()`. A second press on the button closes the menu. The popover's
 * `beforetoggle` and `toggle` report the open state, and no attribute or
 * property of the menu sets it. A menu that is removed from the document while
 * it is open, alone or with an element around it, closes and fires neither
 * event. A move is such a removal. A move by `moveBefore()` can close the menu
 * in that way too, or leave it open.
 *
 * A dialog that opens over a menu with the default `popover="auto"` closes it,
 * and so does an element that goes fullscreen while such a menu is open. In
 * WebKit, Safari's engine, neither event fires in either case. A menu with
 * `popover="manual"` stays open in both.
 *
 * ```html
 * <button popovertarget="actions">Actions</button>
 * <mx-menu id="actions">
 *   <mx-menu-item>Edit</mx-menu-item>
 *   <mx-menu-item>Share</mx-menu-item>
 * </mx-menu>
 * ```
 *
 * `mx-button` and `mx-icon-button` take no `popovertarget` or `commandfor`. A
 * page opens the menu from either with a rule and listeners of its own. The
 * button's host has no box, so `source` alone doesn't place the menu at the
 * button: the rule gives the button's `::part(impl)` an `anchor-name`, and the
 * menu the same name as its `position-anchor`. Each button with a menu has its
 * own anchor name, or the page puts `anchor-scope` on an element that contains
 * the button and its menu.
 *
 * ```css
 * #share::part(impl) {
 *   anchor-name: --share;
 * }
 * #share-menu {
 *   position-anchor: --share;
 * }
 * ```
 *
 * The listeners on the button open the menu, and close it on a second press. A
 * press closes an open menu before its `click`, so they note whether the menu
 * was open.
 *
 * ```js
 * const button = document.getElementById('share');
 * const menu = document.getElementById('share-menu');
 * let wasOpen = false;
 *
 * for (const type of ['pointerdown', 'keydown']) {
 *   button.addEventListener(type, () => {
 *     wasOpen = menu.matches(':popover-open');
 *   });
 * }
 *
 * button.addEventListener('click', () => {
 *   if (!wasOpen) {
 *     menu.togglePopover({ source: button });
 *   }
 *   wasOpen = false;
 * });
 * ```
 *
 * **Placement.** The menu opens below the button that opened it, spanning
 * toward the inline end, and on another side where there is no room. It is in
 * the top layer, so no ancestor clips it. A page's or a tree's `position-area`,
 * `position-anchor` and `position-try-fallbacks` on the menu stand over its
 * own.
 *
 * A menu that `showPopover()` opens with no button has no anchor until the page
 * names one with `position-anchor`, and the menu is then placed at that anchor.
 * Without an anchor, a `position-area` doesn't place the menu, and where it
 * opens isn't the same in every browser.
 *
 * **Keyboard and focus.** Opening focuses the first item. `ArrowDown` and
 * `ArrowUp` focus the next and the previous item, and wrap. `Home` and `End`
 * focus the first and the last. A typed character focuses the next item whose
 * label starts with the typed text. `Enter` and `Space` activate the focused
 * item, once for each press, however long the key is held. `Escape` closes the
 * menu. `Tab` closes the menu, and focus moves on. A disabled item takes focus
 * and isn't activated. The menu itself takes no focus. When the menu closes with
 * focus in it, by `Escape`, `hidePopover()` or an item's `click`, focus returns
 * to the element that had it when the menu opened.
 *
 * **Activation.** Activating an enabled item fires `click` at it, and closes the
 * menu before the page's listeners on the item and on the menu run. Canceling or
 * stopping the `click` there doesn't keep the menu open. `keepopen` on an item
 * does.
 *
 * ```html
 * <mx-menu-item keepopen>Zoom in</mx-menu-item>
 * ```
 *
 * So focus is back when an item's `click` listener opens a dialog, and returns
 * to the same element after it. With the default `popover="auto"`, a page that
 * opens a dialog in another way while focus is in the menu, or in the `click`
 * listener of an item with `keepopen`, calls `hidePopover()` on the menu first.
 * Otherwise the dialog closes the menu, and focus is lost after the dialog. A
 * menu with `popover="manual"` stays open, and its item has focus again after
 * the dialog, so the page needs no `hidePopover()`. A capturing listener above
 * the menu, such as on the document, runs before the menu closes, so a page
 * opens no dialog and removes no item there.
 *
 * A `keydown` listener of the page that calls an item's `click()` cancels the
 * key with `preventDefault()`. The menu closes in that listener, and the key
 * then acts at the element that has focus. For example, `Backspace` deletes
 * text in the field that had focus when the menu opened. With `keepopen` on the
 * item the menu stays open, and `Enter` or `Space` that isn't canceled
 * activates the item a second time. The page adds the listener to the item: one
 * on the menu runs after `Enter` or `Space` has activated the item, so its
 * `click()` is a second one.
 *
 * In the `click` listener the item may have no box any more, because the menu is
 * closed. A page that places something at the item measures it earlier, or
 * uses the button. A page that removes an item with `keepopen` in its `click`
 * listener focuses the next item.
 *
 * **Content.** The keys, focus and activation apply to the menu's
 * `mx-menu-item` children. Put an `mx-divider` with `role="separator"`
 * between two items to separate them. The menu lays out other content and does
 * nothing else with it.
 *
 * **Role.** The menu is announced as a `menu`. A `role` written on the menu
 * stands over it.
 *
 * @tag mx-menu
 *
 * @summary Menus display a list of choices on a temporary surface.
 *
 * @attr {"standard"|"vibrant"} color - The color style. Without the
 *   attribute, `standard`.
 *
 * @slot - The `mx-menu-item` elements, and `mx-divider` elements between
 *   them.
 *
 * @state vibrant - The menu draws the vibrant color style.
 *
 * @event beforetoggle - The popover's: fired before the menu opens or closes,
 *   except when a removal from the document or a move closes it, or, in
 *   WebKit, a dialog that opens over it or an element that goes fullscreen.
 * @event toggle - The popover's: fired after the menu opens or closes, except
 *   when a removal from the document or a move closes it, or, in WebKit, a
 *   dialog that opens over it or an element that goes fullscreen.
 */
export default class Menu extends MenuConstructor {
  constructor() {
    super();

    const root = useCore(this, [menuTemplate], { role: 'menu' }, [
      elevationStyles,
      defaultStyles,
    ]);

    const slot = root.querySelector('slot')!;
    const innards = internals(this);
    // The menu's own items: the `mx-menu-item` elements of its flat content.
    const getItems = () =>
      slot
        .assignedElements({ flatten: true })
        .filter((element): element is MenuItem => element instanceof MenuItem);

    useDefaultAttributes(this, { popover: 'auto' });

    useAttributes(this, {
      color: (oldValue, newValue) => switchState(innards, oldValue, newValue),
    });

    this.addEventListener('toggle', ({ newState }) => {
      if (newState === 'open') {
        getItems()[0]?.focus();
      }
    });

    useFocusReturn(this);
    useCloseOnItemClick(this, this, slot, MenuItem);
    useCloseOnTab(this, this);
    useMenuKeyboard(this, slot, getItems);
  }
}

customElements.define('mx-menu', Menu);

declare global {
  interface HTMLElementTagNameMap {
    'mx-menu': Menu;
  }
}
