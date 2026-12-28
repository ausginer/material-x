import type { ControlledElement } from '@ydinjs/core/element.js';
import { Typeahead } from '@ydinjs/core/utils/Typeahead.js';
import { revealItem } from '../../core/utils/revealItem.ts';
import type MenuItem from '../menu-item.ts';
import { isCharacter, menuItemLabels } from '../utils.ts';

/**
 * Handles the menu's keys: they move focus between the items that `getItems`
 * returns, activate the focused one, and close the menu on Tab.
 *
 * @param slot - The menu's slot, which is its scroll container.
 * @param clickItem - Clicks an item for a key.
 */
export function useMenuKeyboard(
  host: ControlledElement,
  slot: HTMLSlotElement,
  getItems: () => readonly MenuItem[],
  clickItem: (item: MenuItem) => void,
): void {
  const typeahead = new Typeahead<MenuItem>((item) =>
    menuItemLabels.get(item)!(),
  );

  host.addEventListener('keydown', (event) => {
    // Tab pressed in the menu closes it when, once the key's task has ended,
    // no element of the menu's flat tree has focus and nobody cancelled the
    // key (RD-188). That task holds the browser's move of focus and every
    // listener's move in it, wherever the listener is, and a microtask would
    // run before the browser's move. The menu reads its own `:focus-within`
    // and not the focus events that reached it, because their order depends
    // on where the page's listeners are. No other move of focus closes the
    // menu: the popover's light dismiss closes it on a press outside, and
    // spares the button that names it, whose `click` would open a closed
    // menu again. Before the check of the modifiers, because Safari moves
    // focus with Alt+Tab.
    if (event.key === 'Tab') {
      setTimeout(() => {
        if (
          !event.defaultPrevented &&
          !host.matches(':focus-within') &&
          host.matches(':popover-open')
        ) {
          host.hidePopover();
        }
      });
    }

    if (event.altKey || event.ctrlKey || event.metaKey) {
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

    if (event.key === 'ArrowDown') {
      next = items[(index + 1) % items.length];
    } else if (event.key === 'ArrowUp') {
      next = items.at(index - 1);
    } else if (event.key === 'Home') {
      [next] = items;
    } else if (event.key === 'End') {
      next = items.at(-1);
    } else if (
      event.key === 'Enter' ||
      (event.key === ' ' && !typeahead.isTyping(event.timeStamp))
    ) {
      clickItem(item);
    } else if (isCharacter(event.key)) {
      next = typeahead.find(event.key, event.timeStamp, items, item);
    } else {
      // `Escape` is the popover's close request, and `Tab` moves focus on.
      return;
    }

    event.preventDefault();

    if (next) {
      next.focus();
      // The slot is the menu's scroll container. A composing element's slot
      // that scrolls in place of it isn't the menu's to scroll.
      revealItem(slot, next);
    }
  });
}
