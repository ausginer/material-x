import { mkdirSync } from 'node:fs';
import {
  chromium,
  firefox,
  webkit,
  type Browser,
  type BrowserContextOptions,
  type Page,
} from 'playwright';

const ENGINES = { chromium, firefox, webkit };

/** The engine that the first argument names, or Chromium. */
export const engine: string = process.argv[2] ?? 'chromium';
export const port: string = process.env['PORT'] ?? '6008';
export const shots: string = process.env['SHOTS'] ?? '/tmp/date-pickers-p1';
mkdirSync(shots, { recursive: true });

export async function launch(): Promise<Browser> {
  return await ENGINES[engine as keyof typeof ENGINES].launch();
}

export async function openStory(
  browser: Browser,
  story: string,
  args = '',
  options: BrowserContextOptions = {},
): Promise<Page> {
  const context = await browser.newContext({
    viewport: { width: 900, height: 800 },
    ...options,
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      console.log('CONSOLE', message.text().slice(0, 300));
    }
  });
  await page.goto(
    `http://localhost:${port}/iframe.html?id=date-picker--${story}&viewMode=story${args && `&args=${args}`}`,
  );
  await page.waitForSelector('mx-button, mx-docked-date-picker', {
    state: 'attached',
    timeout: 40_000,
  });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

/** The focused element, through every shadow root. */
export async function focus(page: Page): Promise<string> {
  return await page.evaluate(() => {
    let element = document.activeElement;
    const path: string[] = [];
    while (element) {
      path.push(
        `${element.localName}${element.className ? `.${String(element.className).split(' ').join('.')}` : ''}${element.getAttribute('aria-label') ? `[${element.getAttribute('aria-label')}]` : ''}`,
      );
      element = element.shadowRoot?.activeElement ?? null;
    }
    return path.join(' > ');
  });
}
