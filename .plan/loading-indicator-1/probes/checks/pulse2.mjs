import { createRequire } from 'node:module';
const require = createRequire('/workspaces/material-x/package.json');
const { chromium } = require('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 700, height: 320 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
await page.goto(
  'http://localhost:6006/iframe.html?viewMode=story&id=prototypes-loading-indicator--indeterminate&args=tick:video',
  { waitUntil: 'networkidle' },
);
await page.waitForTimeout(1000);
const r = await page.evaluate(() => {
  const root = document.querySelector('.loading-indicator');
  const shape = root.querySelector('.shape');
  const anims = root.getAnimations({ subtree: true });
  const out = {};
  for (const t of [
    0, 44, 77, 110, 177, 244, 277, 327, 377, 411, 500, 644, 666,
  ]) {
    for (const a of anims) {
      a.pause();
      a.currentTime = t;
    }
    out[t] =
      ((parseFloat(getComputedStyle(shape).scale) - 1) * 100).toFixed(2) + '%';
  }
  return out;
});
console.log(JSON.stringify(r), 'errors', JSON.stringify(errors));
await browser.close();
