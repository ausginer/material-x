/**
 * The text of an item's label: its default slot's text, with the white space
 * collapsed, as a native `<option>`'s. Typeahead matches it.
 */
export function readLabel(slot: HTMLSlotElement): string {
  return slot
    .assignedNodes()
    .map((node) => node.textContent)
    .join('')
    .replace(/\s+/gu, ' ')
    .trim();
}

/**
 * The label of each menu item, which the menu's typeahead matches. It maps an
 * item to the function that reads its label. An element is a menu's item when
 * it has one.
 *
 * @internal
 */
export const menuItemLabels: WeakMap<Element, () => string> = new WeakMap<
  Element,
  () => string
>();
