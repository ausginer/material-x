import '../../src/badge/badge.ts';
import '../../src/icon/icon.ts';
import '../../src/navigation/navigation-bar.ts';
import '../../src/navigation/navigation-item.ts';
import { contextResolved, nextFrame } from '../browser.ts';

export type BarOptions = Readonly<{
  /** The bar's `layout`. Omitted, the items are vertical. */
  layout?: 'horizontal';
  /** The items' labels, one item each. */
  labels?: readonly string[];
  /** The index of the selected item, if any. */
  selected?: number;
  /** The bar's inline size, in pixels. Omitted, it is the page's. */
  width?: number;
  dir?: 'ltr' | 'rtl';
  /** The icons' glyph. */
  icon?: string;
}>;

export type Bar = Readonly<{
  bar: HTMLElement;
  items: readonly HTMLElement[];
}>;

export const LABELS: readonly string[] = ['Home', 'Search', 'Inbox', 'More'];

export function createItem(label: string, icon = 'check'): HTMLElement {
  const item = document.createElement('mx-navigation-item');
  item.setAttribute('href', `#${label.toLowerCase().replaceAll(' ', '-')}`);
  const glyph = document.createElement('mx-icon');
  glyph.slot = 'icon';
  glyph.textContent = icon;
  item.append(glyph, label);
  return item;
}

/**
 * Gives an item an `mx-badge` in its `badge` slot: a small badge without text,
 * a large one with it.
 */
export function addBadge(item: HTMLElement, text = ''): HTMLElement {
  const badge = document.createElement('mx-badge');
  badge.slot = 'badge';
  badge.textContent = text;
  item.append(badge);
  return badge;
}

/**
 * A bar with an item per label, in the page, once the items have their
 * layout.
 */
export async function createBar({
  layout,
  labels = LABELS,
  selected,
  width,
  dir,
  icon,
}: BarOptions = {}): Promise<Bar> {
  const bar = document.createElement('mx-navigation-bar');
  bar.setAttribute('aria-label', 'Main');

  if (layout) {
    bar.setAttribute('layout', layout);
  }

  if (width != null) {
    bar.style.inlineSize = `${width}px`;
  }

  if (dir) {
    bar.dir = dir;
  }

  const items = labels.map((label) => createItem(label, icon));

  if (selected != null) {
    items[selected]!.toggleAttribute('selected', true);
  }

  bar.append(...items);
  document.body.append(bar);
  await contextResolved();
  await nextFrame();

  return { bar, items };
}

/** An element of the item's shadow tree. */
export function part(item: HTMLElement, selector: string): HTMLElement {
  return item.shadowRoot!.querySelector<HTMLElement>(selector)!;
}

export function anchorOf(item: HTMLElement): HTMLAnchorElement {
  return part(item, '.host') as HTMLAnchorElement;
}

export function indicatorOf(item: HTMLElement): HTMLElement {
  return part(item, '.indicator');
}

export function iconOf(item: HTMLElement): HTMLElement {
  return item.querySelector<HTMLElement>('[slot=icon]')!;
}

/** A range around the item's label text, which is its default slot's. */
export function labelRect(item: HTMLElement): DOMRect {
  const range = document.createRange();
  const text = [...item.childNodes].find(
    (node) => node.nodeType === Node.TEXT_NODE,
  )!;
  range.selectNodeContents(text);
  return range.getBoundingClientRect();
}

/** The fill of the indicator, its `::before`, and its running transition. */
export function fillTransition(item: HTMLElement): Animation | undefined {
  return item
    .shadowRoot!.getAnimations()
    .find(
      (animation) =>
        animation instanceof CSSTransition &&
        animation.transitionProperty === 'scale' &&
        (animation.effect as KeyframeEffect).pseudoElement === '::before',
    );
}

/** The fill's scale on each axis. */
export function fillScale(item: HTMLElement): readonly [number, number] {
  const { scale } = getComputedStyle(indicatorOf(item), '::before');
  const [x = 1, y = x] = scale === 'none' ? [] : scale.split(' ').map(Number);
  return [x, y];
}

/**
 * Selects an item whose fill has a computed style, so that the change has a
 * before-change style to start a transition from. Whether an engine has
 * computed the fill's style before differs between engines and with what ran
 * earlier in the document.
 */
export function selectFromComputedStyle(item: HTMLElement): void {
  fillScale(item);
  item.toggleAttribute('selected', true);
}
