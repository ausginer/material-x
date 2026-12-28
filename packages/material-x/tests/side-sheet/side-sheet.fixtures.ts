import '../../src/button/icon-button.ts';
import '../../src/icon/icon.ts';
import '../../src/side-sheet/side-sheet.ts';
import { expect, onTestFinished } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { capture, nextFrame, srgb } from '../browser.ts';
import { TAB } from '../focus-indicator.ts';

export type SheetElement = HTMLElementTagNameMap['mx-side-sheet'];

/** How the page lays out its body and the sheet. */
export type Layout = 'flex' | 'grid' | 'sticky';

export type SheetOptions = Readonly<{
  detached?: boolean;
  divider?: boolean;
  /** Slots a back button, a headline or a close button. */
  back?: boolean;
  headline?: boolean;
  close?: boolean;
  /** The labels of the slotted buttons. */
  actions?: readonly string[];
  /** The content, in place of a button and a block. */
  content?: readonly HTMLElement[];
  /** The height of the block after the slotted button. */
  blockSize?: number;
  /** `--md-side-sheet-container-width`. */
  width?: number;
  dir?: 'ltr' | 'rtl';
  layout?: Layout;
  /** The layout's `gap`. */
  gap?: number;
}>;

export type Sheet = Readonly<{
  /** The host. */
  host: SheetElement;
  /** The popover of the shadow tree around the dialog. */
  layer: HTMLElement;
  /** The native dialog. */
  dialog: HTMLDialogElement;
  /** The scroller around the default slot. */
  content: HTMLElement;
  /** The slot of the buttons at the sheet's end. */
  actions: HTMLElement;
  /** The page's box around its body and the sheet. */
  row: HTMLElement;
  /** The page's body, before the sheet. */
  body: HTMLElement;
  /** The first element of the default slot. */
  first: HTMLElement;
  /** A button of the page's body, focused before the sheet opens. */
  opener: HTMLButtonElement;
  /** The host's own `cancel` and `close`, in the order they fire. */
  events: string[];
}>;

export const VARIANTS = [
  ['modal', true],
  ['standard', false],
] as const;

export const WINDOW = { width: 1000, height: 600 } as const;
/** The sheet's default width. */
export const WIDTH = 256;
/** The height of a block that no sheet holds. */
export const LONG = 2000;

const LAYOUTS: Readonly<Record<Layout, string>> = {
  flex: 'display: flex; block-size: 600px;',
  grid: 'display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr) auto; block-size: 600px;',
  sticky: 'display: flex; align-items: flex-start;',
};

/** The element that has focus, through the shadow roots that hold it. */
export function deepActiveElement(): Element | null {
  let active = document.activeElement;

  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }

  return active;
}

export function createButton(label: string, slot = ''): HTMLButtonElement {
  const button = document.createElement('button');
  button.textContent = label;
  button.slot = slot;

  return button;
}

/** An icon button, whose icon is a 24px box. */
export function createIconButton(label: string, slot: string): HTMLElement {
  const button = document.createElement('mx-icon-button');
  const icon = document.createElement('mx-icon');
  icon.textContent = slot;
  button.slot = slot;
  button.setAttribute('color', 'standard');
  button.setAttribute('aria-label', label);
  button.append(icon);

  return button;
}

/** A text taller than any sheet, in which nothing takes focus. */
export function createLongText(): HTMLElement {
  const text = document.createElement('div');
  text.textContent = 'Terms';
  text.style.blockSize = `${LONG}px`;

  return text;
}

function createBlock(blockSize: number): HTMLElement {
  const block = document.createElement('div');
  block.style.blockSize = `${blockSize}px`;

  return block;
}

/** A closed sheet after the page's body, whose button has focus. */
export async function createSheet({
  detached = false,
  divider = false,
  back = false,
  headline = true,
  close = true,
  actions = [],
  blockSize = 100,
  content = [createButton('First'), createBlock(blockSize)],
  width,
  dir = 'ltr',
  layout = 'flex',
  gap = 0,
}: SheetOptions = {}): Promise<Sheet> {
  await page.viewport(WINDOW.width, WINDOW.height);
  document.body.style.margin = '0';
  document.body.style.padding = '0';
  onTestFinished(() => {
    document.body.removeAttribute('style');
  });

  const opener = createButton('Open');
  const body = document.createElement('main');
  body.style.cssText =
    'flex: 1; min-inline-size: 0; overflow: auto; block-size: 100%;';
  body.append(opener);

  const host = document.createElement('mx-side-sheet');
  host.toggleAttribute('detached', detached);
  host.toggleAttribute('divider', divider);

  if (width) {
    host.style.setProperty('--md-side-sheet-container-width', `${width}px`);
  }

  if (back) {
    host.append(createIconButton('Back', 'back'));
  }

  if (headline) {
    const heading = document.createElement('h2');
    heading.slot = 'headline';
    heading.textContent = 'Filters';
    host.append(heading);
  }

  if (close) {
    host.append(createIconButton('Close', 'close'));
  }

  host.append(
    ...content,
    ...actions.map((label) => createButton(label, 'actions')),
  );

  const row = document.createElement('div');
  row.dir = dir;
  row.style.cssText = LAYOUTS[layout];
  row.style.gap = `${gap}px`;
  row.append(body);

  if (layout === 'sticky') {
    // The document scrolls, and the sheet stays in the window.
    body.style.cssText = `flex: 1; min-inline-size: 0; block-size: ${LONG}px;`;
    const column = document.createElement('div');
    column.style.cssText =
      'position: sticky; inset-block-start: 0; display: flex; block-size: 100vh;';
    column.append(host);
    row.append(column);
  } else {
    row.append(host);
  }

  const events: string[] = [];

  for (const type of ['cancel', 'close']) {
    host.addEventListener(type, ({ target }) => {
      if (target === host) {
        events.push(type);
      }
    });
  }

  document.body.append(row);
  opener.focus();
  await nextFrame();

  const root = host.shadowRoot!;

  return {
    host,
    layer: root.querySelector<HTMLElement>('.layer')!,
    dialog: root.querySelector<HTMLDialogElement>('.host')!,
    content: root.querySelector<HTMLElement>('.content')!,
    actions: root.querySelector<HTMLElement>('.actions')!,
    row,
    body,
    first: content[0]!,
    opener,
    events,
  };
}

/** The sheet's running animations, its scrim's included. */
export function animations({ layer }: Sheet): Animation[] {
  return layer.getAnimations({ subtree: true }).filter(
    // The page's elements in the sheet have their own.
    ({ effect }) =>
      (effect as KeyframeEffect).target!.getRootNode() === layer.getRootNode(),
  );
}

/** Ends the sheet's running motion, and lets a closing end. */
export async function finish(sheet: Sheet): Promise<void> {
  for (const animation of animations(sheet)) {
    animation.finish();
  }

  await nextFrame();
}

/** Calls the method that opens the variant. */
export function start({ host }: Pick<Sheet, 'host'>, modal: boolean): void {
  if (modal) {
    host.showModal();
  } else {
    host.show();
  }
}

/** Opens the sheet, and ends its opening's motion. */
export async function open(sheet: Sheet, modal: boolean): Promise<void> {
  start(sheet, modal);
  await finish(sheet);
}

/** Pauses the sheet's motion at `time`. */
export function pauseAt(sheet: Sheet, time: number): void {
  for (const animation of animations(sheet)) {
    animation.pause();
    animation.currentTime = time;
  }
}

/** Resolves once the closing has begun, with its motion paused at `time`. */
export async function closingAt(sheet: Sheet, time: number): Promise<void> {
  await expect.poll(() => sheet.dialog.inert).toBe(true);
  pauseAt(sheet, time);
}

export function boxOf({ dialog }: Sheet): DOMRect {
  return dialog.getBoundingClientRect();
}

export function hasBox({ dialog }: Sheet): boolean {
  return dialog.getClientRects().length > 0;
}

/** The color drawn at the center of `element`'s place, whatever covers it. */
export async function drawnAt(
  element: HTMLElement,
): Promise<readonly number[]> {
  const { data, width, height } = await capture(element);
  const index = (Math.floor(height / 2) * width + Math.floor(width / 2)) * 4;

  return [...data.subarray(index, index + 3)];
}

/** An element's fill, as {@link drawnAt} gives a color. */
export function fillOf(element: Element): readonly number[] {
  return srgb(getComputedStyle(element).backgroundColor).slice(0, 3);
}

/** The style of a square in the place of the open sheet's content. */
export function square(color: string): string {
  return `position: fixed; inset: auto 60px 60px auto; box-sizing: border-box; inline-size: 40px; block-size: 40px; margin: 0; border: 0; padding: 0; border-radius: 0; background: ${color};`;
}

/** A page button at {@link square}'s place, over other content of the page. */
export function createCover(): HTMLButtonElement {
  const cover = document.createElement('button');
  cover.style.cssText = `${square('rgb(255 0 0)')} z-index: 10;`;
  document.body.append(cover);

  return cover;
}

/** The stops of Tab from `from` on, the sheet's and the first one after it. */
export async function stopsFrom(
  sheet: Sheet,
  from: HTMLElement,
  count: number,
): Promise<ReadonlyArray<Element | null>> {
  const stops: Array<Element | null> = [];
  from.focus();

  for (let index = 0; index < count; index += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one key press at a time
    await userEvent.keyboard(TAB);
    const active = deepActiveElement();
    const root = active?.getRootNode();
    stops.push(
      root instanceof ShadowRoot && root !== sheet.host.shadowRoot
        ? root.host
        : active,
    );
  }

  return stops;
}

/** Whether the browser makes a plain scroller of the page a Tab stop. */
export async function stopsAtScroller(): Promise<boolean> {
  const before = createButton('Before');
  const scroller = document.createElement('div');
  scroller.style.cssText = 'overflow: auto; block-size: 100px;';
  scroller.append(createLongText());
  document.body.append(before, scroller);
  before.focus();
  await userEvent.keyboard(TAB);
  const stops = deepActiveElement() === scroller;
  before.remove();
  scroller.remove();

  return stops;
}
