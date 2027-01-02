import type { Browser, BrowserContextOptions, Page } from 'playwright';
import { focus, port } from '../p1/shared.ts';

export { engine, focus, launch, shots } from '../p1/shared.ts';

/** Opens a story of P2 whose first date field has the month of a date with six weeks. */
export async function openStory(
  browser: Browser,
  story: 'form' | 'three-dates' | 'modal',
  [width, height]: readonly [number, number],
  args = '',
  options: BrowserContextOptions = {},
): Promise<Page> {
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: true,
    ...options,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      console.log('CONSOLE', message.text().slice(0, 300));
    }
  });
  await page.goto(
    `http://localhost:${port}/iframe.html?id=date-picker--${story}&viewMode=story${args && `&args=${args}`}`,
  );
  await page.waitForSelector('mx-date-picker, mx-modal-date-picker', {
    state: 'attached',
    timeout: 60_000,
  });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

/** The first field's calendar and values, and the focus. */
export async function read(page: Page): Promise<string> {
  const state = await page.evaluate(() => {
    const field: any = document.querySelector('mx-date-picker')!;
    const root = field.shadowRoot;
    const dialog = root.querySelector('.dialog');
    const isDocked = root.querySelector('.popup').matches(':popover-open');
    const month = dialog.open
      ? dialog.shadowRoot.querySelector('.month-label').textContent
      : isDocked
        ? root.querySelector('.month').getAttribute('aria-label')
        : '';
    const calendar = dialog.open ? dialog.shadowRoot : root;
    const selected = calendar.querySelector(
      '.month:not([inert]) .day[aria-selected=true]',
    );
    return [
      isDocked ? 'DOCKED' : '',
      dialog.open ? 'MODAL' : '',
      isDocked || dialog.open ? '' : 'closed',
      month,
      (isDocked || dialog.open) && selected
        ? `selected ${selected.textContent}`
        : '',
      `inputmode ${root.querySelector('.input').getAttribute('inputmode')}`,
      `value ${field.value}, text "${field.text}"`,
    ]
      .filter(Boolean)
      .join(', ');
  });
  return `${state}; focus ${(await focus(page)).split(' > ').slice(1).join(' > ') || (await focus(page))}`;
}
