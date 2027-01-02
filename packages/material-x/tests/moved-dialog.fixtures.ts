/**
 * Moves and removals of an element with an open modal dialog in its shadow
 * tree, for the rows of `mx-dialog` and `mx-search-view` (#1045).
 */
import { nextFrame, settleAnimations } from './browser.ts';

/** An element of the page that reads its layout when it is disconnected. */
class LayoutReader extends HTMLElement {
  disconnectedCallback(): void {
    this.getBoundingClientRect();
  }
}

customElements.define('test-layout-reader', LayoutReader);

/** An element that does nothing about its open modal dialog when it moves. */
class PlainDialog extends HTMLElement {
  readonly dialog: HTMLDialogElement = document.createElement('dialog');

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(this.dialog);
  }
}

customElements.define('test-plain-dialog', PlainDialog);

function createPlace(): HTMLElement {
  const place = document.createElement('div');
  document.body.append(place);
  return place;
}

/** Puts `host` in a new element of the page, and returns that element. */
function wrap(host: HTMLElement, tag: string): HTMLElement {
  const around = document.createElement(tag);
  host.before(around);
  around.append(host);
  return around;
}

export type Move = Readonly<{
  /** What the page appends to another parent. */
  way: string;
  /** Prepares the closed host, and returns what the page then appends. */
  prepare: (host: HTMLElement) => HTMLElement;
}>;

/** A move in which the dialog's style is read before the host's callbacks. */
export const LAYOUT_READING_MOVE: Move = {
  way: 'with a parent that reads its layout',
  prepare: (host) => wrap(host, 'test-layout-reader'),
};

export const MOVES: readonly Move[] = [
  { way: 'alone', prepare: (host) => host },
  { way: 'with its parent', prepare: (host) => wrap(host, 'div') },
  LAYOUT_READING_MOVE,
];

export type ModalHost = HTMLElement & Readonly<{ showModal: () => void }>;

/** Opens `host`, ends its opening motion, and has the page make the move. */
export async function openAndMove(
  host: ModalHost,
  { prepare }: Move,
): Promise<void> {
  const moved = prepare(host);
  const place = createPlace();
  host.showModal();
  await nextFrame();
  await settleAnimations(host);
  place.append(moved);
}

export function moveBefore(element: HTMLElement): void {
  createPlace().moveBefore(element, null);
}

/** Whether the browser keeps a dialog modal when `moveBefore()` moves its host. */
export function keepsModal(): boolean {
  const plain = document.createElement('test-plain-dialog') as PlainDialog;
  document.body.append(plain);
  plain.dialog.showModal();
  moveBefore(plain);
  const kept = plain.dialog.matches(':modal');
  plain.remove();
  return kept;
}

/**
 * Whether the browser keeps a dialog of a picker's structure shown through a
 * `moveBefore()`: a modal dialog in a popover in a shadow root. Firefox keeps a
 * popover of the page, and not this one.
 */
export function keepsDialogShown(): boolean {
  const host = document.createElement('div');
  const layer = document.createElement('div');
  const dialog = document.createElement('dialog');
  layer.popover = 'manual';
  layer.append(dialog);
  host.attachShadow({ mode: 'open' }).append(layer);
  document.body.append(host);
  layer.showPopover();
  dialog.showModal();
  moveBefore(host);
  const isKept = layer.matches(':popover-open') && dialog.matches(':modal');
  dialog.close();
  host.remove();

  return isKept;
}

/** Whether `dialog` is open, is modal and has a box. */
export function readDialog(dialog: HTMLDialogElement): readonly boolean[] {
  return [
    dialog.open,
    dialog.matches(':modal'),
    dialog.getClientRects().length > 0,
  ];
}

export const OPEN: readonly boolean[] = [true, true, true];
export const CLOSED: readonly boolean[] = [false, false, false];

/** The `cancel` and `close` events of `host`, in the order they fire. */
export function recordClosing(host: HTMLElement): readonly string[] {
  const events: string[] = [];

  for (const type of ['cancel', 'close']) {
    host.addEventListener(type, () => {
      events.push(type);
    });
  }

  return events;
}
