// Implementer's probe for #214: what each engine hands a form-associated
// element's formStateRestoreCallback after a history navigation that keeps the
// page out of the back/forward cache. No material-x code is used.
// Run from packages/material-x: node ../../.plan/form-state-restore-1/probes/restore-order.mjs [engine]
//
// Each variant is a page with a form of: a native text input, a form-associated
// text element "t1", a form-associated checkbox-like element "cb" (form value
// "on", checked), and a second text element "t2". The text elements' form value
// is the typed text, with a state given as the variant says.
// define: "parse" defines the elements in a classic script before the form is
// parsed; "after" defines them in a module script, after parsing.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
const require = createRequire(`${process.cwd()}/package.json`);
const playwright = require('playwright');

const VARIANTS = [];
for (const define of ['parse', 'after']) {
  for (const state of ['none', 'string', 'formdata']) {
    VARIANTS.push({ define, state });
  }
}

const elements = (state) => `
window.restored = [];
addEventListener('unload', () => {});
const STATE = ${JSON.stringify(state)};
class Text extends HTMLElement {
  static formAssociated = true;
  #i = this.attachInternals();
  set text(v) {
    this.dataset.v = v;
    if (STATE === 'none') this.#i.setFormValue(v);
    else if (STATE === 'string') this.#i.setFormValue(v, 'x:' + v);
    else { const d = new FormData(); d.append('text', v); this.#i.setFormValue(v, d); }
  }
  formStateRestoreCallback(s, m) {
    window.restored.push(this.getAttribute('name') + '=' + (s instanceof FormData ? 'FormData(' + [...s].map((e) => e.join(':')).join(',') + ')' : String(s)) + ':' + m);
  }
}
class Box extends HTMLElement {
  static formAssociated = true;
  #i = this.attachInternals();
  check() { this.#i.setFormValue('on'); }
  formStateRestoreCallback(s, m) { window.restored.push('cb=' + String(s) + ':' + m); }
}
customElements.define('x-text', Text);
customElements.define('x-box', Box);
`;

const form =
  '<form><input name=native><x-text name=t1></x-text><x-box name=cb></x-box><x-text name=t2></x-text></form><a href="/other">x</a>';

const server = createServer((request, response) => {
  const url = new URL(request.url, 'http://x');
  response.writeHead(200, {
    'content-type': 'text/html',
    'cache-control': 'no-cache',
  });
  if (url.pathname === '/other') {
    response.end('other');
    return;
  }
  const define = url.searchParams.get('define');
  const script = elements(url.searchParams.get('state'));
  response.end(
    define === 'parse'
      ? `<!doctype html><script>${script}</script>${form}`
      : `<!doctype html>${form}<script type=module>${script}</script>`,
  );
});
await new Promise((r) => server.listen(0, r));
const base = `http://localhost:${server.address().port}`;

for (const name of process.argv[2]
  ? [process.argv[2]]
  : ['chromium', 'firefox', 'webkit']) {
  const browser = await playwright[name].launch();
  console.log(`## ${name} ${browser.version()}`);
  for (const { define, state } of VARIANTS) {
    const page = await browser.newPage();
    await page.goto(`${base}/?define=${define}&state=${state}`);
    await page.waitForTimeout(100);
    await page.fill('input[name=native]', 'native');
    await page.evaluate(() => {
      document.querySelector('[name=t1]').text = 'one';
      document.querySelector('[name=t2]').text = 'two';
      document.querySelector('x-box').check();
    });
    await page.click('a');
    await page.waitForURL('**/other');
    await page.goBack();
    await page.waitForTimeout(300);
    const out = await page.evaluate(() => ({
      native: document.querySelector('input[name=native]').value,
      restored: window.restored,
    }));
    console.log(
      `  define ${define}, state ${state}: native ${JSON.stringify(out.native)} restored ${JSON.stringify(out.restored)}`,
    );
    await page.close();
  }
  await browser.close();
}
server.close();
