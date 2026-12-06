// Does Playwright's Firefox evaluate in a page with scripts disabled?
import { createRequire } from 'node:module';
import { serveSite } from '/workspaces/worktrees/f/packages/site/tests/support/serve.ts';
const require = createRequire(
  '/workspaces/worktrees/f/packages/site/package.json',
);
const { firefox } = require('playwright') as typeof import('playwright');
const browser = await firefox.launch();
const server = await serveSite('/workspaces/worktrees/f/packages/site/dist');
const page = await (
  await browser.newContext({ javaScriptEnabled: false })
).newPage();
await page.goto(`${server.url}components/`);
const withTimeout = <T>(p: Promise<T>) =>
  Promise.race([
    p.then((v) => JSON.stringify(v)),
    new Promise<string>((r) =>
      setTimeout(() => r('TIMEOUT after 10s'), 10_000),
    ),
  ]);
console.log('evaluate 1+1:', await withTimeout(page.evaluate(() => 1 + 1)));
console.log(
  'evaluate fonts.ready:',
  await withTimeout(
    page.evaluate(async () => {
      await document.fonts.ready;
      return 'ready';
    }),
  ),
);
console.log(
  'locator textContent:',
  await withTimeout(page.locator('main h1').textContent()),
);
console.log(
  'locator isVisible:',
  await withTimeout(page.locator('mx-navigation-rail').isVisible()),
);
await browser.close();
await server.close();
