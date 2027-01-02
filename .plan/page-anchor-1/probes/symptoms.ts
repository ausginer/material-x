/*
 * Three effects of one layout, in one version of WebKit: an element in a size
 * container takes a new tree, in a task that also dirties the page's style. No
 * code of ours is in the page.
 * - `page`: how far the content in view moves, on a page scrolled past it;
 * - `bottom`: the same on a page that is scrolled to its end;
 * - `bar`: where a scroller in the container is, whose items take the new trees.
 *
 *   PLAYWRIGHT=<its index.mjs> PLAYWRIGHT_BROWSERS_PATH=<its browsers> \
 *     node .plan/page-anchor-1/probes/symptoms.ts
 */
import { createServer } from 'node:http';

const { default: playwright } = (await import(
  process.env.PLAYWRIGHT ?? 'playwright'
)) as typeof import('playwright');
const browser = await playwright.webkit.launch();
console.log(
  'webkit',
  browser.version(),
  process.env.PLAYWRIGHT ? '' : "(the repository's)",
);

const ROOT =
  '<style>:host{display:block;flex:none}.in{padding:10px 40px}</style><div class="in"><slot></slot></div>';
const ITEMS =
  `<x-item><template shadowrootmode="open">${ROOT}</template>text</x-item>`.repeat(
    6,
  );
const server = createServer((request, response) => {
  const [, type] = request.url!.split('/');
  response.setHeader('content-type', 'text/html');
  response.end(`<!doctype html><style>body{margin:0}p{height:50px;margin:0}#bar{display:flex;width:300px;overflow-x:auto}</style>
<div style="height:100px"></div>
<div id="box" style="container-type:${type}"><div>${ITEMS}</div><div id="bar">${ITEMS}</div></div>
${'<p>below</p>'.repeat(80)}`);
});
await new Promise<void>((done) => {
  server.listen(0, '127.0.0.1', done);
});
const { port } = server.address() as { port: number };

for (const type of ['inline-size', 'normal']) {
  for (const [trigger, code] of [
    [
      'a pointer listener',
      "document.createElement('div').addEventListener('pointerdown', () => {})",
    ],
    [
      'a registered property',
      "CSS.registerProperty({ name: '--q', syntax: '<number>', inherits: false, initialValue: '0' })",
    ],
    ["the root's color", "document.documentElement.style.color = 'red'"],
    ['nothing', ''],
  ] as const) {
    const results: string[] = [];

    for (const symptom of ['page', 'bottom', 'bar']) {
      const page = await browser.newPage({
        viewport: { width: 800, height: 600 },
      });
      await page.goto(`http://127.0.0.1:${port}/${type}/`);
      results.push(
        `${symptom} ${await page.evaluate(
          async (given) => {
            const frames = async (many: number) => {
              for (let turn = 0; turn < many; turn += 1) {
                await new Promise(requestAnimationFrame);
              }
            };
            const bar = document.querySelector('#bar')!;
            const end = document.documentElement.scrollHeight;
            scrollTo(0, { page: 700, bottom: end, bar: 0 }[given.symptom]!);
            bar.scrollLeft = given.symptom === 'bar' ? 120 : 0;
            await frames(10);
            const text = [...document.querySelectorAll('p')].at(-2)!;
            const before = text.getBoundingClientRect().top;
            const holder = document.createElement('template');
            holder.innerHTML = given.root;
            // oxlint-disable-next-line no-new-func -- the triggers are text
            new Function(given.code)();
            customElements.define(
              'x-item',
              class extends HTMLElement {
                constructor() {
                  super();
                  this.attachShadow({ mode: 'open' }).append(
                    holder.content.cloneNode(true),
                  );
                }
              },
            );
            await frames(10);
            return given.symptom === 'bar'
              ? `120 -> ${bar.scrollLeft}`
              : Math.round(text.getBoundingClientRect().top - before);
          },
          { symptom, code, root: ROOT },
        )}`,
      );
      await page.close();
    }

    console.log(`  ${type}, ${trigger}: ${results.join(', ')}`);
  }
}

await browser.close();
server.close();
