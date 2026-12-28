/**
 * Scrolls `list` by the least amount that brings the whole `item` within its
 * view, less its scroll padding, in the block axis, and scrolls nothing else:
 * no ancestor of `list` and no page.
 *
 * `focus()` alone leaves the scroll to the browser, and Firefox doesn't scroll
 * to an element of which enough is in view, nor does
 * `scrollIntoView({ block: 'nearest' })` there.
 *
 * @remarks A scale of the list, such as an opening transition's, is read from
 * its rendered size, so the item is revealed at the scroll position that the
 * end of the transition shows it. The distance is rounded up to a whole pixel,
 * because an engine can round the scroll position down.
 *
 * @param list - The scroll container of the item.
 * @param item - An element in the list's content.
 */
export function revealItem(list: HTMLElement, item: Element): void {
  revealBox(list, item.getBoundingClientRect());
}

/** The edges of a box in the block axis, in the window's coordinates. */
export type BlockEdges = Readonly<Pick<DOMRectReadOnly, 'top' | 'bottom'>>;

/**
 * Scrolls `list` as {@link revealItem} does, to a box of its content. An item
 * that moves by a transform of its own gives the box that it will have, and not
 * the one that it is drawn at.
 */
export function revealBox(
  list: HTMLElement,
  { top, bottom }: BlockEdges,
): void {
  // What `focus()` leaves cut in Firefox (#780).
  const box = list.getBoundingClientRect();
  // The rendered size over the layout size: a transform's scale. A list with
  // no size shows nothing to scroll to.
  const scale = box.height / list.offsetHeight;

  if (!scale) {
    return;
  }

  const { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(list);
  const view = box.top + list.clientTop * scale;
  // The initial value, `auto`, is no padding.
  const start = view + (parseFloat(scrollPaddingTop) || 0) * scale;
  const end =
    view + (list.clientHeight - (parseFloat(scrollPaddingBottom) || 0)) * scale;

  if (top < start) {
    list.scrollTop -= Math.ceil((start - top) / scale);
  } else if (bottom > end) {
    list.scrollTop += Math.ceil((bottom - end) / scale);
  }
}
