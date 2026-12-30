import type { ControlledElement } from '@ydinjs/core/element.js';
import { Typeahead } from '@ydinjs/core/utils/Typeahead.js';
import { revealItem } from '../../core/utils/revealItem.ts';
import type MenuItem from '../menu-item.ts';
import { isCharacter, menuItemLabels } from '../utils.ts';

/**
 * Handles the menu's keys: they move focus between the items that `getItems`
 * returns, and activate the focused one while the menu is open. A key that a
 * listener of the page has canceled by then does neither. A held Enter or Space
 * activates an item once: its repeats do nothing at an item, also when the key
 * was first pressed on the button that opened the menu (#1260).
 *
 * @param slot - The menu's slot, which is its scroll container.
 */
export function useMenuKeyboard(
  host: ControlledElement,
  slot: HTMLSlotElement,
  getItems: () => readonly MenuItem[],
): void {
  const typeahead = new Typeahead<MenuItem>((item) =>
    menuItemLabels.get(item)!(),
  );

  host.addEventListener('keydown', (event) => {
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    ) {
      return;
    }

    const items = getItems();
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    const index = items.indexOf(event.target as MenuItem);

    if (index < 0) {
      return;
    }

    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) {
      // A repeat of Space scrolls the page unless it is canceled.
      event.preventDefault();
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
      // An item can keep the focus for a moment after the close, and a listener
      // of the page can have closed the menu at this very key.
      if (host.matches(':popover-open')) {
        item.click();
      }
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
