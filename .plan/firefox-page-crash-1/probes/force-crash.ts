/**
 * Forces the crash of #941 in a page without Vitest. The page has the module
 * graph of Vitest's own page:
 *
 *   main.js (script)          -> copy.js -> client.js -> env.js
 *   shared.js (modulepreload)            -> client.js -> env.js
 *
 * and `main.js` adds an import map when it runs, as Vitest's orchestrator does to
 * learn whether the browser takes a late one (`supportsLateImportMaps`).
 * In Vitest's page the two files in the middle are one file, `defineProperty-….js`,
 * under two addresses, because Vite rewrites the import of the main script and
 * not the page's `modulepreload` link. They meet at `/@vite/client`.
 *
 * The server holds `copy.js` back, so that the preloaded graph is complete before
 * the real load reaches `client.js`. The real load then never asks for `env.js`,
 * and Firefox 159 clears a module's preload mark only when a real load asks for
 * it. With `dom.multiple_import_maps.enabled`, which Vitest turns on, the import
 * map makes Firefox reset the modules that have the mark, and it asserts that
 * none of them is linked. In Vitest's page that order is a matter of chance.
 *
 *   node force-crash.ts [on|off|default] [loads] [ms that copy.js is held]
 *     [the path of playwright-core]
 */
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

const [preference = 'on', loads = '10', hold = '300', library] =
  process.argv.slice(2);
const HOLD = Number(hold);
const { firefox } = await import(
  library ? pathToFileURL(`${library}/index.mjs`).href : 'playwright-core'
);

const FILES: Readonly<Record<string, string>> = {
  '/main.js': `import './copy.js';
const map = document.createElement('script');
map.type = 'importmap';
map.textContent = '{"imports":{"probe":"/probe"}}';
document.head.append(map);
document.title = 'map added';`,
  '/copy.js': `import './client.js';`,
  '/shared.js': `import './client.js';`,
  '/client.js': `import './env.js';`,
  '/env.js': '',
};

const server = createServer((request, response) => {
  const text = FILES[request.url ?? ''];

  response.setHeader(
    'content-type',
    text == null ? 'text/html' : 'text/javascript',
  );
  setTimeout(
    () => {
      response.end(
        text ??
          `<!doctype html><title>page</title>
<script type="module" src="/main.js"></script>
<link rel="modulepreload" href="/shared.js">`,
      );
    },
    request.url === '/copy.js' ? HOLD : 0,
  );
});

await new Promise<void>((resolve) => {
  server.listen(0, '127.0.0.1', resolve);
});

const { port } = server.address() as { port: number };
let crashes = 0;
let added = 0;
let version = '';

for (let load = 0; load < Number(loads); load += 1) {
  const browser = await firefox.launch({
    firefoxUserPrefs:
      preference === 'default'
        ? {}
        : { 'dom.multiple_import_maps.enabled': preference === 'on' },
  });

  version = browser.version();

  const page = await browser.newPage();
  const crashed = new Promise<'crash'>((resolve) => {
    page.on('crash', () => {
      resolve('crash');
    });
  });
  const finished = page
    .goto(`http://127.0.0.1:${port}/`)
    .then(() => page.title())
    .catch(() => crashed);
  const result = await Promise.race([crashed, finished]);

  crashes += result === 'crash' ? 1 : 0;
  added += result === 'map added' ? 1 : 0;
  await browser.close();
}

server.close();
console.log(
  `Firefox ${version}, preference ${preference}, copy.js held ${HOLD} ms: ${crashes} of ${loads} loads crashed, ${added} added the import map and went on`,
);
process.exit();
