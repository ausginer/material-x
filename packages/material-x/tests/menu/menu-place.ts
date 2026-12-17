/**
 * What the rows on the place of `mx-menu` and of the menu of `mx-select` set
 * and read: the page's direction and window, the labels, and a menu's box at
 * its anchor.
 */
import { onTestFinished } from 'vitest';
import { page } from 'vitest/browser';

export type Direction = 'ltr' | 'rtl';

/** A label that no window here has room for. */
export const WIDE_LABEL: string = 'A label wider than the window '
  .repeat(12)
  .trim();

/** `count` labels: `first`, and then short ones. */
export function createLabels(
  count: number,
  first = 'Item 0',
): readonly string[] {
  return [
    first,
    ...Array.from({ length: count - 1 }, (_, index) => `Item ${index + 1}`),
  ];
}

/** Sets the page's direction for the current test. */
export function setPageDirection(dir: Direction): void {
  document.documentElement.dir = dir;
  onTestFinished(() => document.documentElement.removeAttribute('dir'));
}

/** Sets the window's size for the current test. */
export async function setWindow(width: number, height: number): Promise<void> {
  onTestFinished(async () => {
    await page.viewport(1280, 720);
  });
  await page.viewport(width, height);
}

/**
 * The box's inline edges as rounded distances from the window's inline start,
 * in a page of direction `dir`.
 */
export function inlineEdges(
  { left, right }: DOMRect,
  dir: Direction,
): Readonly<{ start: number; end: number }> {
  return dir === 'ltr'
    ? { start: Math.round(left), end: Math.round(right) }
    : {
        start: Math.round(window.innerWidth - right),
        end: Math.round(window.innerWidth - left),
      };
}

export function isInWindow({ left, top, right, bottom }: DOMRect): boolean {
  return (
    Math.round(left) >= 0 &&
    Math.round(top) >= 0 &&
    Math.round(right) <= window.innerWidth &&
    Math.round(bottom) <= window.innerHeight
  );
}

/** Whether the whole item is within the menu and the window, in the block axis. */
export function isWhole(item: Element, menu: Element): boolean {
  const { top, bottom } = item.getBoundingClientRect();
  const box = menu.getBoundingClientRect();

  return (
    Math.round(top) >= Math.max(Math.round(box.top), 0) &&
    Math.round(bottom) <= Math.min(Math.round(box.bottom), window.innerHeight)
  );
}

export function countWhole(items: readonly Element[], menu: Element): number {
  return items.filter((item) => isWhole(item, menu)).length;
}

/** The indexes of the items whose label is cut. */
export function cutLabels(items: readonly Element[]): readonly number[] {
  return items.flatMap((item, index) => {
    const label = item.shadowRoot!.querySelector('.label')!;

    return label.scrollWidth > label.clientWidth ? [index] : [];
  });
}
