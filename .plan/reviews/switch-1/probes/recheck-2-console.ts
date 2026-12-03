// The second recheck of #455: the console messages that a press gives, on a
// stand-in for mx-switch's shadow tree at ee92ad12c (a host with tabindex 0
// whose parts are inside <button class="activator" tabindex="-1"
// aria-hidden="true">, and whose focus is moved to the host), beside the same
// tree with the activator's focus not moved, and a native checkbox.
//
// node .plan/reviews/switch-1/probes/recheck-2-console.ts <chromium|firefox|webkit>,
// from the repository root.
import { chromium, firefox, webkit } from 'playwright';

const ENGINE = process.argv[2]!;
const HTML = `<!doctype html><meta charset="utf-8"><body>
<x-sw id="redirect" style="margin: 24px"></x-sw>
<x-sw id="stay" data-stay style="margin: 24px"></x-sw>
<input id="native" type="checkbox" style="margin: 24px">
<script>
customElements.define('x-sw', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>:host { display: inline-block; position: relative; inline-size: 52px; block-size: 32px; background: gray } button { all: unset; position: absolute; inset: 0 }</style><button type="button" tabindex="-1" aria-hidden="true"><span></span></button>';
    if (!this.hasAttribute('data-stay')) {
      root.querySelector('button').addEventListener('focus', () => this.focus());
    }
  }
  connectedCallback() { this.tabIndex = 0; }
});
</script>`;

const browser = await { chromium, firefox, webkit }[ENGINE]!.launch();
const page = await browser.newPage();
const messages: string[] = [];
page.on('console', (m) => messages.push(`${m.type()}: ${m.text()}`));
await page.setContent(HTML);
console.log(`# ${ENGINE} ${browser.version()}`);
for (const id of ['redirect', 'stay', 'native']) {
  messages.length = 0;
  await page.click(`#${id}`);
  await page.waitForTimeout(100);
  const active = await page.evaluate(() => document.activeElement?.id);
  console.log(`  ${id}: active=${active} console=${JSON.stringify(messages)}`);
  await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());
}
await browser.close();
