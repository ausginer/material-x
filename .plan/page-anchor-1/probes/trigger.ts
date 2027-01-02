/*
 * What has to happen in the task of the upgrade for WebKit to move the page. The
 * page of `reduced.ts`, whose six elements take a new tree by `attachShadow`. One
 * thing is done 10 frames before the upgrade, and one in its task, before it.
 *
 *   node .plan/page-anchor-1/probes/trigger.ts [<engine>]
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

const on = (target: string, type: string) =>
  `${target}.addEventListener('${type}', () => {});`;
const DETACHED = "document.createElement('div')";
const FIRST = "document.querySelector('x-item')";
const SHEET =
  "const s = new CSSStyleSheet(); s.replaceSync('q-q{color:red}'); document.adoptedStyleSheets.push(s);";

/** What is done before, and what in the upgrade's task. */
const CASES: ReadonlyArray<readonly [string, string]> = [
  ['', ''],
  ['', on(DETACHED, 'pointerdown')],
  [on(DETACHED, 'pointerdown'), on(DETACHED, 'pointerdown')],
  [on(DETACHED, 'pointerdown'), on(DETACHED, 'pointerup')],
  [on(DETACHED, 'pointerdown'), on(FIRST, 'pointerdown')],
  [on(DETACHED, 'pointerdown'), on('document', 'pointerdown')],
  [on('document', 'pointerdown'), on(FIRST, 'pointerdown')],
  ['', on(FIRST, 'click')],
  ['', on(FIRST, 'touchstart')],
  ['', on(FIRST, 'mousedown')],
  ['', SHEET],
  [
    '',
    "CSS.registerProperty({ name: '--q', syntax: '<number>', inherits: false, initialValue: '0' });",
  ],
  ['', "document.documentElement.className = 'q';"],
  ['', "document.documentElement.style.setProperty('--q', '1');"],
  ['', "document.documentElement.style.color = 'red';"],
  ['', "document.querySelector('#box').style.color = 'red';"],
  ['', "document.querySelector('#box').className = 'q';"],
  ['', "document.querySelector('#box').style.paddingTop = '1px';"],
  ['', "document.querySelector('#box').append(document.createElement('b'));"],
  ['', "document.body.append('text');"],
  ['', `${on(DETACHED, 'pointerdown')} ${SHEET} document.body.offsetHeight;`],
];

for (const [earlier, now] of CASES) {
  const results: string[] = [];

  for (const type of ['inline-size', 'normal']) {
    const page = await browser.newPage({
      viewport: { width: 800, height: 600 },
    });
    await page.goto(`http://127.0.0.1:${port}/${type}/6`);
    results.push(
      await page.evaluate(
        async (given) => {
          const frames = async (many: number) => {
            for (let turn = 0; turn < many; turn += 1) {
              await new Promise(requestAnimationFrame);
            }
          };
          const run = (code: string) => {
            // oxlint-disable-next-line no-new-func -- the cases are text
            new Function(code)();
          };
          scrollTo(0, 700);
          run(given.earlier);
          await frames(10);
          const text = document.querySelectorAll('p')[20]!;
          const before = [scrollY, text.getBoundingClientRect().top];
          const holder = document.createElement('template');
          holder.innerHTML = given.root;
          run(given.now);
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
          return `page ${scrollY - before[0]!}, content ${Math.round(text.getBoundingClientRect().top - before[1]!)}`;
        },
        { earlier, now, root: ROOT },
      ),
    );
    await page.close();
  }

  console.log(
    `  before: ${earlier || 'nothing'} | with the upgrade: ${now || 'nothing'} -> ${results[0]} | without the size container: ${results[1]}`,
  );
}

await browser.close();
server.close();
