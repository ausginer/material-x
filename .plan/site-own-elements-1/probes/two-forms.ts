/*
 * The architect's probe for #1265: a group of native radios as a custom element
 * made with `@ydinjs/core`, in two forms. `x-light` has its radios as
 * children and no shadow root. `x-shadow` has them in a declarative root, and
 * attaches its own over it with `useShadowDOM`, as material-x's elements do.
 *
 * It reads what is left of a press and of an arrow key that come before the
 * element's definition, whether the native `change` reaches a listener on the
 * host, and whether a script before the upgrade finds a radio from the host.
 *
 * Run from the repository's root, after a build of core:
 *   node .plan/site-own-elements-1/probes/two-forms.ts <chromium|firefox|webkit>
 */
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import * as playwright from 'playwright';

const ROOT = join(import.meta.dirname, '../../..');
const engine = (process.argv[2] ?? 'chromium') as
  | 'chromium'
  | 'firefox'
  | 'webkit';

const radios = (name: string) =>
  ['green', 'blue', 'coral']
    .map(
      (id) =>
        `<label><input type="radio" name="${name}" value="${id}"${id === 'green' ? ' checked' : ''}>${id}</label>`,
    )
    .join('');

const HTML = `<!doctype html><meta charset="utf-8"><title>probe</title>
<x-light role="radiogroup" aria-label="light">${radios('light')}</x-light>
<x-shadow role="radiogroup" aria-label="shadow"><template shadowrootmode="open">${radios('shadow')}</template></x-shadow>`;

const MODULE = `
import { ControlledElement, use } from '/packages/core/element.js';
import { useShadowDOM } from '/packages/core/controllers/useShadowDOM.js';
const template = document.createElement('template');
template.innerHTML = ${JSON.stringify(radios('shadow'))};
customElements.define('x-light', class extends ControlledElement {});
customElements.define('x-shadow', class extends ControlledElement {
  constructor() { super(); useShadowDOM(this, [template], []); }
});`;

const server = createServer((request, response) => {
  void (async () => {
    const path = request.url ?? '/';

    if (path === '/') {
      response.writeHead(200, { 'content-type': 'text/html' }).end(HTML);
    } else if (path === '/probe.js') {
      response
        .writeHead(200, { 'content-type': 'text/javascript' })
        .end(MODULE);
    } else {
      try {
        const text = await readFile(join(ROOT, path));
        response
          .writeHead(200, { 'content-type': 'text/javascript' })
          .end(text);
      } catch {
        response.writeHead(404).end();
      }
    }
  })();
});

await new Promise<void>((resolve) => {
  server.listen(0, '127.0.0.1', resolve);
});

const browser = await playwright[engine].launch();
const { port } = server.address() as AddressInfo;

for (const form of ['light', 'shadow'] as const) {
  for (const act of ['press', 'arrow key'] as const) {
    const page = await browser.newPage();

    await page.goto(`http://127.0.0.1:${port}/`);
    const isFound = await page.evaluate(
      (name) => !!document.querySelector(`x-${name} input[value="blue"]`),
      form,
    );
    const radio = (id: string) =>
      page.locator(`x-${form} input[value="${id}"]`);

    if (act === 'press') {
      await radio('blue').click();
    } else {
      await radio('green').focus();
      await page.keyboard.press('ArrowRight');
    }

    const read = () =>
      page.evaluate((name) => {
        const host = document.querySelector(`x-${name}`)!;
        const root = host.shadowRoot ?? host;
        const focused = (host.shadowRoot ?? document)
          .activeElement as HTMLInputElement | null;

        return {
          defined: host.matches(':defined'),
          checked: root.querySelector<HTMLInputElement>(':checked')?.value,
          focused: focused?.value ?? null,
          focusVisible: focused?.matches(':focus-visible') ?? false,
        };
      }, form);
    const before = await read();

    await page.addScriptTag({ type: 'module', url: '/probe.js' });
    await page.waitForFunction(() => !document.querySelector(':not(:defined)'));
    await page.waitForTimeout(50);
    const after = await read();

    // A change after the upgrade, as a listener on the host sees it.
    await page.evaluate((name) => {
      const host = document.querySelector(`x-${name}`)!;
      const seen: string[] = [];
      (window as unknown as { seen: string[] }).seen = seen;
      host.addEventListener('change', (event) => {
        seen.push((event.target as HTMLElement).localName);
      });
    }, form);
    await radio('coral').click();
    const change = await page.evaluate(
      () => (window as unknown as { seen: string[] }).seen,
    );

    process.stdout.write(
      `${engine}, ${form}, ${act}\n  found from the host before the upgrade: ${isFound}\n  before: ${JSON.stringify(before)}\n  after:  ${JSON.stringify(after)}\n  change at the host: ${JSON.stringify(change)}\n`,
    );
    await page.close();
  }
}

await browser.close();
server.close();
