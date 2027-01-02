import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import {
  chromium,
  firefox,
  webkit,
  type Browser,
  type BrowserContextOptions,
  type Page,
} from 'playwright';
import type { Section } from '../../src/site.ts';

/** The built site, which the global setup writes. */
export const DIST: string = resolve(import.meta.dirname, '../../dist');

type Engine = 'chromium' | 'firefox' | 'webkit';

/** The engine of the project that runs the file. */
export const ENGINE: Engine = (process.env['SITE_ENGINE'] ??
  'chromium') as Engine;

/**
 * The permissions that let a row read the clipboard: Chromium asks for both,
 * WebKit for reading, and Firefox lets a page read what it wrote.
 */
export const CLIPBOARD_PERMISSIONS: string[] = {
  chromium: ['clipboard-read', 'clipboard-write'],
  firefox: [],
  webkit: ['clipboard-read'],
}[ENGINE];

export type SectionPage = Readonly<{
  /** The path under the base. */
  path: string;
  title: string;
  /** Its `<h1>`, when that isn't its title. */
  heading?: string;
  section: Section;
}>;

/** The page of each destination, the rail's FAB's, and `/api/`. */
export const SECTION_PAGES: readonly SectionPage[] = [
  {
    path: 'material-x/',
    title: 'Material X',
    heading: 'Material 3 Expressive, as web components.',
    section: 'home',
  },
  {
    path: 'material-x/components/',
    title: 'Components',
    section: 'components',
  },
  { path: 'material-x/spec/', title: 'Spec', section: 'spec' },
  { path: 'roadmap/', title: 'Roadmap', section: 'roadmap' },
  {
    path: 'material-x/get-started/',
    title: 'Get started',
    section: 'get-started',
  },
  { path: 'api/', title: 'API reference', section: 'api' },
];

/**
 * The engine's browser. Chromium is Playwright's full build in the new
 * headless mode, as the browser projects run it.
 */
export function launchBrowser(): Promise<Browser> {
  if (ENGINE === 'firefox') {
    return firefox.launch();
  }

  if (ENGINE === 'webkit') {
    // WebKit must not drop a document's styles under memory pressure, as
    // `createEngineProvider` in `vitest-config.ts` says (#671).
    return webkit.launch({
      env: { ...process.env, WEBKIT_DISABLE_MEMORY_PRESSURE_MONITOR: '1' },
    });
  }

  return chromium.launch({ channel: 'chromium' });
}

declare global {
  interface Window {
    /**
     * Whether the page still waits for its fonts (`repo:RD-183` property 4). A
     * frame of the wait draws nothing of the page, so a row that records a
     * page's frames leaves it out.
     */
    __isWaiting?: () => boolean;
  }
}

/**
 * A page in a context of its own, so no two pages share storage. Its window has
 * `__isWaiting`.
 *
 * It refuses each request to an origin other than a tests' server's, such as
 * one for the spec copy's images, so that no row waits for the network. A route
 * turns off the browser's cache, so a page with `isCached` refuses none.
 */
export async function openPage(
  browser: Browser,
  options: BrowserContextOptions = {},
  { isCached = false }: Readonly<{ isCached?: boolean }> = {},
): Promise<Page> {
  const context = await browser.newContext({
    deviceScaleFactor: 1,
    ...options,
  });

  if (!isCached) {
    await context.route(
      ({ hostname, protocol }) =>
        protocol.startsWith('http') && hostname !== '127.0.0.1',
      (route) => route.abort('blockedbyclient'),
    );
  }

  await context.addInitScript(() => {
    window.__isWaiting = () =>
      document.documentElement.hasAttribute('data-fonts');
  });

  return await context.newPage();
}

const CHROME_ELEMENTS = [
  'mx-icon-button',
  'mx-navigation-bar',
  'mx-navigation-item',
  'mx-navigation-rail',
  'mx-search-bar',
  'mx-search-view',
  'mx-top-app-bar',
];

/**
 * Waits until the chrome's elements are defined, the fonts have loaded and the
 * page is drawn.
 */
export async function waitForChrome(page: Page): Promise<void> {
  await page.waitForFunction(
    (names) => names.every((name) => customElements.get(name)),
    CHROME_ELEMENTS,
  );
  await waitForFonts(page);
}

/**
 * Waits until the page's load event has started, no font is loading and the
 * page's wait for its fonts has ended. While the page is still being parsed,
 * the last two are also true before the engine has read the fonts' rules and
 * the script that starts the wait. A page whose load event a held request
 * delays doesn't pass.
 *
 * The engine asks for the icon font only when it lays out an icon, which can be
 * after this wait, so a row that needs that font waits for its face too.
 *
 * Playwright evaluates in a world of its own, so this also runs in a page whose
 * scripts are disabled. It polls the status from Node, because Firefox never
 * settles `document.fonts.ready` in such a page.
 */
export async function waitForFonts(page: Page): Promise<void> {
  const isDone = await page.evaluate(
    () =>
      document.readyState === 'complete' &&
      document.fonts.status === 'loaded' &&
      !document.documentElement.hasAttribute('data-fonts'),
  );

  if (!isDone) {
    await setTimeout(50);
    await waitForFonts(page);
  }
}

/** What the top bar's scheme button shows. */
export type SchemeButton = Readonly<{
  /** The names of the icons that are displayed. */
  icons: readonly string[];
  name: string | null;
}>;

/** The button in the light scheme, where a press chooses the dark one. */
export const CHOOSES_DARK: SchemeButton = {
  icons: ['dark_mode'],
  name: 'Switch to dark theme',
};

/** The button in the dark scheme, where a press chooses the light one. */
export const CHOOSES_LIGHT: SchemeButton = {
  icons: ['light_mode'],
  name: 'Switch to light theme',
};

export function readSchemeButton(page: Page): Promise<SchemeButton> {
  return page.locator('mx-icon-button.scheme').evaluate((button) => ({
    icons: [...button.querySelectorAll('mx-icon')]
      .filter((icon) => icon.checkVisibility())
      .map(({ textContent }) => textContent),
    name: button.getAttribute('aria-label'),
  }));
}

export async function pressSchemeButton(page: Page): Promise<void> {
  await page.locator('mx-icon-button.scheme').click();
}

/** Opens the color popup with the palette icon, and waits until it shows. */
export async function openPicker(page: Page): Promise<void> {
  await page.locator('mx-icon-button.palette').click();
  await page.waitForFunction(() =>
    document.querySelector('#picker')!.matches(':popover-open'),
  );
}

/**
 * Whether a build's file is the redirect of an old address, or of `/`
 * (`repo:RD-276`), and not a page of the site. No page of Material X takes the
 * paths `roadmap`, `api` and `storybook`.
 */
export function isRedirect(path: string): boolean {
  return /^(?:index\.html$|(?:components|spec|get-started|material-x\/(?:roadmap|api|storybook))\/)/u.test(
    path,
  );
}

/** Every page that the build writes, by its path under the output. */
export async function listPages(): Promise<string[]> {
  const entries = await readdir(DIST, { recursive: true });

  return entries
    .filter(
      (entry) =>
        entry.endsWith('.html') &&
        !entry.startsWith('pagefind') &&
        !isRedirect(entry),
    )
    .sort();
}

export function readBuiltFile(path: string): Promise<string> {
  return readFile(resolve(DIST, path), 'utf8');
}
