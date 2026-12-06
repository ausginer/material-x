// Probe for the docked view's placement (repo:RD-113 property 6): which CSS
// centres a modal <dialog> in a shadow tree on a page-named anchor, clamped
// to 360px..720px, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/search-1/probes/docked-centre.ts
//
// A: `justify-self: anchor-center` with auto insets.
// B: `left` from `anchor(center)` minus half the clamped width.
import { chromium, firefox, webkit, type Page } from 'playwright';

const WIDTH = 'clamp(360px, anchor-size(width) + 24px, 720px)';
const VARIANTS = {
  A: `inset: auto; top: anchor(top); justify-self: anchor-center; width: ${WIDTH};`,
  B: `inset: auto; top: anchor(top); left: calc(anchor(center) - ${WIDTH} / 2); width: ${WIDTH};`,
};

async function place(page: Page, css: string, width: number): Promise<string> {
  await page.setContent(`<style>body { margin: 0; } x-bar::part(impl) { anchor-name: --a; } x-view::part(impl) { position-anchor: --a; }</style>
<div style="margin: 40px 0 0 300px; width: ${width}px"><x-bar></x-bar></div><x-view id="v"></x-view>
<script>
customElements.define('x-bar', class extends HTMLElement { constructor() { super(); this.attachShadow({ mode: 'open' }).innerHTML = '<style>:host{display:contents}button{display:block;width:100%;height:56px}</style><button part="impl">Search</button>'; } });
customElements.define('x-view', class extends HTMLElement { constructor() { super(); this.attachShadow({ mode: 'open' }).innerHTML = '<style>:host{display:contents}dialog{margin:0;padding:0;border:0;max-width:none;height:56px;${css}}</style><dialog part="impl"></dialog>'; } });
</script>`);
  return page.evaluate(() => {
    const dialog = document
      .getElementById('v')!
      .shadowRoot!.querySelector('dialog')!;
    dialog.showModal();
    const d = dialog.getBoundingClientRect();
    return `x=${d.x} y=${d.y} w=${d.width} centre=${d.x + d.width / 2}`;
  });
}

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`${type.name()} ${browser.version()}`);
  for (const [name, css] of Object.entries(VARIANTS)) {
    for (const width of [300, 500, 800]) {
      const page = await browser.newPage({
        viewport: { width: 1600, height: 800 },
      });
      console.log(
        `  ${name} anchor 300+${width} (centre ${300 + width / 2}): ${await place(page, css, width)}`,
      );
      await page.close();
    }
  }
  await browser.close();
}
