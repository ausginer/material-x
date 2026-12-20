import { setAttribute } from '@ydinjs/core/attribute.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { useMutationObserver } from '@ydinjs/core/controllers/useMutationObserver.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { switchState, toggleState } from '@ydinjs/core/utils/DOM.js';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import focusStyles from '../core/styles/focus/focus.css.ts' with { type: 'css' };
import { useCore } from '../core/utils/useCore.ts';
import type { FABLike, FABLikeProps } from '../fab/fab-like.ts';
import '../fab/fab.ts';
import '../menu/menu.ts';
import './fab-menu-item.ts';
import type { FABMenuLike, FABMenuLikeProps } from './fab-menu-like.ts';
import template from './fab-menu.tpl.html' with { type: 'html' };
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };
import { fabMenuItemReceivers } from './utils.ts';

export type { FABColor, FABExtended, FABSize } from '../fab/fab-like.ts';
export type { FABMenuLayout } from './fab-menu-like.ts';
export type {
  FABMenuItemCSSProperties,
  FABMenuItemEvents,
  FABMenuItemProperties,
} from './fab-menu-item.ts';

export type FABMenuProperties = Readonly<FABLikeProps & FABMenuLikeProps>;
export type FABMenuEvents = Record<never, never>;
export type FABMenuCSSProperties = Record<never, never>;

const FABMenuConstructor: Composed<
  ControlledElementConstructor,
  [typeof FABLike, typeof FABMenuLike]
> = compose(ControlledElement);

/**
 * PROTOTYPE of `repo:RD-196`.
 *
 * **The floating layout**, without `layout`: a press on the FAB, `Enter` and
 * `Space` open a close button in the FAB's place, with the items above it,
 * and focus the close button. `Tab` goes through the items from the top.
 * The close button, `Escape`, a press outside, focus that leaves the FAB menu
 * and an item's `click` close it, and focus that was in it returns to the FAB.
 *
 * **The menu layout**, `layout="menu"`: the FAB opens an `mx-menu` of the
 * items, 4 from the FAB, with the menu's keys and focus. A second press on the
 * FAB closes it.
 *
 * Give the FAB menu a name with `aria-label`, which describes the menu.
 *
 * @tag mx-fab-menu
 *
 * @summary A FAB that opens related actions.
 *
 * @attr {"floating"|"menu"} layout - The form: `floating` opens a close button
 *   and the items, and `menu` opens a menu. Without the attribute,
 *   `floating`.
 * @attr {"regular"|"medium"|"large"} size - The FAB's size. Without the
 *   attribute, `regular`.
 * @attr {"tertiary"|"primary"|"secondary"} color - The FAB's colour, and the
 *   floating layout's colour set. Without the attribute, `tertiary`.
 * @attr {"none"|"open"|"closed"} extended - The FAB's extended form. Without
 *   the attribute, `none`.
 * @attr {boolean} tonal - The FAB's tonal style.
 *
 * @slot - The `mx-fab-menu-item` elements.
 * @slot icon - The FAB's icon.
 * @slot label - The extended FAB's label.
 *
 * @csspart fab - The FAB, an `mx-fab`.
 *
 * @state open - The floating layout is open.
 * @state menu - The FAB menu has the menu layout.
 */
export default class FABMenu extends FABMenuConstructor {
  constructor() {
    super();

    // Each child is assigned by the FAB menu, because its items go to the
    // floating layout's slot or to the menu's, which one layout or the other
    // shows.
    const root = useCore(
      this,
      [template],
      {},
      [elevationStyles, focusStyles, defaultStyles],
      { slotAssignment: 'manual' },
    );

    const fab = root.querySelector<HTMLElement>('.fab')!;
    const surface = root.querySelector<HTMLElement>('.surface')!;
    const close = root.querySelector<HTMLButtonElement>('.close')!;
    const menu = root.querySelector<HTMLElement>('.menu')!;
    const iconSlot = root.querySelector<HTMLSlotElement>('.icon')!;
    const labelSlot = root.querySelector<HTMLSlotElement>('.label')!;
    const floatingSlot = root.querySelector<HTMLSlotElement>('.floating')!;
    const listedSlot = root.querySelector<HTMLSlotElement>('.listed')!;
    const innards = internals(this);

    let items: readonly Element[] = [];
    // Whether the menu was open when the current press on the FAB began. Light
    // dismiss closes it before the press's `click`, which then doesn't open
    // it again.
    let wasOpen = false;

    const isMenu = () => this.layout === 'menu';

    // Assigns the host's children to the slots, and gives each item the
    // layout.
    const assign = () => {
      const icons: Element[] = [];
      const labels: Element[] = [];
      const next: Element[] = [];

      for (const child of this.children) {
        const name = child.getAttribute('slot');

        if (name === 'icon') {
          icons.push(child);
        } else if (name === 'label') {
          labels.push(child);
        } else {
          next.push(child);
        }
      }

      iconSlot.assign(...icons);
      labelSlot.assign(...labels);
      (isMenu() ? floatingSlot : listedSlot).assign();
      (isMenu() ? listedSlot : floatingSlot).assign(...next);

      for (const item of items) {
        if (!next.includes(item)) {
          fabMenuItemReceivers.get(item)?.setLayout(null);
        }
      }

      const layout = isMenu() ? 'menu' : 'floating';

      for (const child of next) {
        fabMenuItemReceivers.get(child)?.setLayout(layout);
      }

      items = next;
    };

    const hide = () => {
      for (const part of [surface, menu]) {
        if (part.matches(':popover-open')) {
          part.hidePopover();
        }
      }
    };

    const syncName = () => {
      const name = this.getAttribute('aria-label');
      setAttribute(fab, 'aria-label', name);
      setAttribute(close, 'aria-label', name);
    };

    useConnected(this, () => {
      assign();
      syncName();
    });
    useMutationObserver(this, assign, { childList: true });
    useMutationObserver(this, syncName, { attributeFilter: ['aria-label'] });

    useAttributes(this, {
      layout: () => {
        hide();
        toggleState(innards, 'menu', isMenu());
        setAttribute(fab, 'aria-haspopup', isMenu() ? 'menu' : null);
        assign();
      },
      color: (oldValue, newValue) => {
        switchState(innards, oldValue, newValue);
        setAttribute(fab, 'color', newValue);
      },
      size: (oldValue, newValue) => {
        switchState(innards, oldValue, newValue);
        setAttribute(fab, 'size', newValue);
      },
      extended: (_, newValue) => {
        setAttribute(fab, 'extended', newValue);
      },
      tonal: (_, newValue) => {
        setAttribute(fab, 'tonal', newValue);
      },
    });

    for (const part of [surface, menu]) {
      part.addEventListener('beforetoggle', (event) => {
        const willOpen = event.newState === 'open';

        if (part === surface) {
          toggleState(innards, 'open', willOpen);
        }

        fab.setAttribute('aria-expanded', String(willOpen));

        // Focus that is in the open part returns to the FAB, after the
        // popover's own return of focus, which the FAB menu doesn't rely on: a
        // press gives the FAB no focus in WebKit.
        if (!willOpen && part.matches(':focus-within')) {
          queueMicrotask(() => {
            fab.focus();
          });
        }
      });
    }

    const noteOpen = () => {
      wasOpen = menu.matches(':popover-open');
    };

    fab.addEventListener('pointerdown', noteOpen);
    fab.addEventListener('keydown', noteOpen);

    fab.addEventListener('click', () => {
      const pressedOpen = wasOpen;
      wasOpen = false;

      // A FAB menu that is out of the document can't show a popover.
      if (!this.isConnected) {
        return;
      }

      if (isMenu()) {
        if (!pressedOpen) {
          menu.showPopover();
        }
      } else {
        surface.showPopover();
        close.focus();
      }
    });

    close.addEventListener('click', () => {
      surface.hidePopover();
    });

    // An item's `click` that reaches the host closes the floating layout once
    // the dispatch has ended, unless a listener cancelled it, as `mx-menu`
    // closes. The menu layout's menu closes itself.
    this.addEventListener('click', (event) => {
      if (
        isMenu() ||
        !event.composedPath().some((node) => items.includes(node as Element))
      ) {
        return;
      }

      setTimeout(() => {
        if (!event.defaultPrevented && surface.matches(':popover-open')) {
          surface.hidePopover();
        }
      });
    });

    // Whether focus is in the FAB menu: in its shadow tree or in an item. In
    // Chromium, focus in a slotted item doesn't make the host match
    // `:focus-within`, although the slot and the popover match it.
    const hasFocus = () =>
      !!root.activeElement ||
      items.some((item) => item.matches(':focus-within'));

    // Tab that moves focus out of the floating layout closes it, once the
    // key's task has ended, as `mx-menu` closes on Tab.
    this.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab' || isMenu()) {
        return;
      }

      setTimeout(() => {
        if (
          !event.defaultPrevented &&
          !hasFocus() &&
          surface.matches(':popover-open')
        ) {
          surface.hidePopover();
        }
      });
    });
  }
}

customElements.define('mx-fab-menu', FABMenu);

declare global {
  interface HTMLElementTagNameMap {
    'mx-fab-menu': FABMenu;
  }
}
