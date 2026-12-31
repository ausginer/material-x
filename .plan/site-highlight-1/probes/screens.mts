/**
 * Pictures of the tried pages. Run from packages/site:
 * node ../../.plan/site-highlight-1/probes/screens.mts <directory of the copy> <directory for the pictures>
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, resolve } from 'node:path';

const { chromium } = createRequire(resolve('package.json'))(
  'playwright',
) as typeof import('playwright');
const [, , root, pictures] = process.argv;
const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};
const server = createServer(async (request, response) => {
  const path = decodeURIComponent(
    new URL(request.url!, 'http://x').pathname,
  ).replace(/^\/material-x\//u, '');
  try {
    const file = resolve(
      root!,
      path.endsWith('/') || !path ? `${path}index.html` : path,
    );
    const body = await readFile(file);
    response
      .writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'text/plain' })
      .end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(0);
const { port } = server.address() as { port: number };
const browser = await chromium.launch();
for (const colorScheme of ['light', 'dark'] as const) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    colorScheme,
  });
  const at = async (path: string) => {
    await page.goto(`http://localhost:${port}/material-x/${path}`);
    await page.waitForLoadState('networkidle');
  };
  await at('get-started/');
  const cards = page.locator('.code-card');
  await cards
    .nth(0)
    .screenshot({ path: `${pictures}/install-${colorScheme}.png` });
  await cards.nth(3).screenshot({ path: `${pictures}/css-${colorScheme}.png` });
  for (const [index, name] of ['react', 'vue', 'angular'].entries()) {
    await cards.nth(4).locator('mx-tab').nth(index).click();
    await page.waitForTimeout(500);
    await cards
      .nth(4)
      .screenshot({ path: `${pictures}/${name}-${colorScheme}.png` });
  }
  await at('');
  await page.screenshot({ path: `${pictures}/home-${colorScheme}.png` });
  await page
    .locator('.spec-excerpt')
    .screenshot({ path: `${pictures}/excerpt-${colorScheme}.png` });
  await at('components/chips/');
  await page
    .locator('.playground-code')
    .screenshot({ path: `${pictures}/playground-${colorScheme}.png` });
  await at('spec/');
  await page
    .locator('.agents-card')
    .screenshot({ path: `${pictures}/agents-${colorScheme}.png` });
}
await browser.close();
server.close();
