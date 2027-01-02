/*
 * What in an upgrade makes WebKit's scroll anchoring move the page. A page without
 * any code of ours has six elements with declarative roots in a size container, a
 * tall text below and a listener for a pointer event. It is scrolled past the
 * elements, which then upgrade in one task, in one of several ways.
 *
 *   node .plan/page-anchor-1/probes/reduced.ts [<engine>]
 */
import { createServer } from 'node:http';

// Another version of Playwright brings another WebKit.
const { default: playwright } = (await import(
  process.env.PLAYWRIGHT ?? 'playwright'
)) as typeof import('playwright');

const engine = (process.argv[2] ?? 'webkit') as 'webkit';
const browser = await playwright[engine].launch();
console.log(engine, browser.version());

const ROOT =
  '<style>:host{display:block}.in{padding:10px}</style><div class="in"><slot></slot></div>';
const html = (
  type: string,
  count: number,
) => `<!doctype html><style>body{margin:0}p{height:50px;margin:0}</style>
<div style="height:100px"></div>
<div id="box" style="container-type:${type}">${`<x-item><template shadowrootmode="open">${ROOT}</template>text</x-item>`.repeat(count)}</div>
${'<p>below</p>'.repeat(80)}`;

// `/<the container's type>/<the number of elements>`.
const server = createServer((request, response) => {
  const [, type, count] = request.url!.split('/');
  response.setHeader('content-type', 'text/html');
  response.end(html(type!, Number(count)));
});
await new Promise<void>((done) => {
  server.listen(0, '127.0.0.1', done);
});
const { port } = server.address() as { port: number };

/** Each way in which the class of `x-item` takes its tree. */
const WAYS = {
  'the class does nothing': '',
  'attachShadow, a new tree': 'attach()',
  'attachShadow, the same nodes put back':
    'const old = [...this.shadowRoot.childNodes]; this.attachShadow({ mode: "open" }).append(...old)',
  'the root kept, a new tree': 'this.shadowRoot.replaceChildren(copy())',
  'the root and its tree kept, its style replaced by an adopted sheet':
    'const root = this.shadowRoot; root.adoptedStyleSheets = [sheet]; root.querySelector("style").remove()',
  'a new tree, and a layout after each element': 'attach(); this.offsetHeight',
  'a new tree, and a layout in a microtask':
    'attach(); queueMicrotask(() => this.offsetHeight)',
  'a new tree, and the element keeps its height until the next frame':
    'const height = this.offsetHeight; attach(); this.style.minHeight = height + "px"; requestAnimationFrame(() => requestAnimationFrame(() => { this.style.minHeight = "" }))',
  'a new tree, with overflow-anchor: none on the element':
    'this.style.overflowAnchor = "none"; attach()',
  'a new tree, with overflow-anchor: none on the page for two frames':
    'attach(); const { style } = document.documentElement; style.overflowAnchor = "none"; requestAnimationFrame(() => requestAnimationFrame(() => { style.overflowAnchor = "" }))',
  'a new tree, with overflow-anchor: none on the page until a microtask has laid it out':
    'attach(); const { style } = document.documentElement; style.overflowAnchor = "none"; queueMicrotask(() => { if (style.overflowAnchor) { document.body.offsetHeight; style.overflowAnchor = "" } })',
};

for (const [name, way] of Object.entries(WAYS)) {
  const results: string[] = [];

  for (const [type, listens, count] of [
    ['inline-size', 'with the upgrade', 6],
    ['inline-size', 'with the upgrade', 1],
    ['inline-size', 'before', 6],
    ['inline-size', 'never', 6],
    ['normal', 'with the upgrade', 6],
  ] as const) {
    const page = await browser.newPage({
      viewport: { width: 800, height: 600 },
    });
    await page.goto(`http://127.0.0.1:${port}/${type}/${count}`);
    results.push(
      await page.evaluate(
        async (given) => {
          const frames = async (many: number) => {
            for (let turn = 0; turn < many; turn += 1) {
              await new Promise(requestAnimationFrame);
            }
          };
          const listen = () => {
            document
              .createElement('div')
              .addEventListener('pointerdown', () => {});
          };
          if (given.listens === 'before') {
            listen();
          }
          scrollTo(0, 700);
          await frames(5);
          const text = document.querySelectorAll('p')[20]!;
          const before = [scrollY, text.getBoundingClientRect().top];
          if (given.listens === 'with the upgrade') {
            listen();
          }
          customElements.define(
            'x-item',
            // oxlint-disable-next-line no-new-func -- the ways are text
            new Function(
              'root',
              `const sheet = new CSSStyleSheet(); sheet.replaceSync(':host{display:block}.in{padding:10px}');
              const holder = document.createElement('template'); holder.innerHTML = root;
              const copy = () => holder.content.cloneNode(true);
              return class extends HTMLElement { constructor() { super(); const attach = () => this.attachShadow({ mode: 'open' }).append(copy()); ${given.way} } }`,
            )(given.root),
          );
          await frames(1);
          const first = scrollY - before[0]!;
          await frames(10);
          const moved = Math.round(
            text.getBoundingClientRect().top - before[1]!,
          );
          return `${first}/${scrollY - before[0]!}${moved === before[0]! - scrollY ? '' : ` (content ${moved})`}`;
        },
        { way, listens, root: ROOT },
      ),
    );
    await page.close();
  }

  console.log(`  ${name}: ${results.join(', ')}`);
}

console.log(
  '  Each row: the page moves by, in the first frame and ten later, for 6 elements and for 1, with the listener added in the task of the upgrade; for 6 with it added before the page is scrolled; for 6 without it; for 6 with it and without the size container.',
);
await browser.close();
server.close();
