import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { AttributeClaimer } from '@ydinjs/core/utils/AttributeClaimer.js';
import { switchState } from '@ydinjs/core/utils/DOM.js';
import { Typeahead } from '@ydinjs/core/utils/Typeahead.js';
import '../core/styles/elevation/elevation.runtime.ts';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import { useCore } from '../core/utils/useCore.ts';
import MenuItem from './menu-item.ts';
import type { MenuLike, MenuLikeProps } from './menu-like.ts';
import menuTemplate from './menu.tpl.html' with { type: 'html' };
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };
import { menuItemLabels } from './utils.ts';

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
 * A key that types a character: one code point. The caller leaves out `Alt`,
 * `Ctrl` and `Meta`.
 */
function isCharacter(key: string): boolean {
  return key.length === String.fromCodePoint(key.codePointAt(0)!).length;
}

/**
 * **Opening.** The menu is a popover: it writes `popover="auto"` when it
 * connects without a `popover`. A button with `popovertarget`, or with
 * `commandfor` and `command="toggle-popover"`, opens it, and so does
 * `showPopover()`. A second press on the button closes the menu. The popover's
 * `beforetoggle` and `toggle` report the open state, and no attribute or
 * property of the menu sets it.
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
 * `click` reaches the menu, the menu closes, unless a listener cancelled it. A
 * listener that stops the `click` before it reaches the menu keeps the menu
 * open: close it with `hidePopover()`. The menu listens to nothing outside
 * itself.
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
 * @attr {"vibrant"} color - The vibrant colour style. Omit for the standard
 *   one.
 *
 * @slot - The `mx-menu-item` elements, and `mx-divider` elements between
 *   them.
 *
 * @state vibrant - The menu draws the vibrant colour style.
 *
 * @event beforetoggle - The popover's: fired before the menu opens or closes.
 * @event toggle - The popover's: fired after the menu opens or closes.
 */
export default class Menu extends MenuConstructor {
  constructor() {
    super();

    const root = useCore(this, [menuTemplate], { role: 'menu' }, [
      elevationStyles,
      defaultStyles,
    ]);

    const slot = root.querySelector('slot')!;
    const typeahead = new Typeahead<MenuItem>((item) =>
      menuItemLabels.get(item)!(),
    );
    const innards = internals(this);
    // The `keydown` of the Tab that is down in the menu, until a move of focus
    // after the event's dispatch, or the task of the close that a move during
    // the dispatch started.
    let tab: KeyboardEvent | null = null;
    // The same event, from a move of focus out of an element of the menu while
    // `tab` holds it, until a `focusin` reaches the host.
    let leaving: KeyboardEvent | null = null;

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

    // The consumer's `popover` stands.
    const claims = new AttributeClaimer(this);

    useConnected(this, () => {
      claims.set({ popover: 'auto' });
    });

    useAttributes(this, {
      color: (oldValue, newValue) => switchState(innards, oldValue, newValue),
    });

    this.addEventListener('click', onClick);
    this.addEventListener('toggle', (event) => {
      if (event.newState === 'open') {
        getItems()[0]?.focus();
      }
    });
    this.addEventListener('keydown', (event) => {
      const { key, altKey, ctrlKey, metaKey } = event;

      // Before the check of the modifiers, because Safari moves focus with
      // Alt+Tab.
      tab = key === 'Tab' ? event : null;

      if (altKey || ctrlKey || metaKey) {
        return;
      }

      const items = getItems();
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      const index = items.indexOf(event.target as MenuItem);

      if (index < 0) {
        return;
      }

      const item = items[index]!;
      let next: MenuItem | undefined;

      if (key === 'ArrowDown') {
        next = items[(index + 1) % items.length];
      } else if (key === 'ArrowUp') {
        next = items.at(index - 1);
      } else if (key === 'Home') {
        [next] = items;
      } else if (key === 'End') {
        next = items.at(-1);
      } else if (
        key === 'Enter' ||
        (key === ' ' && !typeahead.isTyping(event.timeStamp))
      ) {
        item.click();
      } else if (isCharacter(key)) {
        next = typeahead.find(key, event.timeStamp, items, item);
      } else {
        // `Escape` is the popover's close request, and `Tab` moves focus on.
        return;
      }

      event.preventDefault();
      next?.focus();
    });
    // Tab that moves focus out of the menu closes it a task later (RD-188).
    // Focus that moves to an element of the menu's flat tree, at any depth and
    // through a composing element's slot, fires `focusin` at the host in the
    // same focus update, which keeps the menu open. The `focusout` names no
    // element when focus goes into a frame or out of the page, and the menu
    // closes there too. No other move of focus closes the menu. The popover's
    // light dismiss closes it on a press outside, and spares the button that
    // names it, whose `click` would open a closed menu again.
    this.addEventListener('focusout', () => {
      leaving = tab;

      // A move of focus by a listener of the Tab's keydown leaves the note to
      // the move that the Tab makes after the dispatch.
      if (tab?.eventPhase === Event.NONE) {
        tab = null;
      }

      if (leaving) {
        const note = leaving;
        setTimeout(() => {
          if (tab === note) {
            tab = null;
          }

          // A script moved the focus when the page cancelled the Tab.
          if (
            leaving &&
            !leaving.defaultPrevented &&
            this.matches(':popover-open')
          ) {
            this.hidePopover();
          }
        });
      }
    });
    // A Tab that moved no focus doesn't count for a later move.
    this.addEventListener('keyup', () => {
      tab = null;
    });
    this.addEventListener('focusin', () => {
      leaving = null;
    });
  }
}

customElements.define('mx-menu', Menu);

declare global {
  interface HTMLElementTagNameMap {
    'mx-menu': Menu;
  }
}
