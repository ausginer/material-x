// S4 probe: an mx-tabs code card, an mx-icon-button, and an mx-link-card tile
// with an inert live instance, in the site's snapshot. Reads, with scripts
// disabled and enabled, which panels are displayed and the boxes of the tabs,
// the panels and the tile; and the serialized HTML's weight per element.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
const require = createRequire(process.argv[2] + '/package.json');
const pw = require('playwright');
const dist = process.argv[2] + '/dist';
const html = await readFile(dist + '/probe-s4/index.html', 'utf8');
const weigh = (re) => {
  const m = html.match(re);
  return m ? m[0].length : null;
};
console.log('page bytes', html.length, 'gzip', gzipSync(html).length);
const stub = await readFile(dist + '/get-started/index.html', 'utf8');
console.log('stub page bytes', stub.length, 'gzip', gzipSync(stub).length);
for (const [name, re] of [
  ['mx-tabs (3 tabs, 3 panels)', /<mx-tabs[\s\S]*?<\/mx-tabs>/],
  [
    'mx-icon-button',
    /<mx-icon-button class="probe-copy"[\s\S]*?<\/mx-icon-button>/,
  ],
  ['mx-button (renders)', /<div class="probe-renders">[\s\S]*?<\/div>/],
  [
    'mx-link-card tile',
    /<mx-link-card class="probe-tile"[\s\S]*?<\/mx-link-card>/,
  ],
])
  console.log('bytes', name, weigh(re));
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
};
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(
    /^\/material-x/,
    '',
  );
  if (p.endsWith('/')) p += 'index.html';
  try {
    const body = await readFile(dist + p);
    res.writeHead(200, {
      'content-type':
        types[p.slice(p.lastIndexOf('.'))] ?? 'application/octet-stream',
    });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(0);
const port = server.address().port;
const read = () => {
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return [r.x, r.y, r.width, r.height]
      .map((v) => Math.round(v * 10) / 10)
      .join(',');
  };
  const panels = [...document.querySelectorAll('mx-tab-panel')].map(
    (p) =>
      p.dataset.label +
      ':' +
      (p.checkVisibility() ? 'shown ' + box(p) : 'hidden'),
  );
  const tabs = [...document.querySelectorAll('mx-tab')].map((t) =>
    box(t.shadowRoot?.firstElementChild ?? t),
  );
  const tile = document.querySelector('.probe-tile');
  return {
    defined: !!customElements.get('mx-tabs'),
    panels,
    tabs,
    tile: box(tile.shadowRoot?.querySelector('a') ?? tile),
    tabsBox: box(document.querySelector('mx-tabs')),
  };
};
for (const engine of ['chromium', 'firefox', 'webkit']) {
  const browser = await pw[engine].launch();
  for (const js of [false, true]) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
      javaScriptEnabled: js,
    });
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    await page.goto('http://localhost:' + port + '/material-x/probe-s4/');
    if (js)
      await page.waitForFunction(
        () =>
          customElements.get('mx-tabs') && customElements.get('mx-link-card'),
      );
    await page.waitForTimeout(300);
    console.log(
      engine,
      js ? 'scripts on ' : 'scripts off',
      JSON.stringify(await page.evaluate(read)),
    );
  }
  await browser.close();
}
server.close();
