// RD-154's plan, work item 1: what each engine fires when a page removes a
// focused element of a shadow tree from a set's slot.
// Run from packages/material-x: node ../../.plan/chip-1/probes/removal-focus.mjs
// A set (open shadow root, one default slot) holds chips; each chip has an
// open shadow root that delegates focus, with two buttons. Real key presses
// focus a chip's second button, then the page removes the chip: in the keydown
// handler, in a 50 ms timeout, or after a real Tab moved focus to a page button.
import { createRequire } from 'node:module';

const playwright = createRequire(`${process.cwd()}/package.json`)('playwright');

const html = `<!doctype html><button id=before>before</button>
<probe-set id=set><probe-chip id=a></probe-chip><probe-chip id=b></probe-chip><probe-chip id=c></probe-chip></probe-set>
<button id=after>after</button>
<script>
customElements.define('probe-chip', class extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open', delegatesFocus: true }).innerHTML =
      '<button part=impl>' + this.id + '</button><button part=remove>x</button>';
  }
});
const log = [];
const name = (node) => node === null ? 'null' : node.id || node.localName || node.nodeName;
const deep = () => { let el = document.activeElement; let path = name(el);
  while (el?.shadowRoot?.activeElement) { el = el.shadowRoot.activeElement; path += '>' + el.textContent; } return path; };
customElements.define('probe-set', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = '<slot></slot>';
    root.querySelector('slot').addEventListener('slotchange', () => log.push('slotchange; active ' + deep()));
    this.addEventListener('focusout', (e) => log.push('focusout target ' + name(e.target) + ' related ' + name(e.relatedTarget) + ' isConnected ' + e.target.isConnected + '; active ' + deep()));
    this.addEventListener('focusin', (e) => log.push('focusin ' + name(e.target)));
  }
});
document.addEventListener('focusin', (e) => { if (!document.getElementById('set').contains(e.target)) log.push('document focusin ' + name(e.target)); });
window.log = log;
window.deep = deep;
</script>`;

const CASES = {
  'removed in the keydown handler': 'sync',
  'removed in a 50 ms timeout': 'timeout',
  'removed in a timeout after a real Tab out of the set': 'tab',
};

for (const engine of ['chromium', 'firefox', 'webkit']) {
  const browser = await playwright[engine].launch();
  console.log(`# ${engine} ${browser.version()}`);
  for (const [label, mode] of Object.entries(CASES)) {
    const page = await browser.newPage();
    await page.setContent(html);
    await page.evaluate((mode) => {
      const b = document.getElementById('b');
      b.shadowRoot.addEventListener('keydown', (e) => {
        if (e.key !== 'Backspace') return;
        if (mode === 'sync') {
          log.push('keydown: remove');
          b.remove();
          log.push('after remove(); active ' + deep());
        } else
          setTimeout(() => {
            log.push('timeout: remove; active ' + deep());
            b.remove();
            log.push('after remove(); active ' + deep());
          }, 50);
      });
    }, mode);
    // Real keys: Tab to #before, Tab into chip a's first button, then through to b's second button.
    await page.keyboard.press('Tab');
    for (let i = 0; i < 4; i += 1) await page.keyboard.press('Tab');
    await page.evaluate(() => {
      log.length = 0;
      log.push('focused: ' + deep());
    });
    await page.keyboard.press('Backspace');
    if (mode === 'tab') {
      for (let i = 0; i < 3; i += 1) await page.keyboard.press('Tab');
    }
    await page.waitForTimeout(150);
    console.log(`## ${label}`);
    for (const line of await page.evaluate(() => log)) console.log(`  ${line}`);
    console.log(`  final: active ${await page.evaluate(() => deep())}`);
    await page.close();
  }
  await browser.close();
}
