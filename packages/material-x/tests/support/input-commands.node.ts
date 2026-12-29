/**
 * Real input that `userEvent` can't express: a pointer press held across an
 * observation, a move while it is held, and the repeats of a held key across an
 * observation. Also the reduced-motion
 * emulation, which only Playwright performs. Node side; `tests/support/browser-commands.ts` declares these
 * for the browser.
 *
 * Each command runs on the provider that runs the test: Playwright's mouse for
 * Chromium, Firefox and WebKit, and WebDriver actions for Safari. Coordinates
 * are the viewport's CSS pixels.
 */
import { setTimeout as sleep } from 'node:timers/promises';
import { defineBrowserCommand } from '@vitest/browser';
import type { BrowserCommand } from 'vitest/node';

interface Mouse {
  move(
    x: number,
    y: number,
    options?: Readonly<{ steps: number }>,
  ): Promise<void>;
  down(options: Readonly<{ button: Button }>): Promise<void>;
  up(options: Readonly<{ button: Button }>): Promise<void>;
  wheel(deltaX: number, deltaY: number): Promise<void>;
}

interface Keyboard {
  down(key: string): Promise<void>;
  up(key: string): Promise<void>;
}

interface ActionChain {
  move(
    params: Readonly<{
      x: number;
      y: number;
      origin: 'viewport';
      duration: number;
    }>,
  ): ActionChain;
  down(params: Readonly<{ button: number }>): ActionChain;
  up(params: Readonly<{ button: number }>): ActionChain;
  perform(skipRelease?: boolean): Promise<void>;
}

interface CdpSession {
  send(method: string, params?: unknown): Promise<unknown>;
}

interface Page {
  readonly mouse: Mouse;
  readonly keyboard: Keyboard;
  emulateMedia(options: Readonly<Record<string, string>>): Promise<void>;
  context(): { newCDPSession(page: Page): Promise<CdpSession> };
}

type Button = 'left' | 'right';

type Context = Readonly<{
  provider: Readonly<{ name: string }>;
  page: Page;
  browser: Readonly<{
    action(
      type: 'pointer',
      params: Readonly<{
        id: string;
        parameters: Readonly<{ pointerType: 'mouse' }>;
      }>,
    ): ActionChain;
  }>;
}>;

/** The buttons as WebDriver numbers them. */
const BUTTONS: Readonly<Record<Button, number>> = { left: 0, right: 2 };

/*
 * One WebDriver pointer under a fixed id, and `perform(true)` doesn't release
 * it, so a press lasts from `pointerPress` to `pointerRelease`, as Playwright's
 * mouse does.
 */
const POINTER = {
  id: 'material-x-pointer',
  parameters: { pointerType: 'mouse' },
} as const;

const sessions = new WeakMap<Page, Promise<CdpSession>>();

/** One session for a page, because a finger is down across calls. */
function openSession(page: Page): Promise<CdpSession> {
  let session = sessions.get(page);

  if (!session) {
    session = page.context().newCDPSession(page);
    sessions.set(page, session);
  }

  return session;
}

export const inputBrowserCommands: Readonly<
  Record<string, BrowserCommand<any[]>>
> = {
  pointerPress: defineBrowserCommand<[number, number, Button?]>(
    async (context, x, y, button = 'left'): Promise<void> => {
      const { provider, page, browser } = context as unknown as Context;

      if (provider.name === 'playwright') {
        await page.mouse.move(x, y);
        await page.mouse.down({ button });
        return;
      }

      await browser
        .action('pointer', POINTER)
        .move({ x, y, origin: 'viewport', duration: 0 })
        .down({ button: BUTTONS[button] })
        .perform(true);
    },
  ),
  pointerMove: defineBrowserCommand<[number, number, number]>(
    async (context, x, y, steps): Promise<void> => {
      const { provider, page, browser } = context as unknown as Context;

      if (provider.name === 'playwright') {
        await page.mouse.move(x, y, { steps });
        return;
      }

      await browser
        .action('pointer', POINTER)
        .move({ x, y, origin: 'viewport', duration: steps * 16 })
        .perform(true);
    },
  ),
  emulateReducedMotion: defineBrowserCommand<[boolean]>(
    async (context, reduced): Promise<void> => {
      const { provider, page } = context as unknown as Context;

      if (provider.name !== 'playwright') {
        throw new Error('emulateReducedMotion needs Playwright');
      }

      // Explicit, because `null` leaves the emulation in place in WebKit.
      await page.emulateMedia({
        reducedMotion: reduced ? 'reduce' : 'no-preference',
      });
    },
  ),
  emulateForcedColors: defineBrowserCommand<[boolean]>(
    async (context, forced): Promise<void> => {
      const { provider, page } = context as unknown as Context;

      if (provider.name !== 'playwright') {
        throw new Error('emulateForcedColors needs Playwright');
      }

      await page.emulateMedia({ forcedColors: forced ? 'active' : 'none' });
    },
  ),
  keyPress: defineBrowserCommand<[string]>(
    async (context, key): Promise<void> => {
      const { provider, page } = context as unknown as Context;

      if (provider.name !== 'playwright') {
        throw new Error('keyPress needs Playwright');
      }

      await page.keyboard.down(key);
    },
  ),
  keyRelease: defineBrowserCommand<[string]>(
    async (context, key): Promise<void> => {
      const { provider, page } = context as unknown as Context;

      if (provider.name !== 'playwright') {
        throw new Error('keyRelease needs Playwright');
      }

      await page.keyboard.up(key);
    },
  ),
  // `Input.dispatchTouchEvent` goes through Chromium's own gesture recognition,
  // so a pan scrolls the page and cancels the pointer, as a finger's does.
  touch: defineBrowserCommand<
    [
      'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
      ...Array<readonly [number, number, id?: number]>,
    ]
  >(async (context, type, ...points): Promise<void> => {
    const { provider, page } = context as unknown as Context;

    if (provider.name !== 'playwright') {
      throw new Error('touch needs Playwright');
    }

    await (
      await openSession(page)
    ).send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([x, y, id], index) => ({
        x,
        y,
        id: id ?? index,
      })),
    });
  }),
  swipe: defineBrowserCommand<
    [readonly [number, number], readonly [number, number], number]
  >(async (context, from, to, duration): Promise<void> => {
    const { provider, page } = context as unknown as Context;

    if (provider.name !== 'playwright') {
      throw new Error('swipe needs Playwright');
    }

    const session = await openSession(page);
    const steps = Math.ceil(duration / 8);
    const start = Date.now();

    for (let step = 0; step <= steps; step += 1) {
      // oxlint-disable-next-line no-await-in-loop -- each point follows the last
      await sleep(Math.max(0, start + step * 8 - Date.now()));
      const [x, y] = [0, 1].map(
        (axis) => from[axis]! + ((to[axis]! - from[axis]!) * step) / steps,
      );
      // oxlint-disable-next-line no-await-in-loop -- each point follows the last
      await session.send('Input.dispatchTouchEvent', {
        type: step ? 'touchMove' : 'touchStart',
        touchPoints: [{ x, y, id: 0 }],
        // The speed of the fling is by these times, whatever the delay.
        timestamp: (start + step * 8) / 1000,
      });
    }

    await session.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
      timestamp: (start + steps * 8) / 1000,
    });
  }),
  wheel: defineBrowserCommand<[number, number, number, number?, number?]>(
    async (context, x, y, deltaY, count = 1, gap = 0): Promise<void> => {
      const { provider, page } = context as unknown as Context;

      if (provider.name !== 'playwright') {
        throw new Error('wheel needs Playwright');
      }

      await page.mouse.move(x, y);

      for (let step = 0; step < count; step += 1) {
        // oxlint-disable-next-line no-await-in-loop -- each step follows the last
        await page.mouse.wheel(0, deltaY);
        // oxlint-disable-next-line no-await-in-loop -- each step follows the last
        await sleep(gap);
      }
    },
  ),
  pen: defineBrowserCommand<['down' | 'up', number, number]>(
    async (context, type, x, y): Promise<void> => {
      const { provider, page } = context as unknown as Context;

      if (provider.name !== 'playwright') {
        throw new Error('pen needs Playwright');
      }

      const isDown = type === 'down';
      await (
        await openSession(page)
      ).send('Input.dispatchMouseEvent', {
        type: isDown ? 'mousePressed' : 'mouseReleased',
        x,
        y,
        button: 'left',
        buttons: isDown ? 1 : 0,
        clickCount: 1,
        pointerType: 'pen',
        force: isDown ? 0.5 : 0,
      });
    },
  ),
  pointerRelease: defineBrowserCommand<[Button?]>(
    async (context, button = 'left'): Promise<void> => {
      const { provider, page, browser } = context as unknown as Context;

      if (provider.name === 'playwright') {
        await page.mouse.up({ button });
        return;
      }

      await browser
        .action('pointer', POINTER)
        .up({ button: BUTTONS[button] })
        .perform(true);
    },
  ),
};
