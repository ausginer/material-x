import type { ControlledElement } from '@ydinjs/core/element.js';
import type { ActiveDescendant } from '@ydinjs/core/utils/ActiveDescendant.js';
import { Typeahead } from '@ydinjs/core/utils/Typeahead.js';
import { isCharacter } from '../../menu/utils.ts';
import type Option from '../option.ts';
import type { Listbox } from './useListbox.ts';
import type { Selection } from './useSelection.ts';

/** The options that a page key moves by. */
const PAGE = 10;

/** The offset of each key that moves the active option while open. */
const MOVES: Readonly<Record<string, number>> = {
  ArrowDown: 1,
  ArrowUp: -1,
  PageDown: PAGE,
  PageUp: -PAGE,
  Home: -Infinity,
  End: Infinity,
};

/**
 * Handles the select's keys as the ARIA Authoring Practices' select-only
 * combobox does. A key that is canceled when it reaches the host does nothing,
 * and neither do the repeats of a held Enter or Space (#1340).
 */
export function useSelectKeyboard(
  host: ControlledElement,
  active: ActiveDescendant<Option>,
  { getEnabled, getSelected, getLabel }: Selection,
  { isOpen, open, choose }: Listbox,
): void {
  const typeahead = new Typeahead<Option>(getLabel);

  // Handles a key while the menu is closed, and returns whether it did.
  const pressClosed = ({ key, altKey, timeStamp }: KeyboardEvent): boolean => {
    if (
      altKey
        ? key === 'ArrowDown'
        : ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)
    ) {
      open();
    } else if (altKey) {
      return false;
    } else if (key === 'Home' || key === 'End') {
      open(getEnabled().at(key === 'Home' ? 0 : -1));
    } else if (isCharacter(key)) {
      open(typeahead.find(key, timeStamp, getEnabled(), getSelected()));
    } else {
      return false;
    }

    return true;
  };

  // Handles a key while the menu is open, and returns whether its default
  // action is prevented.
  const pressOpen = ({ key, altKey, timeStamp }: KeyboardEvent): boolean => {
    if (key === 'Tab') {
      // Focus moves on, as the default action of the key.
      choose(active.active);
      return false;
    }

    if (
      (altKey ? key === 'ArrowUp' : key === 'Enter') ||
      (key === ' ' && !typeahead.isTyping(timeStamp))
    ) {
      choose(active.active);
    } else if (altKey) {
      return false;
    } else if (Object.hasOwn(MOVES, key)) {
      active.move(getEnabled(), MOVES[key]!);
    } else if (isCharacter(key)) {
      const match = typeahead.find(
        key,
        timeStamp,
        getEnabled(),
        active.active ?? undefined,
      );

      if (match) {
        active.set(match);
      }
    } else {
      // `Escape` is the popover's close request.
      return false;
    }

    return true;
  };

  // Whether the event is a repeat of a held Enter or Space, which would open and
  // close the menu in turn.
  const isHeldPress = ({ key, repeat }: KeyboardEvent): boolean =>
    repeat && (key === 'Enter' || key === ' ');

  host.addEventListener('keydown', (event) => {
    if (
      !event.defaultPrevented &&
      !event.ctrlKey &&
      !event.metaKey &&
      (isHeldPress(event) || (isOpen() ? pressOpen(event) : pressClosed(event)))
    ) {
      // A repeat of Space scrolls the page unless it is canceled.
      event.preventDefault();
    }
  });
}
