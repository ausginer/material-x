// P1-e: what an HTML parser without a browser, as a crawler or a link checker
// uses, reads from a prerendered page: parse5, the WHATWG parser that jsdom
// and many tools build on, and cheerio, a jQuery-like reader on parse5.
//
// `node .plan/prerender-links-1/probes/p1-e-crawlers.ts <dist>...`
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { load } from 'cheerio';
import { parse } from 'parse5';
import type { DefaultTreeAdapterMap } from 'parse5';

type Node = DefaultTreeAdapterMap['node'];
type Element = DefaultTreeAdapterMap['element'];

const dirs = process.argv.slice(2);

function* walk(node: Node, intoTemplates: boolean): Generator<Element> {
  if ('tagName' in node) {
    yield node;

    if (node.tagName === 'template' && intoTemplates) {
      yield* walk(
        (node as DefaultTreeAdapterMap['template']).content as unknown as Node,
        true,
      );
    }
  }

  for (const child of 'childNodes' in node ? node.childNodes : []) {
    yield* walk(child, intoTemplates);
  }
}

const attribute = (element: Element, name: string): string | undefined =>
  element.attrs.find((attr) => attr.name === name)?.value;

for (const [dir, page] of dirs.flatMap((dir) =>
  ['index.html', 'components/index.html'].map((page) => [dir, page] as const),
)) {
  const html = await readFile(join(dir, page), 'utf8');
  const document = parse(html);
  const tree = [...walk(document, false)];
  const all = [...walk(document, true)];
  const hosts = tree.filter((e) =>
    /^mx-(link-button|navigation-item)$/u.test(e.tagName),
  );
  const templates = tree.filter(
    (e) =>
      e.tagName === 'template' && attribute(e, 'shadowrootmode') !== undefined,
  );
  const anchors = (elements: Element[]): string[] =>
    elements
      .filter((e) => e.tagName === 'a' && attribute(e, 'href') !== undefined)
      .map((e) => attribute(e, 'href')!);

  console.log(`## ${dir.split('/').at(-1)}/${page}`);
  console.log(
    `parse5: ${hosts.length} link hosts, ${templates.length} <template shadowrootmode> in the tree`,
  );
  console.log(`  <a href> in the tree: ${anchors(tree).length}`);
  console.log(`  <a href> with the templates' content: ${anchors(all).length}`);
  console.log(
    `  host hrefs: ${hosts.map((h) => attribute(h, 'href')).join(' ')}`,
  );
  const fromTemplates = anchors(all).filter(
    (href) => !anchors(tree).includes(href),
  );
  console.log(`  hrefs only in the templates: ${fromTemplates.join(' ')}`);

  const $ = load(html);
  console.log(
    `cheerio: $('a[href]') ${$('a[href]').length}, $('[href]') ${$('[href]').length}, $('template a[href]') ${$('template a[href]').length}`,
  );
  const text = $('mx-link-button').first().text().trim();
  console.log(
    `  text of the first link button, ${text.length} characters: ${JSON.stringify(`${text.slice(0, 60)}…${text.slice(-20)}`)}`,
  );
  console.log(`  the text includes the root's CSS: ${text.includes('{')}`);
}

// What a crawler that renders reads, as a browser's accessibility tree gives
// it: the links' roles and names, with scripts off and on.
const { ENGINES, serve } = await import('./support.ts');

for (const [engine, type] of Object.entries(ENGINES)) {
  const browser = await type.launch();
  const server = await serve(dirs[0]!);

  for (const javaScriptEnabled of [false, true]) {
    const context = await browser.newContext({ javaScriptEnabled });
    const page = await context.newPage();
    await page.route(/fonts\.(googleapis|gstatic)\.com/u, async (route) => {
      await route.abort();
    });
    await page.goto(server.url);

    if (javaScriptEnabled) {
      await page.evaluate(async () => {
        await customElements.whenDefined('mx-link-button');
        await customElements.whenDefined('mx-navigation-item');
      });
    }

    const snapshots = await Promise.all(
      [
        'mx-top-app-bar mx-link-button',
        'mx-navigation-rail mx-navigation-item',
      ].map(async (selector) =>
        (await page.locator(selector).first().ariaSnapshot()).replaceAll(
          '\n',
          ' ',
        ),
      ),
    );
    const links = await page.getByRole('link').count();
    console.log(
      `${engine}, scripts ${javaScriptEnabled ? 'on' : 'off'}: ${links} links by role; ${snapshots.join(' | ')}`,
    );
    await context.close();
  }

  await server.close();
  await browser.close();
}
