// Reads the code blocks of the six MDX pages, in the light and dark theme states.
// node sb-probe.mjs <label>
import { createRequire } from 'node:module';
const require = createRequire(
  '/workspaces/worktrees/e/packages/material-x/package.json',
);
const { chromium } = require('playwright');
const BASE = 'http://localhost:6107';
const PAGES = [
  'switch-button',
  'switch-icon-button',
  'checkbox',
  'radio',
  'text-field',
  'multiline-text-field',
];
const index = await (await fetch(`${BASE}/index.json`)).json();
const entries = Object.values(index.entries).filter(
  (e) =>
    e.type === 'docs' && PAGES.some((p) => e.importPath.endsWith(`/${p}.mdx`)),
);
const browser = await chromium.launch();
const page = await browser.newPage();
for (const entry of entries) {
  for (const theme of ['light', 'dark']) {
    await page.goto(
      `${BASE}/iframe.html?viewMode=docs&id=${entry.id}&globals=theme:${theme}`,
    );
    await page.waitForSelector('.sbdocs-content pre');
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => {
      const css = (el, p) => (el ? getComputedStyle(el)[p] : null);
      const pres = [...document.querySelectorAll('.sbdocs-content pre')];
      const read = (pre) => {
        if (!pre) return null;
        const tok = (t) =>
          [
            ...new Set(
              [...pre.querySelectorAll(`.token.${t}`)].map((s) =>
                css(s, 'color'),
              ),
            ),
          ].join('|');
        return {
          bg: css(pre, 'backgroundColor'),
          text: css(pre.querySelector('code') ?? pre, 'color'),
          punctuation: tok('punctuation'),
          keyword: tok('keyword'),
          string: tok('string'),
          fn: tok('function'),
        };
      };
      const fenced = pres.filter((p) =>
        p.textContent.includes("addEventListener('invalid'"),
      );
      const imported = pres.find((p) => /^import /.test(p.textContent.trim()));
      const inline = [
        ...document.querySelectorAll('.sbdocs-content code'),
      ].filter((c) => !c.closest('pre'));
      const inl = [
        ...new Set(
          inline.map((c) =>
            [
              css(c, 'color'),
              css(c, 'backgroundColor'),
              css(c, 'fontFamily').slice(0, 30),
              css(c, 'fontSize'),
            ].join(' / '),
          ),
        ),
      ];
      return {
        theme: document.documentElement.dataset.theme,
        fencedCount: fenced.length,
        fenced: read(fenced[0]),
        imported: read(imported),
        inlineCount: inline.length,
        inline: inl,
      };
    });
    console.log(process.argv[2], entry.id, theme, JSON.stringify(r));
  }
}
await browser.close();
