// The scroll of a tab bar when a page loads: node tabs-load.mjs <dist> [<engine>], over a built
// site. A third argument leaves reading 3 out. A page "without roots" is the same page with its declarative roots taken out.
// 1. mx-tabs: its bar's position before the upgrade and after it.
// 2. How much of the selected tab is out of view once the page has loaded.
// 3. In Chromium, which elements of the component pages have something to scroll in their
//    declarative root, or on their host, before the upgrade.
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

const [dist, engine = 'chromium', only] = process.argv.slice(2);
process.env.SITE_ENGINE = engine;

const site = '../../../packages/site/tests/support';
const { serveSite } = await import(site + '/serve.ts');
const { launchBrowser, openPage } = await import(site + '/site.ts');
const { openState } = await import(site + '/snapshot.ts');

const server = await serveSite(dist);
const browser = await launchBrowser();
console.log('== ' + engine + ' ' + browser.version());

const NARROW = { width: 320, height: 800 };
const TABS = 'mx-tabs[layout=scrollable]';

/** Takes each declarative root out, with the ones inside it. */
const withoutRoots = (html) => {
  let text = '';
  let depth = 0;
  let from = 0;
  const templates = [];
  for (const { 0: tag, index } of html.matchAll(
    /<template\b[^>]*>|<\/template>/gu,
  )) {
    if (tag.startsWith('</')) {
      if (templates.pop()) {
        depth -= 1;
        if (depth === 0) from = index + tag.length;
      }
    } else {
      const isRoot = tag.includes('shadowrootmode');
      templates.push(isRoot);
      if (isRoot) {
        if (depth === 0) text += html.slice(from, index);
        depth += 1;
      }
    }
  }
  return text + html.slice(from);
};

/**
 * The site's scrollable mx-tabs has two tabs, which fit. Six of them don't: the selected one,
 * with its root and its marker, is the first or the last, and the other one stands five times.
 */
const withSixTabs = (html, isLast) => {
  const start = html.search(/<mx-tabs[^>]*layout="scrollable"/u);
  const first = html.indexOf('<mx-tab ', start);
  const second = html.indexOf('<mx-tab ', first + 1);
  const end = html.indexOf('<mx-tab-panel', second);
  const selected = html.slice(first, second);
  const others = html.slice(second, end).repeat(5);
  return (
    html.slice(0, first) +
    (isLast ? others + selected : selected + others) +
    html.slice(end)
  );
};

const readCut = (selector) => {
  const host = document.querySelector(selector);
  const view = host.shadowRoot.querySelector('.bar').getBoundingClientRect();
  const tab = host.querySelector('[selected]');
  const box = tab.shadowRoot.querySelector('.host').getBoundingClientRect();
  const seen = Math.min(box.right, view.right) - Math.max(box.left, view.left);
  return (
    Math.round(box.width - Math.max(0, seen)) +
    ' of ' +
    Math.round(box.width) +
    'px of "' +
    tab.textContent.trim() +
    '" out of view, the bar at ' +
    Math.round(host.shadowRoot.querySelector('.bar').scrollLeft)
  );
};

for (const order of ['containers', 'items']) {
  const page = await openState(browser, 'about:blank', 'held', NARROW);
  await page.route(
    (url) => url.pathname.endsWith('/'),
    async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        body: withSixTabs(await response.text(), false),
      });
    },
  );
  await page.goto(server.url + 'components/tabs/#variants');
  await page.waitForFunction(
    () => !document.documentElement.hasAttribute('data-fonts'),
  );
  await page.waitForTimeout(300);
  console.log(
    'mx-tabs of six tabs, ' + order + ' first, before the upgrade > after it:',
    await page.evaluate(
      async ([selector, order]) => {
        const bar = () =>
          document.querySelector(selector).shadowRoot.querySelector('.bar');
        const frames = async (count) => {
          for (let index = 0; index < count; index += 1)
            await new Promise(requestAnimationFrame);
        };
        bar().scrollLeft = 60;
        await frames(2);
        const before = bar().scrollLeft;
        window.__release(order);
        await frames(2);
        const first = bar().scrollLeft;
        await frames(30);
        return [before, first, bar().scrollLeft].map(Math.round).join(' > ');
      },
      [TABS, order],
    ),
  );
  await page.context().close();
}

for (const hasRoots of [true, false]) {
  for (const [name, path, selector, isLast] of [
    [
      'mx-link-tabs at #accessibility',
      'components/carousel/#accessibility',
      '.section-bar',
      false,
    ],
    [
      'mx-tabs with the last of six tabs selected in the HTML',
      'components/tabs/#variants',
      TABS,
      true,
    ],
  ]) {
    const page = await openPage(browser, { viewport: NARROW });
    await page.route(
      (url) => url.pathname.endsWith('/'),
      async (route) => {
        const response = await route.fetch();
        let html = await response.text();
        if (!hasRoots) html = withoutRoots(html);
        if (isLast) html = withSixTabs(html, true);
        await route.fulfill({ response, body: html });
      },
    );
    await page.goto(server.url + path);
    await page.waitForFunction(
      (tag) =>
        customElements.get(tag) &&
        !document.documentElement.hasAttribute('data-fonts'),
      isLast ? 'mx-tabs' : 'mx-link-tabs',
    );
    await page.waitForTimeout(1000);
    const roots = await page.evaluate(async () => {
      const text = await (await fetch(location.pathname)).text();
      return text.split('shadowrootmode').length - 1;
    });
    console.log(
      name +
        (hasRoots ? ', prerendered' : ', without roots') +
        ' (' +
        roots +
        ' roots in the file as served):',
      await page.evaluate(readCut, selector),
    );
    // The page selects another tab and then this one again, after the load.
    console.log(
      '  selected again by the page:',
      await page.evaluate(
        async ([selector, source]) => {
          const read = new Function('return ' + source)();
          const host = document.querySelector(selector);
          const tab = host.querySelector('[selected]');
          const other = host.querySelector(':scope > :not([selected])');
          const wait = () => new Promise((resolve) => setTimeout(resolve, 100));
          tab.selected = false;
          other.selected = true;
          await wait();
          other.selected = false;
          tab.selected = true;
          await wait();
          return read(selector);
        },
        [selector, readCut.toString()],
      ),
    );
    await page.context().close();
  }
}

if (engine === 'chromium' && !only) {
  const found = new Map();
  const pages = (
    await readdir(join(dist, 'components'), { withFileTypes: true })
  )
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => 'components/' + name + '/');
  for (const viewport of [NARROW, { width: 1280, height: 260 }]) {
    for (const path of ['', 'components/', ...pages]) {
      const page = await openState(
        browser,
        server.url + path,
        'held',
        viewport,
      );
      const names = await page.evaluate(() => {
        const names = [];
        const scrolls = (element) => {
          const { overflowX, overflowY } = getComputedStyle(element);
          return (
            (/auto|scroll/u.test(overflowX) &&
              element.scrollWidth > element.clientWidth + 1) ||
            (/auto|scroll/u.test(overflowY) &&
              element.scrollHeight > element.clientHeight + 1)
          );
        };
        const visit = (root) => {
          for (const element of root.querySelectorAll('*')) {
            if (!element.shadowRoot) continue;
            if (scrolls(element)) names.push(element.localName + ', its host');
            for (const inner of element.shadowRoot.querySelectorAll('*'))
              if (scrolls(inner))
                names.push(
                  element.localName +
                    ', its ' +
                    inner.localName +
                    '.' +
                    inner.className,
                );
            visit(element.shadowRoot);
          }
        };
        visit(document);
        return names;
      });
      for (const name of names) {
        const key = viewport.width + 'x' + viewport.height + ': ' + name;
        found.set(key, (found.get(key) ?? new Set()).add(path || 'Home'));
      }
      await page.context().close();
    }
  }
  for (const [key, paths] of found)
    console.log(
      key +
        ' on ' +
        paths.size +
        ' pages' +
        (paths.size < 4 ? ' (' + [...paths].join(', ') + ')' : ''),
    );
}
await browser.close();
await server.close();
