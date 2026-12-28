import {
  type RovingTabStopUpdate,
  useRovingTabindex,
} from '@ydinjs/core/controllers/useRovingTabindex.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import { trackSlottedItems } from '@ydinjs/core/utils/slottedItems.js';
import { revealItem } from '../../core/utils/revealItem.ts';

/** The results' interactive list items, in any slotted `mx-list`. */
function isResultItem(element: Element): element is HTMLElement {
  return (
    element.localName === 'mx-list-button-item' ||
    element.localName === 'mx-list-link-item'
  );
}

function canTakeFocus(item: HTMLElement): boolean {
  return !item.hasAttribute('disabled') && item.checkVisibility();
}

/**
 * Makes the interactive items of the lists in `slot` one group
 * with one tab stop, and moves focus between them and `field` by the arrows
 * (`repo:RD-113` property 9, `repo:RD-116`). ArrowDown in the field focuses the
 * first item that can take focus, ArrowUp on the first returns to the field,
 * and ArrowDown on the last moves nothing.
 *
 * @param results - The scroll container of the items that a key focuses, around
 *   `slot`.
 */
export function useResultsKeyboard(
  host: ControlledElement,
  field: HTMLInputElement,
  results: HTMLElement,
  slot: HTMLSlotElement,
): void {
  const getItems = trackSlottedItems(slot, () => updateTabStop(), {
    isItem: isResultItem,
    nested: true,
  });

  const updateTabStop: RovingTabStopUpdate = useRovingTabindex(host, getItems, {
    getAxis: () => 'vertical',
    stopAtEnds: true,
    onKeyFocus: (item) => revealItem(results, item),
    onEnd: (end, event) => {
      if (end === 'first') {
        event.preventDefault();
        field.focus();
      }
    },
  });

  // ArrowDown in the field doesn't come from an item, so the view moves
  // focus to the first item itself, which makes it the tab stop. During a
  // composition, the key chooses among the input method's candidates.
  field.addEventListener('keydown', (event) => {
    if (
      event.key !== 'ArrowDown' ||
      event.defaultPrevented ||
      event.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return;
    }

    const first = getItems().find(canTakeFocus);

    if (first) {
      event.preventDefault();
      first.focus();
      revealItem(results, first);
    }
  });
}
