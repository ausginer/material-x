// The restore file's shape, for repo:RD-78: does `all: revert-layer` on
// `:where(<tags>)` and on their `::before` and `::after`, in the reset's own
// layer and after it, give back a host's `:host` rule, a `:host::after` rule and
// a `::slotted()` rule of the parent's shadow tree? Does a page's own rule on the
// element still win, in the reset's layer and outside it? Does the order of the
// restore and the reset within the layer matter?
//
// Three mock elements stand for mx-checkbox (its box is `:host::after`), mx-card
// (a `::slotted()` rule pulls a divider out by its padding) and mx-divider (its
// inset is its own padding). Run from the repository root: node <this file>.
import { createRequire } from 'node:module';
const require = createRequire(
  new URL('../../../packages/material-x/package.json', import.meta.url),
);
const pw = require('playwright');

const RESET =
  '*, ::before, ::after { margin: 0; padding: 0; border: 0 solid; box-sizing: border-box; }';
const TAGS = 'x-check, x-card, x-div';
const RESTORE = `:where(${TAGS}), :where(${TAGS})::before, :where(${TAGS})::after { all: revert-layer; }`;
const IMPORT = `@import url("data:text/css,${encodeURIComponent(RESTORE)}") layer(base);`;

const CASES = {
  'no reset': [''],
  'reset in @layer base (Tailwind 4)': [`@layer base { ${RESET} }`],
  'reset unlayered (Tailwind 3)': [RESET],
  'layer base: reset, then restore': [
    `@layer base { ${RESET} } @layer base { ${RESTORE} }`,
  ],
  'layer base: reset, then the file imported with layer(base)': [
    `@layer base { ${RESET} }`,
    IMPORT,
  ],
  'unlayered: reset, then restore': [`${RESET} ${RESTORE}`],
  'layer base: restore, then reset': [
    `@layer base { ${RESTORE} } @layer base { ${RESET} }`,
  ],
  'unlayered: restore, then reset': [`${RESTORE} ${RESET}`],
  'layer base: reset, restore in a later layer': [
    `@layer base { ${RESET} } @layer mx { ${RESTORE} }`,
  ],
  'layer base: reset, restore; page base-layer x-div rule before the restore': [
    `@layer base { ${RESET} } @layer base { x-div { margin-inline: 8px; padding-inline-start: 24px; } } @layer base { ${RESTORE} }`,
  ],
  'layer base: reset, restore; page unlayered x-div and x-check::after rules': [
    `@layer base { ${RESET} } @layer base { ${RESTORE} } x-div { margin-inline: 8px; padding-inline-start: 24px; } x-check::after { border-width: 5px; }`,
  ],
};

const SHEETS = {
  'x-check':
    ":host { display: inline-block; padding: 4px; } :host::after { content: ''; display: block; border: 2px solid red; padding: 3px; }",
  'x-card':
    ':host { display: block; box-sizing: border-box; padding-inline: 16px; } ::slotted(x-div) { margin-inline: -16px; }',
  'x-div':
    ':host { display: block; block-size: 1px; background: red; background-clip: content-box; } :host([inset="start"]) { padding-inline-start: 16px; }',
};

const HEAD =
  'x-check: padding / ::after border / ::after padding; x-card: padding-inline-start / box-sizing; x-div in x-card: margin-inline-start / padding-inline-start';
const HOST =
  '4px / 2px / 3px; 16px / border-box; -16px / 16px (the shadow rules alone)';

for (const type of ['chromium', 'firefox', 'webkit']) {
  const browser = await pw[type].launch();
  const out = [
    `== ${type} ${browser.version()}: ${HEAD}`,
    `   expected without a reset: ${HOST}`,
  ];
  for (const [name, styles] of Object.entries(CASES)) {
    const page = await browser.newPage();
    await page.setContent(
      styles.map((css) => `<style>${css}</style>`).join('') +
        '<x-check id="k"></x-check><x-card id="c"><x-div id="d" inset="start"></x-div></x-card>',
    );
    const reading = await page.evaluate((SHEETS) => {
      for (const [tag, css] of Object.entries(SHEETS)) {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(css);
        customElements.define(
          tag,
          class extends HTMLElement {
            constructor() {
              super();
              const root = this.attachShadow({ mode: 'open' });
              root.adoptedStyleSheets = [sheet];
              root.innerHTML = '<slot></slot>';
            }
          },
        );
      }
      const k = getComputedStyle(document.getElementById('k'));
      const ka = getComputedStyle(document.getElementById('k'), '::after');
      const c = getComputedStyle(document.getElementById('c'));
      const d = getComputedStyle(document.getElementById('d'));
      return [
        `${k.paddingTop} / ${ka.borderTopWidth} / ${ka.paddingTop}`,
        `${c.paddingInlineStart} / ${c.boxSizing}`,
        `${d.marginInlineStart} / ${d.paddingInlineStart}`,
      ].join('; ');
    }, SHEETS);
    out.push(`${name} | ${reading}`);
    await page.close();
  }
  console.log(out.join('\n'));
  await browser.close();
}
