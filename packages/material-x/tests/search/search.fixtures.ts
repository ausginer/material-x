import '../../src/button/icon-button.ts';
import '../../src/icon/icon.ts';
import '../../src/list/list.ts';
import '../../src/list/list-link-item.ts';
import '../../src/search/search-bar.ts';
import '../../src/search/search-view.ts';
import { nextFrame, settleAnimations } from '../browser.ts';

/** The element of `host`'s shadow tree that `selector` names. */
export function part(host: Element, selector: string): HTMLElement {
  return host.shadowRoot!.querySelector<HTMLElement>(selector)!;
}

/** An element of the page that a host's `aria-*` can reference by `id`. */
export function createPageText(
  id: string,
  text: string,
  tag = 'p',
): HTMLElement {
  const element = document.createElement(tag);
  element.id = id;
  element.textContent = text;
  return element;
}

export function createIcon(slot: string, glyph = 'search'): HTMLElement {
  const icon = document.createElement('mx-icon');
  icon.slot = slot;
  icon.textContent = glyph;
  return icon;
}

export function createIconButton(slot: string, label: string): HTMLElement {
  const button = document.createElement('mx-icon-button');
  button.slot = slot;
  button.setAttribute('aria-label', label);
  button.setAttribute('color', 'standard');
  const icon = document.createElement('mx-icon');
  icon.textContent = slot === 'lead' ? 'arrow_back' : 'close';
  button.append(icon);
  return button;
}

export type BarOptions = Readonly<{
  /** Whether the bar has a leading icon. */
  icon?: boolean;
  /** The hinted text. */
  label?: string;
  /** The trailing content's text, in a `<kbd>`, if any. */
  trail?: string;
  dir?: 'ltr' | 'rtl';
  /** The inline size of the bar's containing block, in pixels. */
  containerWidth?: number;
}>;

export type Bar = Readonly<{
  container: HTMLElement;
  bar: HTMLElement;
  button: HTMLButtonElement;
}>;

/** A bar in a block container in the page, once its slots have settled. */
export async function createBar({
  icon = true,
  label = 'Search',
  trail,
  dir,
  containerWidth = 400,
}: BarOptions = {}): Promise<Bar> {
  const container = document.createElement('div');
  container.style.inlineSize = `${containerWidth}px`;

  if (dir) {
    container.dir = dir;
  }

  const bar = document.createElement('mx-search-bar');

  if (icon) {
    bar.append(createIcon('icon'));
  }

  bar.append(label);

  if (trail != null) {
    const kbd = document.createElement('kbd');
    kbd.slot = 'trail';
    kbd.setAttribute('aria-hidden', 'true');
    kbd.textContent = trail;
    bar.append(kbd);
  }

  container.append(bar);
  document.body.append(container);
  await nextFrame();

  return { container, bar, button: part(bar, '.host') as HTMLButtonElement };
}

export type ViewOptions = Readonly<{
  layout?: 'docked';
  placeholder?: string;
  /** The `lead` slot's content: an icon, an icon button, or none. */
  lead?: 'icon' | 'button';
  /** The `trail` slot's content: an icon, an icon button, or none. */
  trail?: 'icon' | 'button';
  /** The number of results, as links in one `mx-list`. */
  results?: number;
  dir?: 'ltr' | 'rtl';
  /** The width of the anchor of a docked view, in pixels. */
  anchorWidth?: number;
}>;

export type View = Readonly<{
  view: HTMLElement & HTMLElementTagNameMap['mx-search-view'];
  dialog: HTMLDialogElement;
  header: HTMLElement;
  field: HTMLInputElement;
  /** The scroller around the default slot. */
  results: HTMLElement;
  /** The page's button that opens the view, which is a docked view's anchor. */
  opener: HTMLElement;
  list: HTMLElement | null;
}>;

function addSlotted(
  view: HTMLElement,
  slot: 'lead' | 'trail',
  kind: 'icon' | 'button' | undefined,
): void {
  if (kind === 'icon') {
    view.append(createIcon(slot, slot === 'lead' ? 'search' : 'close'));
  } else if (kind === 'button') {
    view.append(createIconButton(slot, slot === 'lead' ? 'Back' : 'Clear'));
  }
}

export function createResults(count: number): HTMLElement {
  const list = document.createElement('mx-list');

  for (let index = 0; index < count; index += 1) {
    const item = document.createElement('mx-list-link-item');
    item.setAttribute('href', `#result-${index + 1}`);
    item.textContent = `Result ${index + 1}`;
    list.append(item);
  }

  return list;
}

/**
 * A view in the page, closed, with a button before it that opens it. A docked
 * view's anchor is that button, through the page's two `::part()` rules.
 */
export async function createView({
  layout,
  placeholder = 'Search',
  lead,
  trail,
  results = 0,
  dir,
  anchorWidth = 500,
}: ViewOptions = {}): Promise<View> {
  const style = document.createElement('style');
  style.textContent = `
    #search-opener { anchor-name: --search-test; display: block; inline-size: ${anchorWidth}px; block-size: 56px; margin: 40px auto 0; }
    mx-search-view::part(impl) { position-anchor: --search-test; }
  `;

  const opener = document.createElement('button');
  opener.id = 'search-opener';
  opener.textContent = 'Open search';

  const view = document.createElement('mx-search-view');

  if (layout) {
    view.setAttribute('layout', layout);
  }

  if (placeholder) {
    view.setAttribute('placeholder', placeholder);
  }

  addSlotted(view, 'lead', lead);
  addSlotted(view, 'trail', trail);

  const list = results > 0 ? createResults(results) : null;

  if (list) {
    view.append(list);
  }

  opener.addEventListener('click', () => view.showModal());

  const container = document.createElement('div');

  if (dir) {
    container.dir = dir;
  }

  container.append(opener, view);
  document.body.append(style, container);
  await nextFrame();

  return {
    view,
    dialog: part(view, '.host') as HTMLDialogElement,
    header: part(view, '.header'),
    field: part(view, '.field') as HTMLInputElement,
    results: part(view, '.results'),
    opener,
    list,
  };
}

/**
 * Opens the view from its opener, with the opener focused, as a click does,
 * and waits for the end of its motion.
 */
export async function open({ view, opener }: View): Promise<void> {
  opener.focus();
  view.showModal();
  await nextFrame();
  await settleAnimations(view);
}
