import '../../src/badge/badge.ts';
import '../../src/button/icon-button.ts';
import '../../src/fab/fab.ts';
import '../../src/fab/link-fab.ts';
import '../../src/icon/icon.ts';
import '../../src/navigation/navigation-bar.ts';
import '../../src/navigation/navigation-item.ts';
import '../../src/navigation/navigation-rail.ts';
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

export type RailOptions = Readonly<{
  /** Whether the rail is expanded. Omitted, it is collapsed. */
  expanded?: boolean;
  /** The items' labels, one item each. */
  labels?: readonly string[];
  /** The index of the selected item, if any. */
  selected?: number;
  /** The rail's block size, in pixels. Omitted, it is its content's. */
  height?: number;
  dir?: 'ltr' | 'rtl';
  /** The icons' glyph. */
  icon?: string;
  /** Whether the rail has a menu button in its `menu` slot. */
  menu?: boolean;
  /** Whether the rail has a FAB in its `fab` slot. */
  fab?: boolean;
  /** The FAB's element: `mx-fab`, or `mx-link-fab` with an `href`. */
  fabTag?: 'mx-fab' | 'mx-link-fab';
}>;

export type Rail = Readonly<{
  rail: HTMLElement;
  items: readonly HTMLElement[];
  menu: HTMLElement | null;
  fab: HTMLElement | null;
}>;

/**
 * A rail with an item per label, and a menu button and a FAB when asked, in
 * the page, once the items have their layout.
 */
export async function createRail({
  expanded = false,
  labels = LABELS,
  selected,
  height,
  dir,
  icon,
  menu = false,
  fab = false,
  fabTag = 'mx-fab',
}: RailOptions = {}): Promise<Rail> {
  const rail = document.createElement('mx-navigation-rail');
  rail.setAttribute('aria-label', 'Main');
  rail.toggleAttribute('expanded', expanded);

  if (height != null) {
    rail.style.blockSize = `${height}px`;
  }

  if (dir) {
    rail.dir = dir;
  }

  let menuButton: HTMLElement | null = null;
  let fabButton: HTMLElement | null = null;

  if (menu) {
    menuButton = document.createElement('mx-icon-button');
    menuButton.slot = 'menu';
    menuButton.setAttribute('color', 'standard');
    menuButton.setAttribute('aria-label', 'Menu');
    const glyph = document.createElement('mx-icon');
    glyph.textContent = 'menu';
    menuButton.append(glyph);
    rail.append(menuButton);
  }

  if (fab) {
    fabButton = document.createElement(fabTag);
    fabButton.slot = 'fab';

    if (fabTag === 'mx-link-fab') {
      fabButton.setAttribute('href', '#compose');
    }

    fabButton.setAttribute('aria-label', 'Compose');
    const glyph = document.createElement('mx-icon');
    glyph.slot = 'icon';
    glyph.textContent = 'edit';
    fabButton.append(glyph);
    rail.append(fabButton);
  }

  const items = labels.map((label) => createItem(label, icon));

  if (selected != null) {
    items[selected]!.toggleAttribute('selected', true);
  }

  rail.append(...items);
  document.body.append(rail);
  await contextResolved();
  await nextFrame();
  // A page's rail has had its style computed when its user activates the menu.
  // An engine can start no transition on an element whose style it hasn't
  // computed since its insertion.
  rail.getBoundingClientRect();

  return { rail, items, menu: menuButton, fab: fabButton };
}

/**
 * The transition of the rail's inline size, while one runs. An engine may name
 * the property by the physical one that it maps to.
 */
export function widthTransition(rail: HTMLElement): CSSTransition | undefined {
  return rail
    .getAnimations()
    .find(
      (animation): animation is CSSTransition =>
        animation instanceof CSSTransition &&
        ['inline-size', 'width'].includes(animation.transitionProperty),
    );
}

/**
 * Sets or removes `expanded`, and ends the width's transition, so that the
 * rail has its new width.
 */
export async function setExpanded(
  rail: HTMLElement,
  expanded: boolean,
): Promise<void> {
  rail.toggleAttribute('expanded', expanded);
  const transition = widthTransition(rail);
  transition?.finish();
  await nextFrame();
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
