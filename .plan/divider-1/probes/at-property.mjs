// Does `@property` in a shadow root's adopted sheet register `--_bleed` as a
// <length>, so that a unitless `0` from --md-card-padding-inline works in
// calc(16px - var(--_bleed))? Then: the same with CSS.registerProperty.
import { createRequire } from 'node:module';
const require = createRequire(
  new URL('../../../packages/material-x/package.json', import.meta.url),
);
const pw = require('playwright');
const PROP = `@property --_bleed { syntax: '<length>'; inherits: true; initial-value: 0px; }`;
for (const type of ['chromium', 'firefox', 'webkit']) {
  const browser = await pw[type].launch();
  const out = [];
  for (const where of [
    'none',
    'card sheet',
    'divider sheet',
    'document',
    'registerProperty',
  ]) {
    const page = await browser.newPage();
    await page.setContent('<main id="m" style="inline-size:320px"></main>');
    out.push(
      where +
        ': ' +
        (await page.evaluate(
          ([where, PROP]) => {
            const sheet = (css) => {
              const s = new CSSStyleSheet();
              s.replaceSync(css);
              return s;
            };
            if (where === 'document')
              document.adoptedStyleSheets = [sheet(PROP)];
            if (where === 'registerProperty')
              CSS.registerProperty({
                name: '--_bleed',
                syntax: '<length>',
                inherits: true,
                initialValue: '0px',
              });
            const card = sheet(
              (where === 'card sheet' ? PROP : '') +
                `:host{display:block;padding-inline:var(--md-card-padding-inline,16px)}
        ::slotted(x-divider){--_bleed: var(--md-card-padding-inline, 16px)}`,
            );
            const div = sheet(
              (where === 'divider sheet' ? PROP : '') +
                `:host{display:contents}
        .host{all:unset;display:block;border-block-start:1px solid gray;margin-inline-start:calc(16px - var(--_bleed, 0px))}`,
            );
            customElements.define(
              'x-card',
              class extends HTMLElement {
                constructor() {
                  super();
                  const r = this.attachShadow({ mode: 'open' });
                  r.adoptedStyleSheets = [card];
                  r.innerHTML = '<slot></slot>';
                }
              },
            );
            customElements.define(
              'x-divider',
              class extends HTMLElement {
                constructor() {
                  super();
                  const r = this.attachShadow({ mode: 'open' });
                  r.adoptedStyleSheets = [div];
                  r.innerHTML = '<hr class="host">';
                }
              },
            );
            const res = [];
            for (const v of ['0', '0px', '24px']) {
              document.getElementById('m').innerHTML =
                `<x-card id="c" style="--md-card-padding-inline:${v}"><x-divider id="d"></x-divider></x-card>`;
              const c = document.getElementById('c').getBoundingClientRect();
              const l = document
                .getElementById('d')
                .shadowRoot.firstElementChild.getBoundingClientRect();
              res.push(`${v} → start ${Math.round(l.left - c.left)}`);
            }
            return res.join(', ');
          },
          [where, PROP],
        )),
    );
    await page.close();
  }
  console.log(
    `== ${type} ${browser.version()} (start inset expected 16)\n` +
      out.join('\n'),
  );
  await browser.close();
}
