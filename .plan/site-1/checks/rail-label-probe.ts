import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium, webkit } from 'playwright';

const ROOT = process.argv[2]!;
const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
};
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url!, 'http://x').pathname).replace(
    /^\/material-x/,
    '',
  );
  let f = join(ROOT, p);
  try {
    if ((await stat(f)).isDirectory()) f = join(f, 'index.html');
    res.setHeader(
      'content-type',
      TYPES[extname(f)] ?? 'application/octet-stream',
    );
    res.end(await readFile(f));
  } catch {
    res.statusCode = 404;
    res.end();
  }
}).listen(0);
const port = (server.address() as any).port;

for (const [name, type] of [
  ['chromium', chromium],
  ['webkit', webkit],
] as const) {
  const browser = await type.launch();
  for (const width of [700, 1280]) {
    for (const js of [false, true]) {
      const page = await browser.newPage({
        viewport: { width, height: 800 },
        javaScriptEnabled: js,
      });
      await page.goto(`http://localhost:${port}/material-x/`);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(js ? 800 : 200);
      const r = await page.evaluate(() => {
        const out: string[] = [];
        for (const item of document.querySelectorAll(
          'mx-navigation-rail > mx-navigation-item',
        )) {
          const label = item.shadowRoot?.querySelector(
            '.label',
          ) as HTMLElement | null;
          const el = label ?? (item as HTMLElement);
          const lb = el.getBoundingClientRect();
          out.push(
            `${item.textContent!.trim()}: labelBox ${lb.width.toFixed(1)}×${lb.height.toFixed(1)} font ${getComputedStyle(el).fontFamily}/${getComputedStyle(el).fontSize}/${getComputedStyle(el).fontWeight}`,
          );
        }
        return { defined: !!customElements.get('mx-navigation-item'), out };
      });
      console.log(name, width, js ? 'js' : 'nojs', JSON.stringify(r));
      await page.close();
    }
  }
  await browser.close();
}
server.close();
