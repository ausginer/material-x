/**
 * Scrolls the list of a page tree so that the current page's item, with the
 * sections under its link, is in the middle of the list, or starts at the
 * list's top when it is higher than the list (`repo:RD-288` property 2).
 *
 * The page inlines this function's source directly after the tree, so the list
 * is in its place before the page is first drawn, and also when the page's
 * entry fails. It moves the list by its own scroll position, because
 * `scrollIntoView()` would scroll the page too.
 */
export function showCurrentPage(): void {
  const list = document.querySelector('.tree-list')!;
  const { top, height } = list
    .querySelector('[aria-current="page"]')!
    .closest('li')!
    .getBoundingClientRect();
  const box = list.getBoundingClientRect();

  list.scrollTop += top - box.top - Math.max(0, (box.height - height) / 2);
}
