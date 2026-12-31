import type { Browser, BrowserContextOptions, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import theme from '../../material-theme.json' with { type: 'json' };
import { SCHEME_KEY } from '../../src/theme/apply-stored-scheme.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  CHOOSES_DARK,
  CHOOSES_LIGHT,
  DIST,
  launchBrowser,
  openPage,
  pressSchemeButton,
  readSchemeButton,
  type SchemeButton,
  waitForChrome,
} from '../support/site.ts';

type Scheme = 'light' | 'dark';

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
  await page.goto(`${server.url}material-x/components/`);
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

describe('G7: the button', () => {
  it('should show that a press chooses the scheme that is not in effect', async () => {
    const page = await open({ colorScheme: 'dark' });

    try {
      await waitForChrome(page);
      await expect(readSchemeButton(page)).resolves.toEqual(CHOOSES_LIGHT);
    } finally {
      await page.context().close();
    }
  });

  it('should store the other scheme when pressed', async () => {
    const page = await open({ colorScheme: 'light' });

    try {
      await waitForChrome(page);
      await pressSchemeButton(page);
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
      await pressSchemeButton(page);
      await pressSchemeButton(page);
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
      await page.goto(`${server.url}material-x/components/`);
      await waitForChrome(page);
      await pressSchemeButton(page);
      await expect(readBackground(page)).resolves.toBe(DARK);
    } finally {
      await page.context().close();
    }
  });
});

/** The box that the button draws, which its shadow root's `<button>` is. */
function readButtonBox(page: Page): Promise<readonly number[]> {
  return page.locator('mx-icon-button.scheme').evaluate((host) => {
    const { x, y, width, height } = host
      .shadowRoot!.querySelector('button')!
      .getBoundingClientRect();

    return [x, y, width, height];
  });
}

type Reading = Readonly<{ button: SchemeButton; box: readonly number[] }>;

async function readButton(page: Page): Promise<Reading> {
  const [button, box] = await Promise.all([
    readSchemeButton(page),
    readButtonBox(page),
  ]);

  return { button, box };
}

/**
 * Reads the button of a page whose scripts from files are held, once its HTML
 * is parsed, and again once they have run.
 */
async function readAroundScripts(
  system: Scheme,
  choice: Scheme | undefined,
): Promise<Readonly<{ held: Reading; ready: Reading }>> {
  const page = await openPage(browser, {
    viewport: { width: 1280, height: 800 },
    colorScheme: system,
  });
  const scripts = Promise.withResolvers<null>();

  try {
    if (choice) {
      await page.addInitScript(
        ([key, value]) => {
          localStorage.setItem(key, value);
        },
        [SCHEME_KEY, choice] as const,
      );
    }

    await page.route(/\.js$/u, async (route) => {
      await scripts.promise;
      await route.continue();
    });
    await page.goto(`${server.url}material-x/components/`, {
      waitUntil: 'commit',
    });
    await page.waitForFunction(() => document.readyState === 'interactive');
    await expect(
      page.evaluate(() => customElements.get('mx-icon-button')),
    ).resolves.toBeUndefined();

    const held = await readButton(page);

    scripts.resolve(null);
    await waitForChrome(page);

    return { held, ready: await readButton(page) };
  } finally {
    scripts.resolve(null);
    await page.context().close();
  }
}

describe("SM1: the button's icon before any script of the body", () => {
  for (const { system, choice, expected } of [
    { system: 'light', choice: undefined, expected: CHOOSES_DARK },
    { system: 'dark', choice: undefined, expected: CHOOSES_LIGHT },
    { system: 'light', choice: 'dark', expected: CHOOSES_LIGHT },
    { system: 'dark', choice: 'light', expected: CHOOSES_DARK },
  ] as const) {
    it(`should display ${expected.icons.join()} alone, in one box, before and after the scripts run with the system ${system} and ${choice ?? 'no'} choice`, async () => {
      const { held, ready } = await readAroundScripts(system, choice);

      // The name is a script's, so it is right once the button works.
      expect(held.button.icons).toEqual(expected.icons);
      expect(ready.button).toEqual(expected);
      expect(held.box.slice(2)).toEqual([40, 40]);
      expect(ready.box).toEqual(held.box);
    });
  }
});

/** The top bar's controls of the theme, as its accessibility tree has them. */
async function readThemeControls(page: Page): Promise<readonly string[]> {
  const tree = await page.getByRole('banner').ariaSnapshot();

  return tree
    .split('\n')
    .filter((line) => /theme/iu.test(line))
    .map((line) => line.trim());
}

describe('SM2: the button in the accessibility tree', () => {
  for (const [system, before, after] of [
    ['light', CHOOSES_DARK, CHOOSES_LIGHT],
    ['dark', CHOOSES_LIGHT, CHOOSES_DARK],
  ] as const) {
    // A pressed or a checked state would follow the name.
    it(`should be a button named after what a press does, without a state, with the system ${system}`, async () => {
      const page = await open({ colorScheme: system });

      try {
        await waitForChrome(page);
        await expect(readThemeControls(page)).resolves.toEqual([
          `- button "${before.name}"`,
        ]);

        await pressSchemeButton(page);

        await expect(readThemeControls(page)).resolves.toEqual([
          `- button "${after.name}"`,
        ]);
        await expect(readSchemeButton(page)).resolves.toEqual(after);
      } finally {
        await page.context().close();
      }
    });
  }

  it("should follow the system's scheme when it changes", async () => {
    const page = await open({ colorScheme: 'light' });

    try {
      await waitForChrome(page);
      await page.emulateMedia({ colorScheme: 'dark' });
      await expect.poll(() => readSchemeButton(page)).toEqual(CHOOSES_LIGHT);
    } finally {
      await page.context().close();
    }
  });
});
