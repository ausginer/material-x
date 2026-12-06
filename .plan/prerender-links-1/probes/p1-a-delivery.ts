// P1-a: style delivery. On two builds of the site, one with a `<style>` in
// each root (the default) and one with a `<link>` (`MX_PRERENDER_STYLES=link`):
//
// 1. the pages' weight, raw, gzip and brotli, and the same page without the
//    prototype's additions, which the probe strips from the inline build;
// 2. what a root draws before its styles arrive: with scripts off and the
//    linked sheets held back, the anchors' computed styles and a frame's
//    pixels, then the same once the sheets arrive;
// 3. what the scripts change: each link element's anchor box with scripts
//    off, and with scripts on once both elements are defined.
//
// `node .plan/prerender-links-1/probes/p1-a-delivery.ts <inline dist> <link dist>`
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import type { Page } from 'playwright';
import { differingPixels, ENGINES, serve } from './support.ts';

const [inlineDir, linkDir] = process.argv.slice(2) as [string, string];
const PAGES = ['index.html', 'components/index.html'];
const LINKED = [
  'mx-styles/mx-link-button.css',
  'mx-styles/mx-navigation-item.css',
];

function sizes(text: string): string {
  const bytes = Buffer.from(text);

  return `${bytes.length} raw, ${gzipSync(bytes, { level: 9 }).length} gzip, ${
    brotliCompressSync(bytes).length
  } brotli`;
}

/** The inline page without the roots, the marker and the `@property` rules. */
function withoutPrototype(html: string): string {
  return html
    .replaceAll(/<template shadowrootmode[^]*?<\/template>/gu, '')
    .replaceAll(/<style>@property[^<]*<\/style>/gu, '')
    .replaceAll(/ data-mx-state="[^"]*"/gu, '');
}

console.log('## 1. Weight');
for (const page of PAGES) {
  const inline = await readFile(join(inlineDir, page), 'utf8');
  const linked = await readFile(join(linkDir, page), 'utf8');
  console.log(`${page}`);
  console.log(`  without the prototype: ${sizes(withoutPrototype(inline))}`);
  console.log(`  inline <style>:        ${sizes(inline)}`);
  console.log(`  <link>:                ${sizes(linked)}`);
  console.log(`  roots: ${(inline.match(/shadowrootmode/gu) ?? []).length}`);
}
for (const sheet of LINKED) {
  console.log(
    `${sheet}: ${sizes(await readFile(join(linkDir, sheet), 'utf8'))}`,
  );
}

const SELECTOR = 'mx-link-button, mx-navigation-item';

type Anchor = Readonly<{ tag: string; box: string; style: string }>;

async function anchors(page: Page): Promise<Anchor[]> {
  return await page.evaluate((selector) => {
    return [...document.querySelectorAll(selector)].map((host) => {
      const anchor = host.shadowRoot?.querySelector('.host');

      if (!anchor) {
        return {
          tag: host.localName,
          box: 'none',
          style: `not parsed: ${host.shadowRoot ? 'a root with no anchor' : 'no root'}`,
        };
      }

      const rect = anchor.getBoundingClientRect();
      const style = getComputedStyle(anchor);

      return {
        tag: host.localName,
        box: [rect.x, rect.y, rect.width, rect.height]
          .map((n) => Math.round(n))
          .join(','),
        style: `display ${style.display}, text-decoration ${style.textDecorationLine}, color ${style.color}`,
      };
    });
  }, SELECTOR);
}

/** Holds back the requests whose path ends with `.css` under `mx-styles/`. */
function holdSheets(page: Page): () => void {
  const held: Array<() => void> = [];
  let isReleased = false;

  void page.route('**/mx-styles/*.css', async (route) => {
    if (!isReleased) {
      await new Promise<void>((resolve) => held.push(resolve));
    }

    await route.continue();
  });

  return () => {
    isReleased = true;
    for (const release of held) {
      release();
    }
  };
}

async function blockFonts(page: Page): Promise<void> {
  await page.route(/fonts\.(googleapis|gstatic)\.com/u, async (route) => {
    await route.abort();
  });
}

for (const [engine, type] of Object.entries(ENGINES)) {
  const browser = await type.launch();
  const inline = await serve(inlineDir);
  const linked = await serve(linkDir);
  console.log(`\n## ${engine}`);

  // 2. Before the styles arrive.
  for (const [mode, server] of [
    ['inline', inline],
    ['link', linked],
  ] as const) {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await blockFonts(page);
    const release = holdSheets(page);
    await page.goto(server.url, { waitUntil: 'commit' });
    // A held sheet stands for a slow one: a second after the response starts.
    await page.waitForTimeout(1000);
    const readyState = await page.evaluate(() => document.readyState);
    const early = await anchors(page);
    const parsed = await page.evaluate(() => ({
      hosts: document.querySelectorAll('mx-link-button, mx-navigation-item')
        .length,
      body: document.body?.querySelectorAll('*').length ?? 0,
    }));
    const earlyImage = await page
      .screenshot({ timeout: 5000 })
      .catch((error: Error) => error.message.split('\n')[0]!);
    release();
    await page.waitForLoadState('load');
    // Firefox and WebKit fire `load` before a root's sheet applies.
    for (let tries = 0; tries < 100; tries += 1) {
      const isApplied = await page.evaluate(() =>
        [
          ...document.querySelectorAll('mx-link-button, mx-navigation-item'),
        ].every((host) =>
          [...(host.shadowRoot?.querySelectorAll('link') ?? [])].every(
            (link) => link.sheet !== null,
          ),
        ),
      );

      if (isApplied) {
        break;
      }

      await page.waitForTimeout(50);
    }
    const late = await anchors(page);
    const lateImage = await page.screenshot();
    const [button, item] = [
      early.findIndex((a) => a.tag === 'mx-link-button'),
      early.findIndex((a) => a.tag === 'mx-navigation-item'),
    ];
    console.log(
      `2. ${mode}, scripts off, 1 s after the response with the linked sheets held: readyState ${readyState}, ${parsed.hosts} link hosts and ${parsed.body} body elements parsed`,
    );
    for (const i of [button, item].filter((i) => i >= 0)) {
      console.log(
        `  ${early[i]!.tag}: box ${early[i]!.box}; ${early[i]!.style}`,
      );
      console.log(`    once loaded: box ${late[i]!.box}; ${late[i]!.style}`);
    }
    if (item < 0) {
      console.log('  mx-navigation-item: not parsed');
    }
    console.log(
      `  pixels that differ, held to loaded: ${
        typeof earlyImage === 'string'
          ? `no frame while held (${earlyImage})`
          : differingPixels(earlyImage, lateImage)
      }`,
    );
    await context.close();
  }

  // 3. Scripts off against scripts on.
  for (const [path, width] of [
    ['', 1280],
    ['', 412],
    ['components/', 1280],
    ['components/', 800],
  ] as const) {
    const read = async (
      javaScriptEnabled: boolean,
    ): Promise<readonly [Anchor[], Buffer]> => {
      const context = await browser.newContext({
        javaScriptEnabled,
        viewport: { width, height: 800 },
      });
      const page = await context.newPage();
      await blockFonts(page);
      await page.goto(`${inline.url}${path}`, { waitUntil: 'load' });

      if (javaScriptEnabled) {
        await page.evaluate(async () => {
          await customElements.whenDefined('mx-link-button');
          await customElements.whenDefined('mx-navigation-item');
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          );
        });
      }

      const result = await anchors(page);
      const image = await page.screenshot();
      await context.close();

      return [result, image];
    };
    const [off, offImage] = await read(false);
    const [on, onImage] = await read(true);
    const moved = off.flatMap((anchor, i) =>
      anchor.box === on[i]!.box
        ? []
        : [`${anchor.tag}#${i} ${anchor.box} -> ${on[i]!.box}`],
    );
    const boxes = on.flatMap(({ box }) => {
      const [x, y, w, h] = box.split(',').map(Number) as [
        number,
        number,
        number,
        number,
      ];

      return box === 'none' ? [] : [{ x, y, width: w, height: h }];
    });
    console.log(
      `3. /${path}, width ${width}: ${off.length} anchors, ${moved.length} differ with scripts on; pixels that differ: ${differingPixels(offImage, onImage)}; in the anchors' boxes: ${differingPixels(offImage, onImage, boxes)}`,
    );
    for (const line of moved) {
      console.log(`  ${line}`);
    }
  }

  await inline.close();
  await linked.close();
  await browser.close();
}
