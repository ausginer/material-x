// Reads each code block's own pre.prismjs: its background, the colour of its
// untokenised text, and its token colours. node sb-probe2.mjs <label> [page...]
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
    await page.waitForSelector('.sbdocs-content pre.prismjs');
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => {
      const cs = (el) => getComputedStyle(el);
      const read = (pre) => {
        const plain = new Set();
        const w = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT);
        for (let n; (n = w.nextNode());)
          if (n.textContent.trim() && !n.parentElement.closest('.token'))
            plain.add(cs(n.parentElement).color);
        const tok = (t) =>
          [
            ...new Set(
              [...pre.querySelectorAll(`.token.${t}`)].map((s) => cs(s).color),
            ),
          ].join('|');
        const chain = [];
        for (
          let e = pre.parentElement;
          e && !e.classList.contains('sbdocs-content');
          e = e.parentElement
        )
          chain.push(
            e.tagName.toLowerCase() +
              (e.className && typeof e.className === 'string'
                ? '.' + e.className.split(' ')[0]
                : ''),
          );
        return {
          bg: cs(pre).backgroundColor,
          plain: [...plain].join('|'),
          punct: tok('punctuation'),
          kw: tok('keyword'),
          str: tok('string'),
          op: tok('operator'),
          chain: chain.slice(0, 4).join(' < '),
        };
      };
      const pres = [
        ...document.querySelectorAll('.sbdocs-content pre.prismjs'),
      ];
      const fenced = pres.filter((p) =>
        p.textContent.includes("addEventListener('invalid'"),
      );
      const imported = pres.filter((p) =>
        /^import /.test(p.textContent.trim()),
      );
      return {
        theme: document.documentElement.dataset.theme,
        fenced: fenced.map(read),
        imported: imported.slice(0, 1).map(read),
      };
    });
    console.log(process.argv[2], entry.id, theme, JSON.stringify(r));
  }
}
await browser.close();
