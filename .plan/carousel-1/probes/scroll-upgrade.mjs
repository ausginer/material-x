// What the upgrade does to a scroll position from before it: node scroll-upgrade.mjs <dist>
// [<engine>], over a built site.
// 1. Each element of the site that scrolls: its position before the upgrade, in the first frame
//    once its resize observers have run, and at the end, with the items' visible boxes of a
//    carousel. Then the carousel with a repair made in the upgrade: the position is read before
//    the root is replaced, and set again in the first frame, after the first arrangement.
// 2. Why WebKit loses it in the layouts that aren't arranged: a plain element with the
//    carousel's sheets, whose constructor does one thing more in each run.
// 3. Back and reload, and the address of an item.
// 4. The section bar's selected tab in a narrow window.
// 5. In Chromium, the time from the first frame with the carousel to its definition.
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { gzipSync } from 'node:zlib';

const [dist, engine = 'chromium'] = process.argv.slice(2);
process.env.SITE_ENGINE = engine;

const site = '../../../packages/site/tests/support';
const { serveSite } = await import(`${site}/serve.ts`);
const { launchBrowser, openPage } = await import(`${site}/site.ts`);
const { openState } = await import(`${site}/snapshot.ts`);

const server = await serveSite(dist);
const browser = await launchBrowser();
console.log(`== ${engine} ${browser.version()}`);

const WIDE = { width: 1280, height: 900 };
const PAGE = 'components/carousel/';
const PLAYGROUND = '.playground-instance > mx-carousel';
const variant = (layout) => `mx-carousel[layout=${layout}]`;

const CASES = [
  ['multi-browse', PAGE, WIDE, PLAYGROUND, null, 'scrollLeft', 388],
  ['hero', `${PAGE}#variants`, WIDE, variant('hero'), null, 'scrollLeft', 324],
  [
    'center-aligned-hero',
    `${PAGE}#variants`,
    WIDE,
    variant('center-aligned-hero'),
    null,
    'scrollLeft',
    260,
  ],
  [
    'uncontained',
    `${PAGE}#variants`,
    WIDE,
    variant('uncontained'),
    null,
    'scrollLeft',
    426,
  ],
  [
    'full-screen',
    `${PAGE}#variants`,
    WIDE,
    variant('full-screen'),
    null,
    'scrollTop',
    474,
  ],
];
const OTHERS = [
  [
    'mx-link-tabs at 320px',
    PAGE,
    { width: 320, height: 800 },
    '.section-bar',
    '.bar',
    'scrollLeft',
    60,
  ],
  [
    'mx-navigation-rail, 260px high',
    'components/',
    { width: 1280, height: 260 },
    '.frame > mx-navigation-rail',
    null,
    'scrollTop',
    80,
  ],
];

const readUpgrade = async ([selector, inner, key, to, order]) => {
  const host = document.querySelector(selector);
  const scroller = () => (inner ? host.shadowRoot.querySelector(inner) : host);
  const frames = async (count) => {
    for (let index = 0; index < count; index += 1)
      await new Promise(requestAnimationFrame);
  };
  const read = () => {
    const position = Math.round(scroller()[key]);
    if (host.localName !== 'mx-carousel') return String(position);
    const start = key === 'scrollTop' ? 'top' : 'left';
    const size = key === 'scrollTop' ? 'height' : 'width';
    const from = host.getBoundingClientRect()[start];
    const boxes = [...host.children]
      .map((item) =>
        item.shadowRoot.querySelector('button').getBoundingClientRect(),
      )
      .map((box) => [Math.round(box[start] - from), Math.round(box[size])])
      .filter(([place, length]) => place + length > 1 && place < 411);
    return `${position} [${boxes.map((box) => box.join('+')).join(' ')}]`;
  };
  scroller()[key] = to;
  await frames(2);
  const seen = [read()];
  window.__release(order);
  await frames(1);
  await new Promise((resolve) => {
    new window.NativeResizeObserver((_, observer) => {
      observer.disconnect();
      seen.push(read());
      resolve();
    }).observe(document.documentElement);
  });
  await frames(30);
  return [...seen, read()].join(' > ');
};

for (const isRepaired of [false, true]) {
  for (const [name, path, viewport, selector, inner, key, to] of isRepaired
    ? CASES
    : [...CASES, ...OTHERS]) {
    for (const order of ['containers', 'items']) {
      const page = await openState(browser, 'about:blank', 'held', viewport);
      await page.addInitScript((repair) => {
        const Native = ResizeObserver;
        window.NativeResizeObserver = Native;
        if (!repair) return;
        const attach = Element.prototype.attachShadow;
        Element.prototype.attachShadow = function attachShadow(init) {
          if (this.localName === 'mx-carousel' && this.shadowRoot) {
            const { scrollLeft, scrollTop } = this;
            // After the constructor, so that it runs after the carousel's own observer.
            queueMicrotask(() => {
              new Native((_, observer) => {
                observer.disconnect();
                Object.assign(this, { scrollLeft, scrollTop });
              }).observe(this);
            });
          }
          return attach.call(this, init);
        };
      }, isRepaired);
      await page.goto(server.url + path);
      await page.waitForFunction(
        () => !document.documentElement.hasAttribute('data-fonts'),
      );
      await page.waitForTimeout(300);
      console.log(
        `${name}, ${order} first${isRepaired ? ', repaired' : ''}:`,
        await page.evaluate(readUpgrade, [selector, inner, key, to, order]),
      );
      await page.context().close();
    }
  }
}

for (const step of [
  'nothing more',
  'a layout before its states',
  'a ScrollTimeline before its states',
]) {
  const page = await openPage(browser, { viewport: WIDE });
  await page.addInitScript(() => {
    window.nativeDefine = customElements.define.bind(customElements);
    customElements.define = () => {};
  });
  await page.goto(`${server.url}${PAGE}#variants`);
  await page.waitForTimeout(500);
  console.log(
    `a plain element as uncontained, ${step}:`,
    await page.evaluate(async (what) => {
      const host = document.querySelector('mx-carousel[layout=uncontained]');
      const frames = async (count) => {
        for (let index = 0; index < count; index += 1)
          await new Promise(requestAnimationFrame);
      };
      host.scrollLeft = 426;
      await frames(2);
      const before = host.scrollLeft;
      const texts = [...host.shadowRoot.querySelectorAll('style')].map(
        ({ textContent }) =>
          textContent.replaceAll(
            /\[data-snapshot-state~="?([^"\]]+)"?\]/gu,
            ':state($1)',
          ),
      );
      window.nativeDefine(
        'mx-carousel',
        class extends HTMLElement {
          static observedAttributes = ['layout'];
          #internals = this.attachInternals();
          constructor() {
            super();
            const root = this.attachShadow({ mode: 'open' });
            root.adoptedStyleSheets = texts.map((text) => {
              const sheet = new CSSStyleSheet();
              sheet.replaceSync(text);
              return sheet;
            });
            root.append(document.createElement('slot'));
            if (what.startsWith('a layout')) void this.scrollWidth;
            if (what.startsWith('a ScrollTimeline'))
              new ScrollTimeline({ source: this, axis: 'inline' });
          }
          attributeChangedCallback(_, old, layout) {
            this.#internals.states.add(layout);
          }
        },
      );
      await frames(10);
      return `${before} > ${host.scrollLeft}`;
    }, step),
  );
  await page.context().close();
}

for (const how of ['back', 'reload']) {
  const page = await openPage(browser, {
    viewport: WIDE,
    javaScriptEnabled: false,
  });
  await page.goto(server.url + PAGE);
  await page.locator(PLAYGROUND).evaluate((carousel) => {
    carousel.scrollLeft = 388;
  });
  await page.waitForTimeout(400);
  if (how === 'reload') {
    await page.reload();
  } else {
    await page.goto(`${server.url}components/`);
    await page.goBack();
  }
  await page.waitForTimeout(800);
  console.log(
    `${how}, scripts off: ${await page.locator(PLAYGROUND).evaluate((carousel) => carousel.scrollLeft)}`,
  );
  await page.context().close();
}

{
  const page = await openState(browser, 'about:blank', 'held', WIDE);
  await page.route(`**/${PAGE}`, async (route) => {
    const response = await route.fetch();
    const html = await response.text();
    const start = html.indexOf('playground-instance');
    let count = 0;
    const named = html
      .slice(start)
      .replaceAll('<mx-carousel-button-item', (tag) => {
        count += 1;
        return count === 4 ? `${tag} id="fourth"` : tag;
      });
    await route.fulfill({ response, body: html.slice(0, start) + named });
  });
  await page.goto(`${server.url}${PAGE}#fourth`);
  await page.waitForTimeout(600);
  const read = () =>
    page.locator(PLAYGROUND).evaluate((carousel) => carousel.scrollLeft);
  const before = await read();
  await page.evaluate(() => window.__release('containers'));
  await page.waitForTimeout(800);
  console.log(`the address of the fourth item: ${before} > ${await read()}`);
  await page.context().close();
}

for (const width of [320, 412]) {
  for (const how of ['pressed before the upgrade', 'opened at its address']) {
    const isPressed = how.startsWith('pressed');
    const page = await openState(
      browser,
      `${server.url}${PAGE}${isPressed ? '' : '#accessibility'}`,
      isPressed ? 'held' : 'on',
      { width, height: 800 },
    );
    const read = () =>
      page.locator('.section-bar').evaluate((bar) => {
        const tab = bar.querySelector('[selected]');
        const { right, width: whole } = tab.shadowRoot
          .querySelector('a')
          .getBoundingClientRect();
        const view = bar.shadowRoot
          .querySelector('.bar')
          .getBoundingClientRect();
        return `${Math.max(0, Math.round(right - view.right))} of ${Math.round(whole)}px out of view`;
      });
    let before = '';
    if (isPressed) {
      await page.locator('.section-bar').evaluate((bar) => {
        bar.shadowRoot.querySelector('.bar').scrollLeft = 999;
        [...bar.children].at(-1).shadowRoot.querySelector('a').click();
      });
      before = `${await read()} > `;
      await page.evaluate(() => window.__release('containers'));
      await page.waitForTimeout(800);
    }
    console.log(`the last tab at ${width}px, ${how}: ${before}${await read()}`);
    await page.context().close();
  }
}

if (engine === 'chromium') {
  const TYPES = {
    '.css': 'text/css',
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
  };
  const base = '/material-x/';
  const zipped = createServer(async (request, response) => {
    try {
      let path = join(
        dist,
        decodeURIComponent(
          new URL(request.url, 'http://localhost').pathname.slice(base.length),
        ),
      );
      if ((await stat(path)).isDirectory()) path = join(path, 'index.html');
      const body = gzipSync(await readFile(path));
      response
        .writeHead(200, {
          'content-type': TYPES[extname(path)] ?? 'application/octet-stream',
          'content-encoding': 'gzip',
        })
        .end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve) => zipped.listen(0, '127.0.0.1', resolve));
  const address = `http://127.0.0.1:${zipped.address().port}${base}${PAGE}`;

  for (const [name, kilobits, latency] of [
    ['no limit', 0, 0],
    ['9 Mbit/s, 60 ms', 9000, 60],
    ['1.6 Mbit/s, 150 ms', 1600, 150],
    ['400 kbit/s, 400 ms', 400, 400],
  ]) {
    const windows = [];
    for (let run = 0; run < 3; run += 1) {
      const page = await openPage(browser, { viewport: WIDE });
      const session = await page.context().newCDPSession(page);
      await session.send('Network.enable');
      if (kilobits > 0) {
        await session.send('Network.emulateNetworkConditions', {
          offline: false,
          latency,
          downloadThroughput: kilobits * 125,
          uploadThroughput: kilobits * 125,
        });
      }
      await page.addInitScript((selector) => {
        window.times = {};
        void customElements.whenDefined('mx-carousel').then(() => {
          window.times.defined = performance.now();
        });
        const look = () => {
          if (
            document.querySelector(selector) &&
            !document.documentElement.hasAttribute('data-fonts')
          ) {
            window.times.shown = performance.now();
          } else {
            requestAnimationFrame(look);
          }
        };
        requestAnimationFrame(look);
      }, PLAYGROUND);
      await page.goto(address, { timeout: 100_000 });
      await page.waitForFunction(
        () => window.times.defined && window.times.shown,
      );
      windows.push(
        await page.evaluate(() =>
          Math.round(window.times.defined - window.times.shown),
        ),
      );
      await page.context().close();
    }
    console.log(`shown until defined, ${name}: ${windows.join(', ')} ms`);
  }
  zipped.close();
}

await browser.close();
await server.close();
