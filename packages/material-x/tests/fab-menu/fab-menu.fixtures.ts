import '../../src/fab-menu/fab-menu.ts';
import '../../src/icon/icon.ts';
import { expect, onTestFinished, vi } from 'vitest';
import { page } from 'vitest/browser';
import type FABMenu from '../../src/fab-menu/fab-menu.ts';
import { clickCentre, nextFrame, settleAnimations } from '../browser.ts';

export const LABELS: readonly string[] = ['Edit the page', 'Share', 'Archive'];
export const SIX_LABELS: readonly string[] = [
  ...LABELS,
  'Label',
  'Snooze',
  'Delete',
];

/** A place at the window's bottom right corner, as a page's FAB has. */
export const CORNER = 'position: fixed; right: 16px; bottom: 16px;';

export type FABMenuParts = Readonly<{
  menu: FABMenu;
  /** The FAB's native button, which is the close button of an open FAB menu. */
  fab: HTMLButtonElement;
  /** The slot of the FAB menu's own icon, which is drawn while it is closed. */
  icon: HTMLElement;
  /** The close icon. */
  glyph: SVGElement;
  layer: HTMLElement;
  popover: HTMLElement;
  list: HTMLElement;
  items: readonly HTMLElement[];
  /** Each item's native button, which is its box. */
  buttons: readonly HTMLButtonElement[];
}>;

/** The markup of a FAB menu named `Actions`. */
export function markup(
  attributes = `style="${CORNER}"`,
  labels: readonly string[] = LABELS,
): string {
  return `<mx-fab-menu aria-label="Actions" ${attributes}><mx-icon slot="icon">add</mx-icon>${labels
    .map((label) => `<mx-fab-menu-item>${label}</mx-fab-menu-item>`)
    .join('')}</mx-fab-menu>`;
}

export function partsOf(
  menu: FABMenu,
  items: readonly HTMLElement[] = [
    ...menu.querySelectorAll('mx-fab-menu-item'),
  ],
): FABMenuParts {
  const root = menu.shadowRoot!;

  return {
    menu,
    fab: root.querySelector('mx-fab')!.shadowRoot!.querySelector('button')!,
    icon: root.querySelector<HTMLElement>('.icon')!,
    glyph: root.querySelector<SVGElement>('.glyph')!,
    layer: root.querySelector<HTMLElement>('.layer')!,
    popover: root.querySelector<HTMLElement>('.popover')!,
    list: root.querySelector<HTMLElement>('.items')!,
    items,
    buttons: items.map((item) => item.shadowRoot!.querySelector('button')!),
  };
}

/** Gives the page `html` and returns the parts of its FAB menu. */
export async function render(html: string = markup()): Promise<FABMenuParts> {
  document.body.innerHTML = html;
  await nextFrame();

  return partsOf(document.querySelector('mx-fab-menu')!);
}

/** Whether the popover is open. The state `open` has rows of its own. */
export function isOpen({ popover }: FABMenuParts): boolean {
  return popover.matches(':popover-open');
}

/** Opens the FAB menu by a press on its FAB, and ends its motion. */
export async function open(parts: FABMenuParts): Promise<void> {
  await clickCentre(parts.fab);
  await settleAnimations(parts.menu);
  await nextFrame();
}

/** Ends the motion, after which the layer is hidden if the FAB menu is closed. */
export async function settle({ menu }: FABMenuParts): Promise<void> {
  await settleAnimations(menu);
  await nextFrame();
}

/**
 * Resolves when the press wave of the FAB has gone. The ripple keeps a wave for
 * a least time by a timer, which {@link settle} doesn't end.
 */
export async function whenWaveEnds({ fab }: FABMenuParts): Promise<void> {
  const ripple = fab.querySelector('.ripple')!;

  await vi.waitFor(
    () => {
      expect(ripple.getAnimations({ subtree: true })).toEqual([]);
    },
    { timeout: 10_000 },
  );
}

/** Each running animation of the FAB menu, its FAB and its items. */
function animationsOf({
  menu,
  fab,
  buttons,
}: FABMenuParts): readonly Animation[] {
  return [menu, fab, ...buttons]
    .flatMap((element) =>
      (
        element.shadowRoot ?? (element.getRootNode() as ShadowRoot)
      ).getAnimations(),
    )
    .filter(
      ({ effect }) => effect?.getComputedTiming().iterations !== Infinity,
    );
}

/** Stops the motion that has just started at `time`, in milliseconds. */
export function stopAt(parts: FABMenuParts, time: number): void {
  for (const animation of animationsOf(parts)) {
    animation.pause();
    animation.currentTime = time;
  }
}

/** Lets the motion that {@link stopAt} stopped run on. */
export function resume(parts: FABMenuParts): void {
  for (const animation of animationsOf(parts)) {
    animation.play();
  }
}

const FRAME = 1000 / 60;

/**
 * What `read` gives in each frame of the motion that has just started, at 60
 * frames a second, whatever the machine draws. It leaves the motion stopped at
 * its start.
 */
export function readFrames<T>(
  parts: FABMenuParts,
  read: () => T,
): readonly T[] {
  const animations = animationsOf(parts);
  const end = Math.max(
    0,
    ...animations.map(({ effect }) =>
      Number(effect!.getComputedTiming().endTime),
    ),
  );
  const readings: T[] = [];

  for (const animation of animations) {
    animation.pause();
  }

  for (let time = 0; time < end; time += FRAME) {
    for (const animation of animations) {
      animation.currentTime = time;
    }

    readings.push(read());
  }

  // An animation past its end is in no list, so `resume` wouldn't find it.
  for (const animation of animations) {
    animation.currentTime = 0;
  }

  return readings;
}

/** Gives the window a size for the test. */
export async function setWindow(width: number, height: number): Promise<void> {
  const { innerWidth, innerHeight } = window;
  onTestFinished(async () => {
    await page.viewport(innerWidth, innerHeight);
  });
  await page.viewport(width, height);
  await nextFrame();
}
