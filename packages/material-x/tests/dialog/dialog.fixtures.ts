import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/dialog/dialog.ts';
import '../../src/icon/icon.ts';
import '../../src/text-field/text-field.ts';
import { nextFrame } from '../browser.ts';

export type DialogElement = HTMLElementTagNameMap['mx-dialog'];

export type DialogOptions = Readonly<{
  layout?: 'full-screen';
  /** The headline's text, in an `<h2 slot="headline">`, or none. */
  headline?: string | null;
  /** The content: text, or a node. */
  content?: string | Node | readonly Node[];
  /** The labels of the slotted text buttons. */
  actions?: readonly string[];
  /** A slotted `mx-icon` above a basic dialog's headline. */
  icon?: boolean;
  /** A slotted close `mx-icon-button` in a full-screen dialog's header. */
  close?: boolean;
  dir?: 'ltr' | 'rtl';
}>;

export type Dialog = Readonly<{
  /** The host. */
  host: DialogElement;
  /** The native dialog in its shadow tree. */
  dialog: HTMLDialogElement;
  /** The layer around it, whose backdrop is the scrim. */
  layer: HTMLElement;
  /** A button of the page, focused before the dialog opens. */
  opener: HTMLButtonElement;
  headline: HTMLElement | null;
  actions: readonly HTMLElement[];
  icon: HTMLElement | null;
  close: HTMLElement | null;
}>;

/** The element of `host`'s shadow tree that `selector` names. */
export function part(host: Element, selector: string): HTMLElement {
  return host.shadowRoot!.querySelector<HTMLElement>(selector)!;
}

/** The element that has focus, through the shadow roots that hold it. */
export function deepActiveElement(): Element | null {
  let active = document.activeElement;

  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }

  return active;
}

/** The host of the shadow tree that holds focus, or the focused element. */
export function focusedHost(): Element | null {
  const active = deepActiveElement();
  const root = active?.getRootNode();

  return root instanceof ShadowRoot ? root.host : active;
}

export function createTextButton(label: string, slot = 'actions'): HTMLElement {
  const button = document.createElement('mx-button');
  button.slot = slot;
  button.setAttribute('color', 'text');
  button.textContent = label;
  return button;
}

/** A paragraph of `count` sentences. */
export function createParagraph(count: number): HTMLParagraphElement {
  const paragraph = document.createElement('p');
  paragraph.style.margin = '0';
  paragraph.textContent = Array.from(
    { length: count },
    (_, index) => `Sentence ${index + 1} of the dialog's supporting text.`,
  ).join(' ');
  return paragraph;
}

/** A dialog in the page, with a focused opener before it, once its slots have settled. */
export async function createDialog({
  layout,
  headline = 'Discard draft?',
  content = 'Your changes will be lost.',
  actions = ['Cancel', 'Discard'],
  icon = false,
  close = false,
  dir,
}: DialogOptions = {}): Promise<Dialog> {
  const opener = document.createElement('button');
  opener.textContent = 'Open';
  document.body.append(opener);

  const host = document.createElement('mx-dialog');

  if (layout) {
    host.setAttribute('layout', layout);
  }

  if (dir) {
    host.dir = dir;
  }

  let closeButton: HTMLElement | null = null;

  if (close) {
    closeButton = document.createElement('mx-icon-button');
    closeButton.slot = 'close';
    closeButton.setAttribute('aria-label', 'Close');
    closeButton.setAttribute('color', 'standard');
    const glyph = document.createElement('mx-icon');
    glyph.textContent = 'close';
    closeButton.append(glyph);
    host.append(closeButton);
  }

  let iconElement: HTMLElement | null = null;

  if (icon) {
    iconElement = document.createElement('mx-icon');
    iconElement.slot = 'icon';
    iconElement.textContent = 'delete';
    host.append(iconElement);
  }

  let headlineElement: HTMLElement | null = null;

  if (headline != null) {
    headlineElement = document.createElement('h2');
    headlineElement.slot = 'headline';
    headlineElement.textContent = headline;
    host.append(headlineElement);
  }

  host.append(...(Array.isArray(content) ? content : [content]));

  const actionElements = actions.map((label) => createTextButton(label));
  host.append(...actionElements);

  document.body.append(host);
  opener.focus();
  await nextFrame();

  return {
    host,
    dialog: part(host, '.host') as HTMLDialogElement,
    layer: part(host, '.layer'),
    opener,
    headline: headlineElement,
    actions: actionElements,
    icon: iconElement,
    close: closeButton,
  };
}

/** Opens the dialog, and waits for its entry to be laid out. */
export async function open({ host }: Dialog): Promise<void> {
  host.showModal();
  await nextFrame();
}
