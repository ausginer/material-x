// PL-7's rows over a fixture that the snapshot serializes, in place of the
// rows that the production unit writes: four pages, one that serializes and
// three that must fail, each failure naming its cause.
//
// - ok.html: `x-pop` opens a popover of its own root on connection, as
//   `mx-top-app-bar` does; `x-odd` adopts a sheet with a declaration that
//   Chromium doesn't parse, and has a custom state.
// - never.html: an element that is never defined.
// - writes.html: a script writes an attribute on a host.
// - inserted.html: a sheet changed by `insertRule` after its text.
//
// The popover's row loads the serialized ok.html in each engine, with scripts
// off and with scripts on.
//
//   node .plan/prerender-links-1/probes/p2-fixture.ts
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { snapshot } from '../../../packages/site/src/snapshot/snapshot.ts';
import { ENGINES, serve } from './support.ts';

const DEFINE = `
class Pop extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('[popover]{inset:auto;width:10px;height:10px}');
    root.adoptedStyleSheets = [sheet];
    root.innerHTML = '<div class="tip" popover="manual">tip</div>';
  }
  connectedCallback() { this.shadowRoot.querySelector('.tip').showPopover(); }
}
class Odd extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open', delegatesFocus: true });
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(':host{display:block;-moz-osx-font-smoothing:grayscale}:host(:state(on)){color:red}');
    root.adoptedStyleSheets = [sheet];
    root.innerHTML = '<a part="impl" href="#x">odd</a>';
    this.attachInternals().states.add('on');
  }
}
customElements.define('x-pop', Pop);
customElements.define('x-odd', Odd);
`;

function page(body: string, script = ''): string {
  return `<!doctype html><html><head><title>f</title></head><body>${body}<script type="module">${DEFINE}${script}</script></body></html>`;
}

const dir = await mkdtemp(join(tmpdir(), 'p2-fixture-'));
await writeFile(join(dir, 'ok.html'), page('<x-pop></x-pop><x-odd></x-odd>'));
await writeFile(
  join(dir, 'never.html'),
  page('<x-pop></x-pop><x-never></x-never>'),
);
await writeFile(
  join(dir, 'writes.html'),
  page(
    '<x-odd></x-odd>',
    "document.querySelector('x-odd').setAttribute('data-late', '1');",
  ),
);
await writeFile(
  join(dir, 'inserted.html'),
  page(
    '<x-odd></x-odd>',
    "document.querySelector('x-odd').shadowRoot.adoptedStyleSheets[0].insertRule('a{color:blue}');",
  ),
);

console.log('## The build');
try {
  await snapshot(dir, '/fx/');
  console.log('no failure');
} catch (error) {
  console.log((error as Error).message);
}

const ok = await readFile(join(dir, 'ok.html'), 'utf8');
console.log('\n## ok.html, as serialized');
console.log(ok);
console.log(
  `\nthe unparsed declaration in x-odd's root: ${ok.includes('-moz-osx-font-smoothing:grayscale') ? 'yes' : 'no'}`,
);

console.log('\n## The popover of x-pop, before and after the upgrade');
const server = await serve(dir, { '/fx/': dir });
try {
  for (const [engine, type] of Object.entries(ENGINES)) {
    const browser = await type.launch();
    for (const scripts of [false, true]) {
      const context = await browser.newContext({ javaScriptEnabled: scripts });
      const tab = await context.newPage();
      await tab.goto(`${server.url}ok.html`, { waitUntil: 'load' });
      await tab.waitForTimeout(500);
      const read = await tab.evaluate(() => {
        const tip = document
          .querySelector('x-pop')!
          .shadowRoot!.querySelector('.tip')!;
        return {
          open: tip.matches(':popover-open'),
          box: tip.getBoundingClientRect().width,
          odd: document
            .querySelector('x-odd')!
            .shadowRoot!.querySelector('a')!
            .getAttribute('href'),
        };
      });
      console.log(
        `${engine}, scripts ${scripts ? 'on' : 'off'}: ${JSON.stringify(read)}`,
      );
      await context.close();
    }
    await browser.close();
  }
} finally {
  await server.close();
  await rm(dir, { recursive: true });
}
