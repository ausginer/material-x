// Probe for repo:RD-113: what the platform gives a modal <dialog> in a custom
// element's shadow tree, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/search-1/probes/view-platform.ts
//
// 1. One Escape in a field holding text: does it close the dialog, for
//    <input type="search"> and for <input type="text">? Where does focus go?
// 2. `closedby="any"`: does a click outside the dialog close it?
// 3. A slotted leading button before an `autofocus` field: which one does
//    showModal() focus?
// 4. An anchor that the page names on another element's part: does the
//    dialog, named by the page through ::part(), sit on it? And through
//    `position-anchor: inherit` from a `display: contents` host?
import { chromium, firefox, webkit, type Page } from 'playwright';

const define = (
  name: string,
  html: string,
): string => `customElements.define('${name}', class extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: 'open', delegatesFocus: true }).innerHTML = ${JSON.stringify(html)}; }
});`;

async function escape(page: Page, type: string): Promise<string> {
  await page.setContent(`<button id="bar">open</button><x-view id="v"></x-view>
<script>${define('x-view', `<dialog part="impl"><input type="${type}" autofocus><a href="#r">result</a></dialog>`)}
document.getElementById("bar").onclick = () => v.shadowRoot.querySelector('dialog').showModal();</script>`);
  await page.click('#bar');
  await page.keyboard.type('abc');
  await page.keyboard.press('Escape');
  const state = () =>
    page.evaluate(() => {
      const root = document.getElementById('v')!.shadowRoot!;
      return `open=${root.querySelector('dialog')!.open} value="${root.querySelector('input')!.value}" focus=${document.activeElement!.id}`;
    });
  const first = await state();
  await page.keyboard.press('Escape');
  return `type=${type}: after one Escape ${first}; after two ${await state()}`;
}

async function lightDismiss(page: Page): Promise<string> {
  await page.setContent(`<x-view id="v"></x-view>
<script>${define('x-view', `<style>dialog{inset:auto;top:0;left:0;margin:0;width:200px;height:100px}</style><dialog closedby="any"><input></dialog>`)}
v.shadowRoot.querySelector('dialog').showModal();</script>`);
  await page.mouse.click(600, 400);
  const open = await page.evaluate(
    () =>
      document.getElementById('v')!.shadowRoot!.querySelector('dialog')!.open,
  );
  return `closedby="any": open after a click outside=${open}`;
}

async function initialFocus(page: Page): Promise<string> {
  await page.setContent(`<x-view id="v"><button slot="lead" id="back">Back</button></x-view>
<script>${define('x-view', `<dialog><slot name="lead"></slot><input id="field" autofocus></dialog>`)}
v.shadowRoot.querySelector('dialog').showModal();</script>`);
  return page.evaluate(() => {
    const active = document.activeElement!;
    return `slotted lead button before an autofocus field: focus=${active.id}${active.shadowRoot?.activeElement ? '/' + active.shadowRoot.activeElement.id : ''}`;
  });
}

async function anchor(page: Page, how: 'part' | 'inherit'): Promise<string> {
  const pageRule =
    how === 'part'
      ? 'x-view::part(impl) { position-anchor: --site-search; }'
      : 'x-view { position-anchor: --site-search; }';
  const own = how === 'inherit' ? 'position-anchor: inherit;' : '';
  await page.setContent(`<style>body { margin: 0; } x-bar::part(impl) { anchor-name: --site-search; } ${pageRule}</style>
<div style="margin: 40px 0 0 300px; width: 300px"><x-bar id="bar"></x-bar></div><x-view id="v"></x-view>
<script>${define('x-bar', '<style>:host{display:contents}button{display:block;width:100%;height:56px;box-sizing:border-box}</style><button part="impl">Search</button>')}
${define('x-view', `<style>:host{display:contents}dialog{${own}margin:0;padding:0;border:0;inset:auto;top:anchor(top);left:calc(anchor(left) - 12px);width:max(360px,min(720px,calc(anchor-size(width) + 24px)));height:56px}</style><dialog part="impl"></dialog>`)}
</script>`);
  return page.evaluate((how) => {
    const dialog = document
      .getElementById('v')!
      .shadowRoot!.querySelector('dialog')!;
    dialog.showModal();
    const d = dialog.getBoundingClientRect();
    const b = document
      .getElementById('bar')!
      .shadowRoot!.querySelector('button')!
      .getBoundingClientRect();
    return `anchor through ${how}: bar x=${b.x} y=${b.y} w=${b.width}; dialog x=${d.x} y=${d.y} w=${d.width}`;
  }, how);
}

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  // A fresh page for each case: `setContent` keeps the window, and with it
  // the custom element registry.
  const fresh = () =>
    browser.newPage({ viewport: { width: 1200, height: 800 } });
  const lines = [
    await escape(await fresh(), 'search'),
    await escape(await fresh(), 'text'),
    await lightDismiss(await fresh()),
    await initialFocus(await fresh()),
    await anchor(await fresh(), 'part'),
    await anchor(await fresh(), 'inherit'),
  ];
  console.log(`${type.name()} ${browser.version()}\n  ${lines.join('\n  ')}`);
  await browser.close();
}
