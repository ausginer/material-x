// Probe for items 7 and 14 of the search plan (reviewer-1 and reviewer-9 of #542's feature proof): which CSS places
// a modal <dialog> in a shadow tree on a page-named anchor, centred on it and clamped to 360px..720px, in either
// direction, and where each engine puts it without `top: anchor(top)`. Playwright's Chromium, Firefox and WebKit.
//
// node .plan/search-1/probes/docked-placement.ts
//
// A:       the view's rule at 16bb3eae4: `justify-self: anchor-center` with auto insets.
// B:       `left` from `anchor(center)` less half the clamped width, a physical inset in either direction.
// C:       A with `inset-inline: 0`, the inset-modified containing block the whole window.
// A-notop: A without `top: anchor(top)`. B-notop: B without it.
//
// The anchor's top is 40px down the page, and its start 300px from the page's start edge, so its centre is at
// x = 300 + width / 2 left to right, and 1600 - 300 - width / 2 right to left.
import { chromium, firefox, webkit, type Page } from 'playwright';

const WIDTH = 'clamp(360px, anchor-size(width) + 24px, 720px)';
const VARIANTS: Readonly<Record<string, string>> = {
  A: `inset: auto; top: anchor(top); justify-self: anchor-center; width: ${WIDTH};`,
  B: `inset: auto; top: anchor(top); left: calc(anchor(center) - ${WIDTH} / 2); width: ${WIDTH};`,
  C: `inset: auto; top: anchor(top); inset-inline: 0; justify-self: anchor-center; width: ${WIDTH};`,
  'A-notop': `inset: auto; justify-self: anchor-center; width: ${WIDTH};`,
  'B-notop': `inset: auto; left: calc(anchor(center) - ${WIDTH} / 2); width: ${WIDTH};`,
};

async function place(
  page: Page,
  css: string,
  width: number,
  dir: 'ltr' | 'rtl',
): Promise<string> {
  await page.setContent(`<style>body { margin: 0; } x-bar::part(impl) { anchor-name: --a; } x-view::part(impl) { position-anchor: --a; }</style>
<div dir="${dir}"><div style="margin-block-start: 40px; margin-inline-start: 300px; width: ${width}px"><x-bar></x-bar></div><x-view id="v"></x-view></div>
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
    const style = getComputedStyle(dialog);
    return `x=${d.x} y=${d.y} w=${d.width} centre=${d.x + d.width / 2} top=${style.top} left=${style.left} right=${style.right}`;
  });
}

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`${type.name()} ${browser.version()}`);
  for (const [name, css] of Object.entries(VARIANTS)) {
    for (const dir of ['ltr', 'rtl'] as const) {
      for (const width of [300, 500, 800]) {
        const page = await browser.newPage({
          viewport: { width: 1600, height: 800 },
        });
        const centre = dir === 'ltr' ? 300 + width / 2 : 1300 - width / 2;
        console.log(
          `  ${name} ${dir} anchor ${width} (top 40, centre ${centre}): ${await place(page, css, width, dir)}`,
        );
        await page.close();
      }
    }
  }
  await browser.close();
}
