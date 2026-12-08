/**
 * A full garbage collection on request, which only Playwright performs. Node
 * side; `tests/support/browser-commands.ts` declares it for the browser.
 */
import { defineBrowserCommand } from '@vitest/browser';
import type { BrowserCommand } from 'vitest/node';

type Context = Readonly<{
  provider: Readonly<{ name: string }>;
  page: Readonly<{ requestGC(): Promise<void> }>;
}>;

export const memoryBrowserCommands: Readonly<
  Record<string, BrowserCommand<any[]>>
> = {
  requestGC: defineBrowserCommand<[]>(async (context): Promise<void> => {
    const { provider, page } = context as unknown as Context;

    if (provider.name !== 'playwright') {
      throw new Error('requestGC needs Playwright');
    }

    await page.requestGC();
  }),
};
