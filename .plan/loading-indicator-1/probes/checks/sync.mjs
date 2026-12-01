import { createRequire } from 'node:module';
const require = createRequire('/workspaces/material-x/package.json');
const { chromium } = require('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 400 } });
await page.goto(
  'http://localhost:6006/iframe.html?viewMode=story&id=prototypes-loading-indicator--indeterminate',
  { waitUntil: 'networkidle' },
);
await page.waitForTimeout(1000);
const info = await page.evaluate(() => {
  for (const a of document.getAnimations()) {
    a.pause();
    a.currentTime = 1000;
  }
  return [...document.querySelectorAll('.li-global, .li-turn')].map((el) => ({
    tag: el.tagName,
    cls: el.getAttribute('class'),
    rotate: getComputedStyle(el).rotate,
    transform: getComputedStyle(el).transform,
    origin: getComputedStyle(el).transformOrigin,
    names: el.getAnimations().map((a) => a.animationName + '@' + a.currentTime),
  }));
});
console.log(JSON.stringify(info, null, 1));
await page.screenshot({ path: process.argv[2] + '/sync.png' });
await browser.close();
