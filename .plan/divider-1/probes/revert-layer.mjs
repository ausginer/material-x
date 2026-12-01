// Can a page stylesheet undo a universal reset on our hosts without repeating
// our values? `all: revert-layer` on the hosts, in the reset's own layer (or
// unlayered next to an unlayered reset), should drop that layer's declarations,
// so the shadow tree's :host rule wins again.
import { createRequire } from 'node:module';
const require = createRequire(
  new URL('../../../packages/material-x/package.json', import.meta.url),
);
const pw = require('playwright');
const RESET =
  '*, ::before, ::after { margin: 0; padding: 0; border: 0 solid; box-sizing: border-box; }';
const CASES = {
  'no reset': '',
  'reset in @layer base (Tailwind 4)': `@layer base { ${RESET} }`,
  'reset unlayered (Tailwind 3)': RESET,
  'layer base: reset + all: revert-layer': `@layer base { ${RESET} } @layer base { x-card { all: revert-layer; } }`,
  'unlayered: reset + all: revert-layer': `${RESET} x-card { all: revert-layer; }`,
  'layer base reset, restore in a later layer': `@layer base { ${RESET} } @layer mx { x-card { all: revert-layer; } }`,
  'layer base reset, restore unlayered': `@layer base { ${RESET} } x-card { all: revert-layer; }`,
  'layer base: reset + revert-layer, page margin unlayered': `@layer base { ${RESET} } @layer base { x-card { all: revert-layer; } } x-card { margin: 8px; }`,
};
for (const type of ['chromium', 'firefox', 'webkit']) {
  const browser = await pw[type].launch();
  const page = await browser.newPage();
  await page.setContent(
    '<style id="s"></style><x-card id="c" style="--k:1">A</x-card>',
  );
  await page.evaluate(() => {
    const s = new CSSStyleSheet();
    s.replaceSync(
      ':host { display: block; padding: 16px; margin: 4px; box-sizing: content-box; border: 1px solid red; color: rgb(1, 2, 3); }',
    );
    customElements.define(
      'x-card',
      class extends HTMLElement {
        constructor() {
          super();
          const r = this.attachShadow({ mode: 'open' });
          r.adoptedStyleSheets = [s];
          r.innerHTML = '<slot></slot>';
        }
      },
    );
  });
  const out = [
    `== ${type} ${browser.version()}: padding / margin / box-sizing / border / color / --k (the :host rule says 16px / 4px / content-box / 1px / rgb(1, 2, 3) / 1)`,
  ];
  for (const [name, css] of Object.entries(CASES)) {
    out.push(
      `${name} | ` +
        (await page.evaluate((css) => {
          document.getElementById('s').textContent = css;
          const cs = getComputedStyle(document.getElementById('c'));
          return [
            cs.paddingTop,
            cs.marginTop,
            cs.boxSizing,
            cs.borderTopWidth,
            cs.color,
            cs.getPropertyValue('--k'),
          ].join(' / ');
        }, css)),
    );
  }
  console.log(out.join('\n'));
  await browser.close();
}
