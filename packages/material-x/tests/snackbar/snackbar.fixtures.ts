import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/icon/icon.ts';
import '../../src/snackbar/snackbar.ts';
import { nextFrame } from '../browser.ts';

export type SnackbarElement = HTMLElementTagNameMap['mx-snackbar'];

export type SnackbarOptions = Readonly<{
  layout?: 'stretch';
  /** The supporting text. */
  text?: string;
  /** The label of a slotted text button, or none. */
  action?: string | null;
  /** A slotted close `mx-icon-button`. */
  close?: boolean;
  timeout?: number;
  dir?: 'ltr' | 'rtl';
}>;

export type Snackbar = Readonly<{
  /** The host. */
  host: SnackbarElement;
  /** The container, the manual popover in its shadow tree. */
  container: HTMLElement;
  /** A button of the page before the snackbar, focused once it is created. */
  opener: HTMLButtonElement;
  /** A button of the page after the snackbar. */
  after: HTMLButtonElement;
  action: HTMLElement | null;
  close: HTMLElement | null;
}>;

/** The element of `host`'s shadow tree that `selector` names. */
export function part(host: Element, selector: string): HTMLElement {
  return host.shadowRoot!.querySelector<HTMLElement>(selector)!;
}

/** The host of the shadow tree that holds focus, or the focused element. */
export function focusedHost(): Element | null {
  let active = document.activeElement;

  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }

  const root = active?.getRootNode();

  return root instanceof ShadowRoot ? root.host : active;
}

export const SHORT_TEXT = 'Photo archived';

export const TWO_LINES_TEXT =
  'Your photo has been archived, and it is in the album that you share with your team';

export function createTextButton(label: string): HTMLElement {
  const button = document.createElement('mx-button');
  button.slot = 'action';
  button.setAttribute('color', 'text');
  button.textContent = label;
  return button;
}

export function createCloseButton(): HTMLElement {
  const button = document.createElement('mx-icon-button');
  button.slot = 'close';
  button.setAttribute('aria-label', 'Close');
  button.setAttribute('color', 'standard');
  const icon = document.createElement('mx-icon');
  icon.textContent = 'close';
  button.append(icon);
  return button;
}

/**
 * A snackbar in the page, between two buttons of the page, with the first
 * focused, once its slots have settled.
 */
export async function createSnackbar({
  layout,
  text = SHORT_TEXT,
  action = 'Undo',
  close = false,
  timeout,
  dir,
}: SnackbarOptions = {}): Promise<Snackbar> {
  const opener = document.createElement('button');
  opener.textContent = 'Archive';
  const after = document.createElement('button');
  after.textContent = 'Next';

  const host = document.createElement('mx-snackbar');

  if (layout) {
    host.setAttribute('layout', layout);
  }

  if (timeout != null) {
    host.setAttribute('timeout', String(timeout));
  }

  if (dir) {
    host.dir = dir;
  }

  host.append(text);

  const actionElement = action == null ? null : createTextButton(action);
  const closeElement = close ? createCloseButton() : null;

  for (const element of [actionElement, closeElement]) {
    if (element) {
      host.append(element);
    }
  }

  document.body.append(opener, host, after);
  opener.focus();
  await nextFrame();

  return {
    host,
    container: part(host, '.host'),
    opener,
    after,
    action: actionElement,
    close: closeElement,
  };
}

/** Opens the snackbar, and waits for its entry to be laid out. */
export async function open({ host }: Snackbar): Promise<void> {
  host.show();
  await nextFrame();
}

/** Opens the snackbar, and waits until its entry has ended. */
export async function openSettled(snackbar: Snackbar): Promise<void> {
  await open(snackbar);
  await Promise.all(
    snackbar.host
      .shadowRoot!.getAnimations()
      .map(async (animation) => await animation.finished),
  );
}

/** The host's `close` events, counted. */
export function countCloses({ host }: Snackbar): { count: number } {
  const closes = { count: 0 };
  host.addEventListener('close', () => {
    closes.count += 1;
  });
  return closes;
}
