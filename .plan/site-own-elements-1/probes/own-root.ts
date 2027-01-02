/*
 * The architect's probe for #1265, on the owner's answer of 2027-01-01: the
 * group of seeds with a shadow root and styles of its own. The markup is the
 * built Home's, in a <template> child, and the site's own snapshot serializes
 * the root. Two forms read what a visitor does before the upgrade:
 * - "kept": the element keeps the root that the HTML gave it, and builds one
 *   from its <template> where there is none;
 * - "replaced": it attaches over that root with useShadowDOM, as material-x's
 *   elements do, and carries the checked radio over.
 * "light" is the group as it is at 0c07558e1, for the look and the names.
 *
 * Run from the repository's root, after a build of core, material-x and the
 * site:
 *   node .plan/site-own-elements-1/probes/own-root.ts <chromium|firefox|webkit>
 */
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { brotliCompressSync } from 'node:zlib';
import * as playwright from 'playwright';
import { serializePages } from '../../../packages/site/src/snapshot/snapshot.ts';

const ROOT = join(import.meta.dirname, '../../..');
const engine = (process.argv[2] ?? 'chromium') as
  | 'chromium'
  | 'firefox'
  | 'webkit';
const read = (path: string) => readFile(join(ROOT, path), 'utf8');

const home = await read('packages/site/dist/material-x/index.html');
const start = home.indexOf('<site-seeds', home.indexOf('class="recolor"'));
const group = home.slice(start, home.indexOf('</site-seeds>', start));
// The icon is a span here, because the group is what is read.
const labels = group
  .slice(group.indexOf('>') + 1)
  .replaceAll(/<template[\s\S]*?<\/template>/gu, '')
  .replaceAll('mx-icon', 'i');
const controls = /<div class="controls"[^>]*>/u.exec(home)![0];
const source = (await read('packages/site/src/picker/controls.styles.css'))
  .replaceAll(/\/\*[\s\S]*?\*\//gu, '')
  .replaceAll('mx-icon', 'i');
const lightCSS = source.replaceAll('site-seeds', 'x-light');
const rootCSS = source
  .slice(source.indexOf('site-seeds {'), source.indexOf('.dark {'))
  .replaceAll(/site-seeds:state\(keyed\)/gu, ':host(:state(keyed))')
  .replaceAll('site-seeds', ':host');
const pageCSS = [
  await read('packages/site/dist/theme.css'),
  await read('packages/material-x/shape/cookie-9-sided.css'),
  'body{margin:20px;font:16px sans-serif}',
].join('\n');

const A11Y = 'role="radiogroup" aria-label="Seed color"';
const html = (content: string, css = '') =>
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>probe</title><style>' +
  pageCSS +
  css +
  '</style></head><body>' +
  content +
  '<script type="module" src="/probe.js"></script></body></html>';
const host = (tag: string, id: string) =>
  controls +
  '<' +
  tag +
  ' id="' +
  id +
  '" ' +
  A11Y +
  '><template>' +
  labels +
  '</template></' +
  tag +
  '></div>';
const withRoot = (tag: string) =>
  html(
    host(tag, 'bar') +
      '<div id="popover"><template>' +
      host(tag, 'picker') +
      '</template></div>',
  );

const pages: Record<string, string> = {
  'light.html': html(
    controls + '<x-light id="bar" ' + A11Y + '>' + labels + '</x-light></div>',
    lightCSS,
  ),
  'kept.html': withRoot('x-kept'),
  'replaced.html': withRoot('x-replaced'),
};
const MODULE =
  'const css = ' +
  JSON.stringify(rootCSS) +
  ';' +
  `
import { ControlledElement } from '/element.js';
import { useShadowDOM } from '/controllers/useShadowDOM.js';
const sheet = new CSSStyleSheet();
sheet.replaceSync(css);
class Seeds extends ControlledElement {
  get chosen() { return this.shadowRoot.querySelector('input:checked'); }
  get value() { return this.chosen.value; }
  focus() { this.chosen.focus(); }
  listen() {
    this.shadowRoot.addEventListener('change', () =>
      this.dispatchEvent(new Event('change', { bubbles: true })));
  }
}
customElements.define('x-light', class extends ControlledElement {});
customElements.define('x-kept', class extends Seeds {
  constructor() {
    super();
    const root = this.shadowRoot;
    if (root) {
      for (const style of root.querySelectorAll('style')) style.remove();
      root.adoptedStyleSheets = [sheet];
    } else {
      useShadowDOM(this, [this.querySelector('template')], [sheet]);
    }
    this.listen();
  }
});
customElements.define('x-replaced', class extends Seeds {
  constructor() {
    super();
    const early = this.shadowRoot?.querySelector('input:checked')?.value;
    useShadowDOM(this, [this.querySelector('template')], [sheet]);
    if (early) this.shadowRoot.querySelector('input[value="' + early + '"]').checked = true;
    this.listen();
  }
});
`;

const dir = await mkdtemp(join(tmpdir(), 'own-root-'));
const print = (name: string, value: unknown) => {
  process.stdout.write(
    '  ' +
      name +
      ': ' +
      (typeof value === 'string' ? value : JSON.stringify(value)) +
      '\n',
  );
};

try {
  await cp(join(ROOT, 'packages/core/element.js'), join(dir, 'element.js'));
  for (const part of ['controllers', 'utils']) {
    await cp(join(ROOT, 'packages/core', part), join(dir, part), {
      recursive: true,
    });
  }
  await writeFile(join(dir, 'probe.js'), MODULE);
  for (const [name, text] of Object.entries(pages)) {
    await writeFile(join(dir, name), text);
  }

  const serialized = await serializePages(dir, '/');

  // A root that Astro itself would write, in a build of its own.
  const own = await mkdtemp(join(tmpdir(), 'own-root-page-'));
  await cp(dir, own, { recursive: true });
  for (const name of Object.keys(pages)) await rm(join(own, name));
  await writeFile(
    join(own, 'page.html'),
    pages['kept.html']!.replace(
      '<template>',
      '<template shadowrootmode="open">',
    ),
  );
  try {
    await serializePages(own, '/');
    print('a root that the page itself declares', 'serialized');
  } catch (error) {
    print(
      'a root that the page itself declares, in the snapshot',
      String(error).slice(0, 400),
    );
  } finally {
    await rm(own, { recursive: true });
  }

  const SCRIPT = '<script type="module" src="/probe.js"></script>';
  // What a visitor gets, with the module held back until the probe adds it.
  const served = new Map<string, string>();
  for (const [name, text] of serialized) {
    served.set('/' + name, text.replace(SCRIPT, ''));
    served.set('/raw-' + name, pages[name]!.replace(SCRIPT, ''));
  }

  const server = createServer((request, response) => {
    void (async () => {
      const path = request.url ?? '/';
      const text = served.get(path);
      if (text !== undefined) {
        response.writeHead(200, { 'content-type': 'text/html' }).end(text);
        return;
      }
      try {
        const body = await readFile(join(dir, path));
        response
          .writeHead(200, { 'content-type': 'text/javascript' })
          .end(body);
      } catch {
        response.writeHead(404).end();
      }
    })();
  });
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  const browser = await playwright[engine].launch();
  const { port } = server.address() as AddressInfo;
  const open = async (name: string) => {
    const page = await browser.newPage({
      viewport: { width: 400, height: 200 },
    });
    await page.goto('http://127.0.0.1:' + port + '/' + name);
    return page;
  };
  const upgrade = async (page: playwright.Page) => {
    await page.addScriptTag({ type: 'module', url: '/probe.js' });
    await page.waitForFunction(() =>
      document.querySelector('#bar')!.matches(':defined'),
    );
  };
  const state = (page: playwright.Page) =>
    page.evaluate(() => {
      const bar = document.querySelector('#bar')!;
      const root = (bar.shadowRoot ?? bar) as ShadowRoot;
      const focused = (bar.shadowRoot ?? document)
        .activeElement as HTMLInputElement | null;
      const chosen = root.querySelector<HTMLInputElement & { mark?: true }>(
        'input:checked',
      )!;
      return {
        checked: chosen.value,
        focused: focused?.value ?? null,
        ring: focused?.matches(':focus-visible') ?? false,
        sameRadio: chosen.mark === true,
      };
    });
  const mark = (page: playwright.Page) =>
    page.evaluate(() => {
      const bar = document.querySelector('#bar')!;
      for (const input of (bar.shadowRoot ?? bar).querySelectorAll('input')) {
        (input as HTMLInputElement & { mark?: true }).mark = true;
      }
    });
  const radio = (page: playwright.Page, id: string) =>
    page.locator('#bar input[value="' + id + '"]');

  process.stdout.write(engine + ' ' + browser.version() + '\n');
  const looks: Record<string, Buffer[]> = {};
  const names: Record<string, string> = {};

  for (const form of ['light', 'kept', 'replaced']) {
    process.stdout.write(form + '\n');

    let page = await open(form + '.html');
    await mark(page);
    await radio(page, 'blue').click();
    await upgrade(page);
    await page.waitForTimeout(50);
    print('a press before the upgrade', await state(page));
    await page.close();

    page = await open(form + '.html');
    await mark(page);
    await radio(page, 'green').focus();
    await page.keyboard.press('ArrowRight');
    const before = await state(page);
    await upgrade(page);
    await page.waitForTimeout(50);
    print('an arrow key, before', before);
    print('an arrow key, after', await state(page));
    await page.close();

    page = await open(form + '.html');
    await mark(page);
    await radio(page, 'blue').hover();
    await page.mouse.down();
    await upgrade(page);
    await page.mouse.up();
    await page.waitForTimeout(50);
    print('a press held over the upgrade', await state(page));
    await page.close();

    page = await open(form + '.html');
    const turning = () =>
      page.evaluate(() => {
        const bar = document.querySelector('#bar')!;
        return [...(bar.shadowRoot ?? bar).querySelectorAll('.shape')].flatMap(
          (shape) => shape.getAnimations(),
        ).length;
      });
    // Slow enough that the upgrade comes while the swatch turns.
    await page.evaluate(() => {
      const bar = document.querySelector('#bar')!;
      for (const shape of (bar.shadowRoot ?? bar).querySelectorAll<HTMLElement>(
        '.shape',
      )) {
        shape.style.transitionDuration = '20s';
      }
    });
    await radio(page, 'blue').click();
    const turns = await turning();
    await upgrade(page);
    print('turning swatches before and after the upgrade', [
      turns,
      await turning(),
    ]);
    await page.close();

    page = await open(form + '.html');
    const atRest = await page.screenshot();
    await upgrade(page);
    const moving = await page.evaluate(() => {
      const bar = document.querySelector('#bar')!;
      return [document, ...(bar.shadowRoot ? [bar.shadowRoot] : [])].flatMap(
        (root) => root.getAnimations(),
      ).length;
    });
    const upgraded = await page.screenshot();
    looks[form] = [atRest, upgraded];
    names[form] = await page.locator('#bar').ariaSnapshot();
    print('animations at the upgrade', moving);
    print(
      'the picture before the upgrade is the one after',
      atRest.equals(upgraded),
    );

    await page.evaluate(() => {
      const seen: string[] = [];
      (window as unknown as { seen: string[] }).seen = seen;
      const bar = document.querySelector('#bar') as HTMLElement & {
        value?: string;
      };
      bar.addEventListener('change', () => seen.push(bar.value ?? 'change'));
    });
    await radio(page, 'coral').click();
    print(
      'change at the host',
      await page.evaluate(() => (window as unknown as { seen: string[] }).seen),
    );

    if (form !== 'light') {
      print(
        'the group in the popover: chosen, focused, and the bar after a pick in it',
        await page.evaluate(() => {
          const popover = document.querySelector('#popover')!;
          popover.append(
            popover.querySelector('template')!.content.cloneNode(true),
          );
          const picker = document.querySelector<
            HTMLElement & { value: string }
          >('#picker')!;
          const bar = document.querySelector<HTMLElement & { value: string }>(
            '#bar',
          )!;
          const first = picker.value;
          picker.focus();
          const focused = (picker.shadowRoot!.activeElement as HTMLInputElement)
            .value;
          picker
            .shadowRoot!.querySelector<HTMLInputElement>(
              'input[value="violet"]',
            )!
            .click();
          return [first, focused, picker.value, bar.value];
        }),
      );
    }
    await page.close();

    if (form !== 'light') {
      page = await open(form + '.html');
      await page.evaluate(() => {
        document
          .querySelector('#bar')!
          .shadowRoot!.querySelector<HTMLInputElement>(
            'input[value="blue"]',
          )!.checked = true;
      });
      await upgrade(page);
      print(
        'a script marked Blue in the root before the upgrade',
        (await state(page)).checked,
      );
      await page.close();

      page = await open('raw-' + form + '.html');
      await page.evaluate(() => {
        document
          .querySelector<HTMLTemplateElement>('#bar > template')!
          .content.querySelector<HTMLInputElement>(
            'input[value="blue"]',
          )!.checked = true;
      });
      await upgrade(page);
      print(
        'without a root in the HTML, a script marked Blue in the template',
        (await state(page)).checked,
      );
      await page.close();
    }
  }

  const typed = await browser.newPage();
  await typed.setContent(
    '<i data-color="#63A002" style="background-color: attr(data-color type(<color>), red)">x</i>',
  );
  print(
    'a style that reads a color from data-color',
    await typed
      .locator('i')
      .evaluate((element) => getComputedStyle(element).backgroundColor),
  );
  print(
    'kept has the picture of light, before and after',
    looks['kept']!.map((image, index) => image.equals(looks['light']![index]!)),
  );
  print(
    'kept has the names and roles of light',
    names['kept'] === names['light'],
  );
  process.stdout.write(names['kept'] + '\n');
  process.stdout.write(
    'characters, as written and as serialized: ' +
      Object.keys(pages)
        .map(
          (name) =>
            name +
            ' ' +
            pages[name]!.length +
            ', ' +
            serialized.get(name)!.length +
            ' (' +
            brotliCompressSync(serialized.get(name)!).length +
            ' in Brotli)',
        )
        .join('; ') +
      '\n',
  );
  await browser.close();
  server.close();
} finally {
  await rm(dir, { recursive: true });
}
