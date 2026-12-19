/**
 * The page's side of a menu that a package element opens, as the documentation
 * of `mx-menu`, `mx-assist-chip` and `mx-split-button` shows it, and the real
 * presses that the rows of each element share.
 */
import { commands, userEvent } from 'vitest/browser';
import { nextFrame } from '../browser.ts';

/**
 * The style of an opener's container that keeps it away from the menu's place
 * in the flow, where a menu without an anchor opens in Firefox and WebKit.
 */
export const AWAY = 'position: absolute; top: 100px; left: 200px';

/** The page's rule that anchors `#menu` on the part `impl` of `#opener`. */
export const ANCHOR_RULE = `<style>
  #opener::part(impl) { anchor-name: --opener; }
  #menu { position-anchor: --opener; }
</style>`;

/** The menu that the rows open. */
export const MENU = `<mx-menu id="menu" aria-label="Menu">
  <mx-menu-item>One</mx-menu-item>
  <mx-menu-item>Two</mx-menu-item>
</mx-menu>`;

/**
 * Adds the documented listeners that open and close `menu` from `opener` at
 * its event `action`.
 */
export function addMenuListeners(
  opener: HTMLElement,
  menu: HTMLElement,
  action: 'click' | 'secondaryaction',
): void {
  let wasOpen = false;
  const noteOpen = () => {
    wasOpen = isOpen(menu);
  };

  for (const type of ['pointerdown', 'keydown']) {
    opener.addEventListener(type, noteOpen);
  }

  opener.addEventListener(action, () => {
    if (!wasOpen) {
      menu.togglePopover({ source: opener });
    }
    wasOpen = false;
  });
}

export function isOpen(menu: HTMLElement): boolean {
  return menu.matches(':popover-open');
}

/**
 * Resolves a frame and a task later. The menu closes in a task after Tab moves
 * focus out of it.
 */
export async function frameAndTask(): Promise<void> {
  await nextFrame();
  await new Promise<void>((resolve) => {
    setTimeout(resolve);
  });
}

async function pressCentre(element: Element): Promise<void> {
  const { left, top, width, height } = element.getBoundingClientRect();
  await commands.pointerPress(left + width / 2, top + height / 2);
}

/** Presses and releases the pointer at the centre of `element`. */
export async function press(element: Element): Promise<void> {
  await pressCentre(element);
  await commands.pointerRelease();
  await frameAndTask();
}

/**
 * Presses Enter on `element` with focus. A press gives a button no focus in
 * Safari, and then the menu has no focus to return.
 */
export async function pressEnter(element: HTMLElement): Promise<void> {
  element.focus();
  await userEvent.keyboard('{Enter}');
  await frameAndTask();
}

/** Begins a press on `element` and ends it away from it and from the menu. */
export async function pressAndLeave(element: Element): Promise<void> {
  await pressCentre(element);
  await commands.pointerMove(900, 600, 4);
  await commands.pointerRelease();
  await frameAndTask();
}

/** Whether the menu is open after each of `count` runs of `activate`. */
async function openAfterEach(
  menu: HTMLElement,
  count: number,
  activate: () => Promise<void>,
): Promise<readonly boolean[]> {
  const states: boolean[] = [];

  for (let index = 0; index < count; index++) {
    // oxlint-disable-next-line no-await-in-loop -- each activation follows the last
    await activate();
    states.push(isOpen(menu));
  }

  return states;
}

/** Whether the menu is open after each of `count` presses on `element`. */
export async function openAfterPresses(
  element: Element,
  menu: HTMLElement,
  count: number,
): Promise<readonly boolean[]> {
  return await openAfterEach(menu, count, async () => {
    await press(element);
  });
}

/**
 * Whether the menu is open after each of `count` calls of `click()` on
 * `button`, which come with no pointer and no key.
 */
export async function openAfterClicks(
  button: HTMLElement,
  menu: HTMLElement,
  count: number,
): Promise<readonly boolean[]> {
  return await openAfterEach(menu, count, async () => {
    button.click();
    await frameAndTask();
  });
}

/** The rounded place of the menu's top inline-start corner in left-to-right text. */
export function cornerOf(
  menu: Element,
): Readonly<{ top: number; left: number }> {
  const { top, left } = menu.getBoundingClientRect();

  return { top: Math.round(top), left: Math.round(left) };
}

/** The rounded place of the bottom inline-start corner of `part`. */
export function lowerCornerOf(
  part: Element,
): Readonly<{ top: number; left: number }> {
  const { bottom, left } = part.getBoundingClientRect();

  return { top: Math.round(bottom), left: Math.round(left) };
}
