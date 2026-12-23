import '../../src/bottom-sheet/bottom-sheet.ts';
import { expect } from 'vitest';
import { page } from 'vitest/browser';
import { capture, nextFrame, srgb } from '../browser.ts';

export type SheetElement = HTMLElementTagNameMap['mx-bottom-sheet'];

export type SheetOptions = Readonly<{
  /** Draws the drag handle. */
  handle?: boolean;
  /** The height of the slotted block after the slotted button. */
  blockSize?: number;
  /** The slotted elements, in place of the button and the block. */
  content?: readonly HTMLElement[];
  dir?: 'ltr' | 'rtl';
}>;

export type Sheet = Readonly<{
  /** The host. */
  host: SheetElement;
  /** The popover of the shadow tree around the dialog. */
  layer: HTMLElement;
  /** The native dialog. */
  dialog: HTMLDialogElement;
  handle: HTMLButtonElement;
  /** The scroller around the slot. */
  content: HTMLElement;
  /** The first slotted element, a button unless `content` is given. */
  first: HTMLElement;
  /** A button of the page, focused before the sheet opens. */
  opener: HTMLButtonElement;
  /** The host's `cancel`, `close` and `change`, in the order they fire. */
  events: string[];
}>;

export const VARIANTS = [
  ['modal', true],
  ['standard', false],
] as const;

/** The height of a block that no height of the sheet holds. */
export const LONG = 2000;

/** The window that the rows use, in which the sheet has the heights below. */
export const WINDOW = { width: 412, height: 800 } as const;
export const COLLAPSED = 400;
export const EXPANDED = 728;

/** The element that has focus, through the shadow roots that hold it. */
export function deepActiveElement(): Element | null {
  let active = document.activeElement;

  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }

  return active;
}

/** A text taller than any height of the sheet, in which nothing takes focus. */
export function createLongText(): HTMLElement {
  const text = document.createElement('div');
  text.textContent = 'Terms';
  text.style.blockSize = `${LONG}px`;

  return text;
}

/** A closed sheet in a window of 412px by 800px, after a focused button. */
export async function createSheet({
  handle = true,
  blockSize = LONG,
  content,
  dir,
}: SheetOptions = {}): Promise<Sheet> {
  await page.viewport(WINDOW.width, WINDOW.height);
  const opener = document.createElement('button');
  opener.textContent = 'Open';

  const host = document.createElement('mx-bottom-sheet');
  host.setAttribute('aria-label', 'Share');
  host.setAttribute('handlelabel', 'Resize');
  host.toggleAttribute('handle', handle);

  if (dir) {
    host.dir = dir;
  }

  if (content) {
    host.append(...content);
  } else {
    const button = document.createElement('button');
    button.textContent = 'First';
    button.style.cssText = 'display: block; block-size: 24px;';
    const block = document.createElement('div');
    block.style.blockSize = `${blockSize}px`;
    host.append(button, block);
  }

  const events: string[] = [];

  for (const type of ['cancel', 'close', 'change']) {
    host.addEventListener(type, () => {
      events.push(type);
    });
  }

  document.body.append(opener, host);
  opener.focus();
  await nextFrame();

  const root = host.shadowRoot!;

  return {
    host,
    layer: root.querySelector<HTMLElement>('.layer')!,
    dialog: root.querySelector<HTMLDialogElement>('.host')!,
    handle: root.querySelector<HTMLButtonElement>('.handle')!,
    content: root.querySelector<HTMLElement>('.content')!,
    first: host.firstElementChild as HTMLElement,
    opener,
    events,
  };
}

/** The sheet's running animations, its scrim's included. */
export function animations({ layer }: Sheet): Animation[] {
  return layer.getAnimations({ subtree: true });
}

/** Ends the sheet's running motion, and lets a closing end. */
export async function finish(sheet: Sheet): Promise<void> {
  for (const animation of animations(sheet)) {
    animation.finish();
  }

  await nextFrame();
}

/** Opens the sheet, and ends its opening's motion. */
export async function open(
  sheet: Sheet,
  modal: boolean,
  expanded = false,
): Promise<void> {
  if (expanded) {
    sheet.host.expanded = true;
  }

  if (modal) {
    sheet.host.showModal();
  } else {
    sheet.host.show();
  }

  await finish(sheet);
}

/** Resolves once the closing has begun, with its motion paused at `time`. */
export async function closingAt(sheet: Sheet, time: number): Promise<void> {
  await expect.poll(() => sheet.dialog.inert).toBe(true);

  for (const animation of animations(sheet)) {
    animation.pause();
    animation.currentTime = time;
  }
}

export function boxOf({ dialog }: Sheet): DOMRect {
  return dialog.getBoundingClientRect();
}

export function hasBox({ dialog }: Sheet): boolean {
  return dialog.getClientRects().length > 0;
}

/** The colour drawn at the centre of `element`'s place, whatever covers it. */
export async function drawnAt(
  element: HTMLElement,
): Promise<readonly number[]> {
  const { data, width, height } = await capture(element);
  const start = (Math.floor(height / 2) * width + Math.floor(width / 2)) * 4;

  return [...data.subarray(start, start + 3)];
}

/** An element's fill, as {@link drawnAt} gives a colour. */
export function fillOf(element: Element): readonly number[] {
  return srgb(getComputedStyle(element).backgroundColor).slice(0, 3);
}

/** A page button at the window's bottom, over other content of the page. */
export function createCover(): HTMLButtonElement {
  const cover = document.createElement('button');
  cover.style.cssText = `${square('rgb(255 0 0)')} z-index: 10;`;
  document.body.append(cover);

  return cover;
}

/** The style of a square at {@link createCover}'s place. */
export function square(color: string): string {
  return `position: fixed; inset: auto 60px 60px auto; box-sizing: border-box; width: 40px; height: 40px; margin: 0; border: 0; padding: 0; border-radius: 0; background: ${color};`;
}
