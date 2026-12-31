import type MenuItem from './menu-item.ts';

/**
 * The text of an item's label: the text that reaches its default slot, also
 * through a forwarded slot, with the white space collapsed, as a native
 * `<option>`'s. Typeahead matches it.
 */
export function readLabel(slot: HTMLSlotElement): string {
  return slot
    .assignedNodes({ flatten: true })
    .map((node) => node.textContent)
    .join('')
    .replace(/\s+/gu, ' ')
    .trim();
}

/**
 * Whether `key`, a `KeyboardEvent.key`, is a character: one code point. The
 * caller leaves out a key pressed with `Alt`, `Ctrl` or `Meta`.
 */
export function isCharacter(key: string): boolean {
  return key.length === String.fromCodePoint(key.codePointAt(0)!).length;
}

/**
 * The label of each menu item, which the menu's typeahead matches. It maps an
 * item to the function that reads its label.
 *
 * @internal
 */
export const menuItemLabels: WeakMap<MenuItem, () => string> = new WeakMap<
  MenuItem,
  () => string
>();
