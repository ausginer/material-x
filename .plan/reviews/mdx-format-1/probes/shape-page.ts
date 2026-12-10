// #683's feature proof: serves the built Storybook from <docs> under
// /material-x/, opens the shape page's docs in Chromium, and prints the text
// of each <pre> on it whose text has `.avatar:hover` or `--md-shape-heart:`.
// node shape-page.ts <docs dir>
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';

const [DOCS] = process.argv.slice(2) as [string];
const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};
const server = createServer((req, res) => {
  const url = new URL(req.url!, 'http://x');
  let path = decodeURIComponent(url.pathname).replace(/^\/material-x/u, '');
  if (path.endsWith('/')) path += 'index.html';
  const file = join(DOCS, path);
  try {
    if (!statSync(file).isFile()) throw new Error();
    res.writeHead(200, {
      'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
    });
    createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise<void>((resolve) => server.listen(0, resolve));
const { port } = server.address() as { port: number };

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(
  `http://localhost:${port}/material-x/iframe.html?id=shape--docs&viewMode=docs`,
);
await page.waitForFunction(() =>
  [...document.querySelectorAll('pre')].some((pre) =>
    pre.textContent?.includes('--md-shape-heart:'),
  ),
);
const texts = await page.$$eval('pre', (pres) =>
  pres
    .map((pre) => pre.textContent ?? '')
    .filter(
      (text) =>
        text.includes('.avatar:hover') || text.includes('--md-shape-heart:'),
    ),
);
for (const text of texts) console.log(`---\n${text}`);
await browser.close();
server.close();
