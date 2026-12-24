/*
 * A page that the browser restores from its back/forward cache has the theme
 * and the scheme that a load of it would have, and so do its controls, and an
 * unchanged one requests nothing (#807), apart from the browser's request for
 * the tab's icon, which the page's code doesn't make. Where reading `localStorage` throws,
 * the restored page keeps the theme and the scheme picked on it, the default
 * theme included. Playwright's Firefox and WebKit load
 * the page again on a step back, and Playwright turns Chromium's cache off, so
 * the rows run in Chromium alone, with the cache turned on.
 */
import { chromium, type Browser, type Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import theme from '../../material-theme.json' with { type: 'json' };
import { SCHEME_KEY } from '../../src/theme/apply-stored-scheme.ts';
import type { Schemes } from '../../src/theme/schemes.ts';
import { schemeKey, THEME_KEY } from '../../src/theme/seeds.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  CHOOSES_DARK,
  CHOOSES_LIGHT,
  DIST,
  ENGINE,
  pressSchemeButton,
  readBuiltFile,
  readSchemeButton,
  type SchemeButton,
  waitForChrome,
} from '../support/site.ts';
import { refuseOtherOrigins } from '../support/snapshot.ts';

declare global {
  interface Window {
    /** The `persisted` of each `pageshow` event of the page, in order. */
    pageShows?: boolean[];
  }
}

let browser: Browser;
let server: SiteServer;
let data: Schemes;

function toRGB(hex: string): string {
  const [red, green, blue] = [1, 3, 5].map((start) =>
    Number.parseInt(hex.slice(start, start + 2), 16),
  );

  return `rgb(${red}, ${green}, ${blue})`;
}

/** The surface of a picked scheme, as `rgb()`. */
function pickedSurface(seed: string, variant: string, dark: boolean): string {
  const pair =
    data.schemes[schemeKey(seed, variant)]![data.roles.indexOf('surface')]!;

  return toRGB(pair[dark ? 1 : 0]);
}

/** A stored entry, as the picker writes it. */
function entryOf(seed: string, variant: string): string {
  const pairs = data.schemes[schemeKey(seed, variant)]!;

  return JSON.stringify({
    version: data.version,
    seed,
    variant,
    colors: Object.fromEntries(
      data.roles.map((role, index) => [role, pairs[index]]),
    ),
  });
}

type Stored = Readonly<{ entry: string; scheme: string }>;

/** Makes every access to `localStorage` throw, as a page without storage has. */
function denyStorage(): void {
  Object.defineProperty(window, 'localStorage', {
    get() {
      throw new DOMException('The storage is denied.', 'SecurityError');
    },
  });
}

/**
 * Opens `path` with the system light. `stored` is written once, before the
 * first page's scripts run, so the pages that follow read what the site
 * stored.
 */
async function open(
  path: string,
  stored?: Stored | typeof denyStorage,
): Promise<Page> {
  const context = await browser.newContext({
    deviceScaleFactor: 1,
    viewport: { width: 1280, height: 800 },
    colorScheme: 'light',
  });
  await refuseOtherOrigins(context, server.url);
  const page = await context.newPage();

  if (typeof stored === 'function') {
    await page.addInitScript(stored);
  } else if (stored) {
    await page.addInitScript(
      ([themeKey, entry, schemeKey, scheme]) => {
        if (!sessionStorage.getItem('stored')) {
          sessionStorage.setItem('stored', '1');
          localStorage.setItem(themeKey, entry);
          localStorage.setItem(schemeKey, scheme);
        }
      },
      [THEME_KEY, stored.entry, SCHEME_KEY, stored.scheme] as const,
    );
  }

  await page.addInitScript(() => {
    addEventListener('pageshow', ({ persisted }) => {
      (window.pageShows ??= []).push(persisted);
    });
  });
  await page.goto(`${server.url}${path}`);
  await waitForChrome(page);
  return page;
}

/** Opens the palette icon's popover, which mounts the picker, and closes it. */
async function mountPicker(page: Page): Promise<void> {
  await openPicker(page);
  await page.keyboard.press('Escape');
  await page.waitForFunction(
    () => !document.querySelector('#picker')!.matches(':popover-open'),
  );
}

async function openPicker(page: Page): Promise<void> {
  await page.locator('mx-icon-button.palette').click();
  await page.waitForFunction(() =>
    document.querySelector('#picker')!.matches(':popover-open'),
  );
}

/** Goes to the Components page, lets `change` act there, and steps back. */
async function leaveAndReturn(
  page: Page,
  path: string,
  change: (page: Page) => Promise<void> | void = () => {},
): Promise<void> {
  await page.goto(`${server.url}components/`);
  await waitForChrome(page);
  await change(page);
  await page.goBack({ waitUntil: 'commit' });
  await page.waitForFunction(
    (pathname) =>
      location.pathname === pathname && window.pageShows !== undefined,
    new URL(`${server.url}${path}`).pathname,
  );
}

/**
 * `requests` without the URL of the restored page's `link[rel="icon"]`. On a
 * restore, Chromium requests the tab's icon for its tab strip, from the cache
 * when the answer allows it, and the page's code can't prevent the request.
 * It loads nothing of the picker, so #807's "requests nothing" doesn't count
 * it. Every other request counts. A request of the page's own code for the
 * icon's URL is left out too, and the icon is no part of the picker.
 */
async function readPageRequests(
  page: Page,
  requests: readonly string[],
): Promise<string[]> {
  const icon = await page.evaluate(
    () => document.querySelector<HTMLLinkElement>('link[rel="icon"]')!.href,
  );

  return requests.filter((url) => url !== icon);
}

type Restored = Readonly<{
  /** The `persisted` of the last `pageshow` event. */
  persisted: boolean | undefined;
  surface: string;
  /** The root's `color-scheme` as the page computes it. */
  scheme: string;
  /** How many `--md-sys-color-` properties the root's style sets. */
  inlineRoles: number;
  button: SchemeButton;
}>;

async function readRestored(page: Page): Promise<Restored> {
  const restored = await page.evaluate(() => {
    const root = document.documentElement;

    return {
      persisted: window.pageShows?.at(-1),
      surface: getComputedStyle(document.body).backgroundColor,
      scheme: getComputedStyle(root).colorScheme,
      inlineRoles: [...root.style].filter((name) =>
        name.startsWith('--md-sys-color-'),
      ).length,
    };
  });

  return { ...restored, button: await readSchemeButton(page) };
}

type Controls = Readonly<{
  seed: string | undefined;
  variant: string | null;
  dark: boolean;
  text: string | null;
}>;

/** The picker's controls in `selector`: the popover, or Home's bar. */
function readControls(page: Page, selector: string): Promise<Controls> {
  return page.locator(selector).evaluate((controls) => ({
    seed: controls.querySelector<HTMLInputElement>('.seeds input:checked')
      ?.value,
    variant: controls.querySelector('mx-connected-button-group')!.value,
    dark: controls.querySelector('mx-switch')!.checked,
    text: controls.querySelector('.selection')!.textContent,
  }));
}

/** Coral under _Vibrant_ and the dark scheme, picked in the popover. */
async function pickCoralDark(page: Page): Promise<void> {
  await openPicker(page);
  await page.locator('#picker input[value="coral"]').click();
  await page.locator('#picker mx-switch-button[value="vibrant"]').click();
  await page.locator('#picker mx-switch').click();
  await page.keyboard.press('Escape');
}

/** The starting selection and the system's scheme, picked in the popover. */
async function resetTheme(page: Page): Promise<void> {
  await openPicker(page);
  await page.locator('#picker input[value="green"]').click();
  await page.locator('#picker mx-switch-button[value="tonal-spot"]').click();
  await page.locator('#picker mx-switch').click();
  await page.keyboard.press('Escape');
}

const CORAL_DARK: Controls = {
  seed: 'coral',
  variant: 'vibrant',
  dark: true,
  text: '#F0553C · Vibrant',
};

const STARTING: Controls = {
  seed: 'green',
  variant: 'tonal-spot',
  dark: false,
  text: '#63A002 · Tonal spot',
};

/** Reads the picker's controls in each of `selectors`. */
function readAllControls(
  page: Page,
  selectors: readonly string[],
): Promise<Controls[]> {
  return Promise.all(selectors.map((selector) => readControls(page, selector)));
}

/** Home, with the picker's popover mounted, and a page without either. */
const PAGES = [
  { path: '', controls: ['#picker', '.recolour'] },
  { path: 'roadmap/', controls: [] },
] as const;

describe.runIf(ENGINE === 'chromium')(
  '#807: a page restored from the back/forward cache',
  () => {
    beforeAll(async () => {
      [browser, server, data] = await Promise.all([
        chromium.launch({
          channel: 'chromium',
          ignoreDefaultArgs: ['--disable-back-forward-cache'],
        }),
        serveSite(DIST),
        readBuiltFile('schemes.json').then(
          (text) => JSON.parse(text) as Schemes,
        ),
      ]);
    });

    afterAll(async () => {
      await Promise.all([browser.close(), server.close()]);
    });

    describe.each(PAGES)('at /$path', ({ path, controls }) => {
      it('should show a theme and a scheme picked on another page', async () => {
        const page = await open(path);

        try {
          if (controls.length) {
            await mountPicker(page);
          }

          await leaveAndReturn(page, path, pickCoralDark);
          await expect(readRestored(page)).resolves.toEqual({
            persisted: true,
            surface: pickedSurface('coral', 'vibrant', true),
            scheme: 'dark',
            inlineRoles: data.roles.length,
            button: CHOOSES_LIGHT,
          });
          await expect(readAllControls(page, controls)).resolves.toEqual(
            controls.map(() => CORAL_DARK),
          );
        } finally {
          await page.context().close();
        }
      });

      it("should show the default theme and the system's scheme reset on another page", async () => {
        const page = await open(path, {
          entry: entryOf('coral', 'vibrant'),
          scheme: 'dark',
        });

        try {
          if (controls.length) {
            await mountPicker(page);
          }

          await leaveAndReturn(page, path, resetTheme);
          await expect(readRestored(page)).resolves.toEqual({
            persisted: true,
            surface: toRGB(theme.schemes.light.surface),
            scheme: 'light dark',
            inlineRoles: 0,
            button: CHOOSES_DARK,
          });
          await expect(readAllControls(page, controls)).resolves.toEqual(
            controls.map(() => STARTING),
          );
        } finally {
          await page.context().close();
        }
      });

      it('should request nothing with the theme and the scheme unchanged', async () => {
        const page = await open(path, {
          entry: entryOf('coral', 'vibrant'),
          scheme: 'dark',
        });
        const requests: string[] = [];

        try {
          await leaveAndReturn(page, path, (second) => {
            // From the step back on, each request of the context counts, apart
            // from the browser's request for the page's icon (`readPageRequests`).
            second.context().on('request', (request) => {
              requests.push(request.url());
            });
          });
          // A module that the restore loaded would reach the server by now.
          await page.waitForTimeout(500);
          await expect(readRestored(page)).resolves.toEqual({
            persisted: true,
            surface: pickedSurface('coral', 'vibrant', true),
            scheme: 'dark',
            inlineRoles: data.roles.length,
            button: CHOOSES_LIGHT,
          });
          await expect(readPageRequests(page, requests)).resolves.toEqual([]);
        } finally {
          await page.context().close();
        }
      });
    });

    it('should keep a theme and a scheme picked on it at / without storage', async () => {
      const page = await open('', denyStorage);
      const requests: string[] = [];

      try {
        await openPicker(page);
        await page.locator('#picker input[value="coral"]').click();
        await page.locator('#picker mx-switch-button[value="vibrant"]').click();
        await page.keyboard.press('Escape');
        await pressSchemeButton(page);
        await leaveAndReturn(page, '', (second) => {
          // From the step back on, each request of the context counts, apart
          // from the browser's request for the page's icon (`readPageRequests`).
          second.context().on('request', (request) => {
            requests.push(request.url());
          });
        });
        // A module that the restore loaded would reach the server by now.
        await page.waitForTimeout(500);
        await expect(readRestored(page)).resolves.toEqual({
          persisted: true,
          surface: pickedSurface('coral', 'vibrant', true),
          scheme: 'dark',
          inlineRoles: data.roles.length,
          button: CHOOSES_LIGHT,
        });
        await expect(
          readAllControls(page, ['#picker', '.recolour']),
        ).resolves.toEqual([CORAL_DARK, CORAL_DARK]);
        await expect(readPageRequests(page, requests)).resolves.toEqual([]);
      } finally {
        await page.context().close();
      }
    });

    it('should keep the default theme picked on it after another at / without storage', async () => {
      const page = await open('', denyStorage);
      const requests: string[] = [];

      try {
        await openPicker(page);
        await page.locator('#picker input[value="coral"]').click();
        await page.locator('#picker input[value="green"]').click();
        await page.keyboard.press('Escape');
        await leaveAndReturn(page, '', (second) => {
          // From the step back on, each request of the context counts, apart
          // from the browser's request for the page's icon (`readPageRequests`).
          second.context().on('request', (request) => {
            requests.push(request.url());
          });
        });
        // A module that the restore loaded would reach the server by now.
        await page.waitForTimeout(500);
        await expect(readRestored(page)).resolves.toEqual({
          persisted: true,
          surface: toRGB(theme.schemes.light.surface),
          scheme: 'light dark',
          inlineRoles: 0,
          button: CHOOSES_DARK,
        });
        await expect(
          readAllControls(page, ['#picker', '.recolour']),
        ).resolves.toEqual([STARTING, STARTING]);
        await expect(readPageRequests(page, requests)).resolves.toEqual([]);
      } finally {
        await page.context().close();
      }
    });
  },
);
