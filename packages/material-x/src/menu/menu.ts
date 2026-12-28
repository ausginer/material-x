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
import { useCore } from '../core/utils/useCore.ts';
import { useDefaultAttributes } from '../core/utils/useDefaultAttributes.ts';
import { useItemClickFocus } from './hooks/useItemClickFocus.ts';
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
 * in that way too, or leave it open. In WebKit, Safari's engine, a dialog that
 * opens over the menu closes it, and neither event fires.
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
 * item. `Escape` closes the menu and returns focus to the element that had it.
 * `Tab` closes the menu, and focus moves on. A disabled item takes focus and
 * isn't activated. The menu itself takes no focus.
 *
 * **Activation.** Activating an enabled item fires `click` at it. When that
 * `click` reaches the menu, the menu closes, unless a listener canceled it. A
 * listener that stops the `click` before it reaches the menu keeps the menu
 * open: close it with `hidePopover()`. The menu listens to nothing outside
 * itself.
 *
 * A modal dialog that an item's `click` opens returns focus, when it closes, to
 * the element that had it when the menu opened. For that, the menu focuses that
 * element before the page's listeners on the item run, so a `click` listener
 * finds the focus there and not on the item. If the menu stays open, the item
 * has the focus again afterwards.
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
 *   WebKit, a dialog that opens over it.
 * @event toggle - The popover's: fired after the menu opens or closes, except
 *   when a removal from the document or a move closes it, or, in WebKit, a
 *   dialog that opens over it.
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

    const onClick = (event: MouseEvent) => {
      const items = getItems();

      if (
        !event.composedPath().some((node) => items.includes(node as MenuItem))
      ) {
        return;
      }

      // An item's `click` that reaches the host closes the menu once the
      // dispatch has ended, unless a listener cancelled it (RD-147). The
      // menu's listener runs before the page's on the host, and a microtask
      // would run after it, during a dispatch by the user agent, so the
      // decision is a task later. A `click` that a listener stopped before it
      // reached the host closes nothing.
      setTimeout(() => {
        if (!event.defaultPrevented && this.matches(':popover-open')) {
          this.hidePopover();
        }
      });
    };

    useDefaultAttributes(this, { popover: 'auto' });

    useAttributes(this, {
      color: (oldValue, newValue) => switchState(innards, oldValue, newValue),
    });

    this.addEventListener('click', onClick);
    this.addEventListener('toggle', ({ newState }) => {
      if (newState === 'open') {
        getItems()[0]?.focus();
      }
    });

    const clickItem = useItemClickFocus(this, getItems);

    useMenuKeyboard(this, slot, getItems, clickItem);
  }
}

customElements.define('mx-menu', Menu);

declare global {
  interface HTMLElementTagNameMap {
    'mx-menu': Menu;
  }
}
