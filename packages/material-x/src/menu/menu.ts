import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { useEvents } from '@ydinjs/core/controllers/useEvents.js';
import {
  ControlledElement,
  internals,
  use,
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

/** Whether `node` is `root` or one of its descendants in the flat tree. */
function isInFlatTree(node: Node, root: Node): boolean {
  for (
    let current: Node | null = node;
    current;
    current =
      (current as Element | Text).assignedSlot ??
      current.parentNode ??
      (current instanceof ShadowRoot ? current.host : null)
  ) {
    if (current === root) {
      return true;
    }
  }

  return false;
}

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
 * @tag mx-menu
 *
 * @summary Menus display a list of choices on a temporary surface.
 *
 * @description
 * **Opening.** The menu is a popover: it writes `popover="auto"` when it
 * connects without a `popover`. A button with `popovertarget`, or with
 * `commandfor` and `command="toggle-popover"`, opens it, and so does
 * `showPopover()`. The popover's `beforetoggle` and `toggle` report the open
 * state, and no attribute or property of the menu sets it.
 *
 * ```html
 * <button popovertarget="actions">Actions</button>
 * <mx-menu id="actions">
 *   <mx-menu-item>Edit</mx-menu-item>
 *   <mx-menu-item>Share</mx-menu-item>
 * </mx-menu>
 * ```
 *
 * **Placement.** The menu opens below the button that opened it, spanning
 * toward the inline end, and on another side where there is no room. It is in
 * the top layer, so no ancestor clips it. A page's or a tree's `position-area`,
 * `position-anchor` and `position-try-fallbacks` on the menu stand over its
 * own, and they place a menu that `showPopover()` opens with no button.
 *
 * **Keyboard and focus.** Opening focuses the first item. `ArrowDown` and
 * `ArrowUp` focus the next and the previous item, and wrap. `Home` and `End`
 * focus the first and the last. A typed character focuses the next item whose
 * label starts with the typed text. `Enter` and `Space` activate the focused
 * item. `Escape` closes the menu and returns focus to the element that had it.
 * `Tab` closes the menu, and focus moves on. A disabled item takes focus and
 * isn't activated. The menu itself takes no focus.
 *
 * **Activation.** Activating an enabled item fires `click` at it, and the menu
 * then closes, unless a listener cancelled that `click`.
 *
 * **Content.** The keys, focus and activation apply to the menu's
 * `mx-menu-item` children. Put an `mx-divider` with `role="separator"`
 * between two items to separate them. The menu lays out other content and does
 * nothing else with it.
 *
 * **Role.** The menu is announced as a `menu`. A `role` written on the menu
 * stands over it.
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
    // Ends the window's listener for presses, while the menu is open.
    let presses: AbortController | undefined;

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

      // The menu closes once the `click`'s dispatch has ended, unless a
      // listener cancelled it, whatever stopped its propagation. A microtask
      // would run after this listener, during a dispatch by the user agent, so
      // the decision is a task later.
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

    use(this, {
      disconnected: () => presses?.abort(),
    });

    useEvents(this, {
      // The window's capturing listener sees a `click` before any listener of
      // the page can stop it. `beforetoggle` comes before any press on an
      // open menu.
      beforetoggle: (event) => {
        presses?.abort();

        if (event.newState === 'open') {
          const current = new AbortController();
          presses = current;
          window.addEventListener('click', onClick, {
            capture: true,
            signal: current.signal,
          });

          // A listener of the page can still cancel the opening, and the menu
          // then stays closed. It holds no listener a task later. A microtask
          // would run before the popover shows, when the user agent
          // dispatches `beforetoggle`.
          setTimeout(() => {
            if (!this.matches(':popover-open')) {
              current.abort();
            }
          });
        }
      },
      toggle: (event) => {
        if (event.newState === 'open') {
          getItems()[0]?.focus();
        }
      },
      keydown: (event) => {
        const { key, altKey, ctrlKey, metaKey } = event;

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
      },
      // Focus that moves within the menu's flat tree, to content slotted
      // through a composing element's slot too, stays in the menu.
      focusout: ({ relatedTarget }) => {
        if (
          relatedTarget &&
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          !isInFlatTree(relatedTarget as Node, this) &&
          this.matches(':popover-open')
        ) {
          this.hidePopover();
        }
      },
    });
  }
}

customElements.define('mx-menu', Menu);

declare global {
  interface HTMLElementTagNameMap {
    'mx-menu': Menu;
  }
}
