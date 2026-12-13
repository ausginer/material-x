/**
 * The native element of each native container whose host is
 * `display: contents`: the `<button>` or `<a>` with the class `host`, which
 * matches `:focus-visible` where the host, which has no box, doesn't. Each
 * such container sets its own entry. A tooltip reads its anchor's to test
 * the anchor's focus, and a standard button group reads each member's to move
 * the member's squeeze springs there. The module imports no element, so a reader loads no
 * container's code.
 *
 * @internal
 */
export const nativeElements: WeakMap<Element, HTMLElement> = new WeakMap<
  Element,
  HTMLElement
>();
