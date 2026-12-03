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
