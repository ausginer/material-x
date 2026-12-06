import type { Browser, BrowserContextOptions, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import theme from '../../material-theme.json' with { type: 'json' };
import { SCHEME_KEY } from '../../src/theme/apply-stored-scheme.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  DIST,
  launchBrowser,
  openPage,
  waitForChrome,
} from '../support/site.ts';

let browser: Browser;
let server: SiteServer;

beforeAll(async () => {
  [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close()]);
});

function toRGB(hex: string): string {
  const [red, green, blue] = [1, 3, 5].map((start) =>
    Number.parseInt(hex.slice(start, start + 2), 16),
  );

  return `rgb(${red}, ${green}, ${blue})`;
}

const LIGHT = toRGB(theme.schemes.light.surface);
const DARK = toRGB(theme.schemes.dark.surface);

declare global {
  interface Window {
    /** The body's background at the first frame that has a body. */
    firstBackground?: string;
    /** The root's scheme choice when the body is inserted, or `''`. */
    schemeAtBody?: string;
  }
}

/**
 * Records the body's background at the first animation frame that has a
 * body. A frame isn't rendered before the render-blocking stylesheets load,
 * so that frame is the first that the visitor can see.
 */
function recordFirstBackground(): void {
  const read = (): void => {
    // `document.body` is typed as always present, and is null until parsed.
    const body = document.querySelector('body');

    if (body) {
      window.firstBackground = getComputedStyle(body).backgroundColor;
    } else {
      requestAnimationFrame(read);
    }
  };

  requestAnimationFrame(read);
}

/**
 * Records the root's scheme choice once the parser has inserted the body. The
 * observer's callback runs before the scripts that wait for the end of
 * parsing, so a choice that such a script applies is not yet there.
 */
function recordSchemeAtBody(): void {
  const observer = new MutationObserver(() => {
    if (document.querySelector('body')) {
      window.schemeAtBody = document.documentElement.dataset['scheme'] ?? '';
      observer.disconnect();
    }
  });

  observer.observe(document, { childList: true, subtree: true });
}

async function open(
  options: BrowserContextOptions,
  storedChoice?: string,
): Promise<Page> {
  const page = await openPage(browser, {
    viewport: { width: 1280, height: 800 },
    ...options,
  });

  if (storedChoice) {
    await page.addInitScript(
      ([key, value]) => {
        localStorage.setItem(key, value);
      },
      [SCHEME_KEY, storedChoice] as const,
    );
  }

  await page.addInitScript(recordFirstBackground);
  await page.addInitScript(recordSchemeAtBody);
  await page.goto(`${server.url}components/`);
  await page.waitForFunction(
    () => window.firstBackground && window.schemeAtBody !== undefined,
  );
  return page;
}

function readBackground(page: Page): Promise<string> {
  return page.evaluate(() => getComputedStyle(document.body).backgroundColor);
}

function readStoredChoice(page: Page): Promise<string | null> {
  return page.evaluate((key) => localStorage.getItem(key), SCHEME_KEY);
}

async function pressSwitch(page: Page): Promise<void> {
  await page.locator('mx-switch-icon-button.scheme').click();
}

describe('G6: scheme before paint', () => {
  it('should draw the first frame dark with the system dark and no choice', async () => {
    const page = await open({ colorScheme: 'dark' });

    try {
      await expect(page.evaluate(() => window.firstBackground)).resolves.toBe(
        DARK,
      );
    } finally {
      await page.context().close();
    }
  });

  it('should draw the first frame light with the system dark and a light choice', async () => {
    const page = await open({ colorScheme: 'dark' }, 'light');

    try {
      await expect(page.evaluate(() => window.firstBackground)).resolves.toBe(
        LIGHT,
      );
    } finally {
      await page.context().close();
    }
  });

  it('should apply a stored choice before the body is parsed', async () => {
    const page = await open({ colorScheme: 'dark' }, 'light');

    try {
      await expect(page.evaluate(() => window.schemeAtBody)).resolves.toBe(
        'light',
      );
    } finally {
      await page.context().close();
    }
  });
});

describe('G7: the switch', () => {
  it('should show the scheme in effect', async () => {
    const page = await open({ colorScheme: 'dark' });

    try {
      await waitForChrome(page);
      await expect(
        page
          .locator('mx-switch-icon-button.scheme')
          .evaluate((toggle) => toggle.hasAttribute('checked')),
      ).resolves.toBe(true);
    } finally {
      await page.context().close();
    }
  });

  it('should store the other scheme when pressed', async () => {
    const page = await open({ colorScheme: 'light' });

    try {
      await waitForChrome(page);
      await pressSwitch(page);
      await expect(readStoredChoice(page)).resolves.toBe('dark');
      await expect(readBackground(page)).resolves.toBe(DARK);
    } finally {
      await page.context().close();
    }
  });

  it("should remove the choice when pressed back to the system's scheme", async () => {
    const page = await open({ colorScheme: 'light' });

    try {
      await waitForChrome(page);
      await pressSwitch(page);
      await pressSwitch(page);
      await expect(readStoredChoice(page)).resolves.toBeNull();
      await expect(readBackground(page)).resolves.toBe(LIGHT);
    } finally {
      await page.context().close();
    }
  });

  it('should change the scheme for the visit when storage throws', async () => {
    const page = await openPage(browser, {
      viewport: { width: 1280, height: 800 },
      colorScheme: 'light',
    });

    try {
      await page.addInitScript(() => {
        Object.defineProperty(window, 'localStorage', {
          get() {
            throw new DOMException('Storage is disabled', 'SecurityError');
          },
        });
      });
      await page.goto(`${server.url}components/`);
      await waitForChrome(page);
      await pressSwitch(page);
      await expect(readBackground(page)).resolves.toBe(DARK);
    } finally {
      await page.context().close();
    }
  });
});
