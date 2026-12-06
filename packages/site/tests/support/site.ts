import { readFile } from 'node:fs/promises';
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

export type StubPage = Readonly<{
  /** The path under the base. */
  path: string;
  title: string;
  section: Section;
}>;

/** The stub page of each destination, and the rail's FAB's. */
export const STUB_PAGES: readonly StubPage[] = [
  { path: '', title: 'Material X', section: 'home' },
  { path: 'components/', title: 'Components', section: 'components' },
  { path: 'spec/', title: 'Spec', section: 'spec' },
  { path: 'roadmap/', title: 'Roadmap', section: 'roadmap' },
  { path: 'get-started/', title: 'Get started', section: 'get-started' },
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
    return webkit.launch();
  }

  return chromium.launch({ channel: 'chromium' });
}

/** A page in a context of its own, so no two pages share storage. */
export async function openPage(
  browser: Browser,
  options: BrowserContextOptions = {},
): Promise<Page> {
  const context = await browser.newContext({
    deviceScaleFactor: 1,
    ...options,
  });

  return await context.newPage();
}

const CHROME_ELEMENTS = [
  'mx-navigation-bar',
  'mx-navigation-item',
  'mx-navigation-rail',
  'mx-search-bar',
  'mx-search-view',
  'mx-switch-icon-button',
  'mx-top-app-bar',
];

/** Waits until the chrome's elements are defined and the fonts have loaded. */
export async function waitForChrome(page: Page): Promise<void> {
  await page.waitForFunction(async (names) => {
    await document.fonts.ready;
    return names.every((name) => customElements.get(name));
  }, CHROME_ELEMENTS);
}

/**
 * Waits until the fonts have loaded. Playwright evaluates in a world of its
 * own, so this also runs in a page whose scripts are disabled. It polls the
 * status from Node, because Firefox never settles `document.fonts.ready` in
 * such a page.
 */
export async function waitForFonts(page: Page): Promise<void> {
  if ((await page.evaluate(() => document.fonts.status)) !== 'loaded') {
    await setTimeout(50);
    await waitForFonts(page);
  }
}

export function readBuiltFile(path: string): Promise<string> {
  return readFile(resolve(DIST, path), 'utf8');
}
