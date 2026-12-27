import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/icon/icon.ts';
import '../../src/tooltip/rich-tooltip.ts';
import '../../src/tooltip/tooltip.ts';
import { commands, server, userEvent } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import { SHIFT_TAB, TAB } from '../focus-indicator.ts';

export type TooltipElement = HTMLElementTagNameMap['mx-tooltip'];
export type RichTooltipElement = HTMLElementTagNameMap['mx-rich-tooltip'];
export type AnyTooltip = TooltipElement | RichTooltipElement;

/** An `mx-icon-button` anchor, as Material's plain tooltip has one. */
export const ICON_BUTTON =
  '<mx-icon-button aria-label="Settings"><mx-icon>settings</mx-icon></mx-icon-button>';

/** A native `<button>` anchor. */
export const NATIVE_BUTTON = '<button>Save</button>';

/** An `mx-button` anchor. */
export const BUTTON = '<mx-button>Share</mx-button>';

/** The time a pointer stays on the anchor before a tooltip shows. */
export const HOVER_DELAY = 250;
/** The time a touch is held before a tooltip shows. */
export const LONG_PRESS = 500;
/** The time after the input has left before a tooltip hides. */
export const HIDE_DELAY = 1500;

/** A plain tooltip around `anchor`, with `text`, appended to `parent`. */
export async function createTooltip(
  anchor: string = ICON_BUTTON,
  text = 'Settings',
  parent: ParentNode = document.body,
): Promise<TooltipElement> {
  const host = document.createElement('mx-tooltip');
  host.innerHTML = `${anchor}<span slot="supporting-text">${text}</span>`;
  parent.append(host);
  await nextFrame();

  return host;
}

export type RichOptions = Readonly<{
  anchor?: string;
  subhead?: string | null;
  text?: string;
  actions?: readonly string[];
  persistent?: boolean;
  dir?: 'ltr' | 'rtl';
}>;

/** A rich tooltip, appended to `parent`. */
export async function createRichTooltip(
  {
    anchor = BUTTON,
    subhead = 'Shared albums',
    text = 'Anyone with the link can add photos.',
    actions = ['Learn more'],
    persistent = false,
    dir,
  }: RichOptions = {},
  parent: ParentNode = document.body,
): Promise<RichTooltipElement> {
  const host = document.createElement('mx-rich-tooltip');
  host.toggleAttribute('persistent', persistent);

  if (dir) {
    host.dir = dir;
  }

  host.innerHTML = [
    anchor,
    subhead === null ? '' : `<span slot="subhead">${subhead}</span>`,
    `<span slot="supporting-text">${text}</span>`,
    ...actions.map(
      (label) => `<mx-button slot="action" color="text">${label}</mx-button>`,
    ),
  ].join('');
  parent.append(host);
  await nextFrame();

  return host;
}

/** The anchor: the first element of the default slot. */
export function anchorOf(host: AnyTooltip): HTMLElement {
  return host.querySelector<HTMLElement>(':scope > :not([slot])')!;
}

/** The popover of `host`'s shadow tree. */
export function popoverOf(host: AnyTooltip): HTMLElement {
  return host.shadowRoot!.querySelector<HTMLElement>('[popover]')!;
}

/** The slotted actions of a rich tooltip. */
export function actionsOf(host: RichTooltipElement): HTMLElement[] {
  return [...host.querySelectorAll<HTMLElement>('[slot="action"]')];
}

/**
 * The box of an element that draws one, or of the native element, `.host`,
 * of a native container whose host is `display: contents`.
 */
export function boxOf(element: Element): DOMRect {
  const rect = element.getBoundingClientRect();

  if (rect.width || rect.height) {
    return rect;
  }

  return element.shadowRoot!.querySelector('.host')!.getBoundingClientRect();
}

/** The centre of `element`'s box, as a viewport point. */
export function centreOf(element: Element): readonly [number, number] {
  const { x, y, width, height } = boxOf(element);

  return [x + width / 2, y + height / 2];
}

/** A real pointer moved onto the centre of `element`. */
export async function hover(element: Element): Promise<void> {
  const [x, y] = centreOf(element);
  await commands.pointerMove(x, y, 1);
}

/** A real pointer moved to the window's bottom-right corner, off every row's elements. */
export async function hoverAway(): Promise<void> {
  await commands.pointerMove(window.innerWidth - 2, window.innerHeight - 2, 1);
}

/** A real click at the centre of `element`. */
export async function click(element: Element): Promise<void> {
  const [x, y] = centreOf(element);
  await commands.pointerPress(x, y);
  await commands.pointerRelease();
  await nextFrame();
}

/** A `pointerType: 'touch'` pointer event of `type` at `target`. */
export function dispatchTouch(
  target: Element,
  type: 'pointerdown' | 'pointerup',
): void {
  target.dispatchEvent(
    new PointerEvent(type, {
      pointerType: 'touch',
      bubbles: true,
      composed: true,
    }),
  );
}

/**
 * A cancelable `touchend` at `target`, as a touch's release dispatches it.
 * A plain `Event`, because Firefox and WebKit on the desktop have no
 * `TouchEvent` constructor. Returns whether its default was prevented.
 */
export function dispatchTouchEnd(target: Element): boolean {
  const event = new Event('touchend', {
    bubbles: true,
    cancelable: true,
    composed: true,
  });
  target.dispatchEvent(event);

  return event.defaultPrevented;
}

/** A page button before `element`, focused, then a real Tab. */
export async function tabOnto(element: Element): Promise<HTMLButtonElement> {
  const before = document.createElement('button');
  before.textContent = 'Before';
  element.before(before);
  before.focus();
  await userEvent.keyboard(TAB);

  return before;
}

/** A real Tab, or Shift+Tab. */
export async function tab(backward = false): Promise<void> {
  await userEvent.keyboard(backward ? SHIFT_TAB : TAB);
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

/**
 * Resolves at the popover's `toggle` to closed, a queued task, after the
 * tooltip's own listener, which fires `close` from it.
 */
export async function whenToggledClosed(host: AnyTooltip): Promise<void> {
  await new Promise<void>((resolve) => {
    const popover = popoverOf(host);
    const onToggle = ({ newState }: ToggleEvent) => {
      if (newState === 'closed') {
        popover.removeEventListener('toggle', onToggle);
        resolve();
      }
    };
    popover.addEventListener('toggle', onToggle);
  });
}

/**
 * Resolves after every `toggle` that was queued before the call has fired,
 * and after a timer's task that was due by then. A row that counts `close`
 * reads the count here, whether it expects a `close` or none.
 *
 * A popover of its own marks the place in the queue, because `toggle` events
 * fire in the order in which they were queued, and an animation frame can come
 * before them. The popover is `manual`, so showing it closes no tooltip. The
 * timers must be real.
 */
export async function queuedTogglesFired(): Promise<void> {
  const marker = document.createElement('div');
  marker.popover = 'manual';
  document.body.append(marker);
  await new Promise<void>((resolve) => {
    marker.addEventListener('toggle', () => resolve(), { once: true });
    marker.showPopover();
  });
  marker.remove();
  await new Promise<void>((resolve) => {
    setTimeout(resolve);
  });
}

/** Waits a frame and a task. */
export async function frameAndTask(): Promise<void> {
  await nextFrame();
  await new Promise<void>((resolve) => {
    setTimeout(resolve);
  });
}

/**
 * Counts the window's `error` events until `signal` aborts, and keeps them
 * from the test runner, so a row reports them itself.
 */
export function countErrors(signal: AbortSignal): { count: number } {
  const counter = { count: 0 };
  window.addEventListener(
    'error',
    (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      counter.count += 1;
    },
    { capture: true, signal },
  );

  return counter;
}

/** A tooltip of `tag` with a text, around the native `<button>` `anchor`. */
function tooltipAround(tag: string, anchor: string): string {
  return `<${tag}>${anchor}<span slot="supporting-text">Text</span></${tag}>`;
}

/**
 * A tooltip of `tag` around a `<button>` that opens an `mx-menu`. The row
 * imports the menu's modules.
 */
export async function createMenuAnchor(
  tag: 'mx-tooltip' | 'mx-rich-tooltip',
): Promise<Readonly<{ host: AnyTooltip; menu: HTMLElement }>> {
  document.body.innerHTML = `${tooltipAround(
    tag,
    '<button popovertarget="menu">More</button>',
  )}<mx-menu id="menu" aria-label="More"><mx-menu-item>One</mx-menu-item></mx-menu>`;
  await nextFrame();

  return {
    host: document.querySelector(tag)!,
    menu: document.querySelector<HTMLElement>('#menu')!,
  };
}

/**
 * A popover whose `autofocus` element is the anchor of a tooltip of `tag`,
 * and the `<button>` that opens it.
 */
export async function createAutofocusAnchor(
  tag: 'mx-tooltip' | 'mx-rich-tooltip',
): Promise<Readonly<{ host: AnyTooltip; opener: HTMLElement }>> {
  document.body.innerHTML = `<button popovertarget="outer">Open</button><div id="outer" popover>${tooltipAround(
    tag,
    '<button autofocus>Save</button>',
  )}</div>`;
  await nextFrame();

  return {
    host: document.querySelector(tag)!,
    opener: document.querySelector<HTMLElement>('button')!,
  };
}

/** Counts the host's `close` events. */
export function countCloses(host: AnyTooltip): { count: number } {
  const counter = { count: 0 };
  host.addEventListener('close', () => {
    counter.count += 1;
  });

  return counter;
}

/**
 * Firefox places a popover by the direction of its parent, the tooltip's
 * host, where the window's applies: Mozilla's bug 2019601, a limit of
 * `repo:RD-155` property 12. A right-to-left part of a left-to-right page
 * misplaces every tooltip there, so T6's and T7's placement rows there are
 * expected to fail in Firefox, and fail once Firefox places them right.
 */
export function isMisplacedByFirefox(dir: 'ltr' | 'rtl'): boolean {
  return dir === 'rtl' && server.browser === 'firefox';
}
