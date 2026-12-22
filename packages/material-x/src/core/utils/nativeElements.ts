/**
 * The native element of each button: the `<button>` or `<a>` with the class
 * `host`, which has a box where the button's host has none. Each button sets
 * its own entry, and a standard button group reads each member's to move the
 * member's squeeze springs there. The module imports no element, so the group
 * loads no button's code.
 *
 * @internal
 */
export const nativeElements: WeakMap<Element, HTMLElement> = new WeakMap<
  Element,
  HTMLElement
>();
