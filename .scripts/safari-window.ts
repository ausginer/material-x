/**
 * Safari opens its window with a viewport shorter than the 1280 × 720 test
 * frame, and WebDriver delivers no pointer action outside the window's
 * viewport. So, before a file's tests and after each `page.viewport`, the window
 * grows until the frame fits in it (`repo:RD-12` property 3). The frame itself
 * is never scaled.
 */
import { defineBrowserCommand } from '@vitest/browser';
import type { BrowserCommand } from 'vitest/node';

/** The frame's far corner, and the sizes of the top-level window and the screen. */
type Fit = Readonly<{
  right: number;
  bottom: number;
  innerWidth: number;
  innerHeight: number;
  outerWidth: number;
  outerHeight: number;
  availWidth: number;
  availHeight: number;
}>;

interface WebdriverBrowser {
  execute<R>(script: () => R): Promise<R>;
  setWindowSize(width: number, height: number): Promise<void>;
}

function read(browser: WebdriverBrowser): Promise<Fit> {
  // Runs in the test frame, which is same-origin with the top-level page.
  return browser.execute(() => {
    const { top } = window;
    const rect = window.frameElement!.getBoundingClientRect();

    return {
      right: rect.right,
      bottom: rect.bottom,
      innerWidth: top!.innerWidth,
      innerHeight: top!.innerHeight,
      outerWidth: top!.outerWidth,
      outerHeight: top!.outerHeight,
      availWidth: screen.availWidth,
      availHeight: screen.availHeight,
    };
  });
}

const fits = (fit: Fit): boolean =>
  fit.right <= fit.innerWidth && fit.bottom <= fit.innerHeight;

const describe = (fit: Fit): string =>
  `frame to ${fit.right} × ${fit.bottom} in a ${fit.innerWidth} × ${fit.innerHeight} viewport`;

/**
 * Grows the window until it shows the whole frame, and logs both heights. With
 * `allowsCut`, a frame that the screen can't hold stays cut off, and the log
 * says what the window shows of it.
 */
export const fitSafariWindow: BrowserCommand<[allowsCut: boolean]> =
  defineBrowserCommand(async (context, allowsCut): Promise<void> => {
    const { browser } = context as unknown as Readonly<{
      browser: WebdriverBrowser;
    }>;
    const before = await read(browser);

    if (fits(before)) {
      return;
    }

    const width =
      before.outerWidth +
      Math.max(0, Math.ceil(before.right - before.innerWidth));
    const height =
      before.outerHeight +
      Math.max(0, Math.ceil(before.bottom - before.innerHeight));
    await browser.setWindowSize(width, height);

    const after = await read(browser);

    if (!fits(after)) {
      const message = `Safari's window can't show the test frame: ${describe(after)}`;

      if (
        allowsCut &&
        (width > after.availWidth || height > after.availHeight)
      ) {
        console.warn(message);
        return;
      }

      throw new Error(message);
    }

    console.warn(
      `Safari's window grew from a ${describe(before)} to a ${describe(after)}`,
    );
  });
