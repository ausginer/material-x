import { createRequire } from 'node:module';
const require = createRequire('/workspaces/material-x/package.json');
const { chromium } = require('playwright');
const out = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 700, height: 320 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
const base =
  'http://localhost:6006/iframe.html?viewMode=story&id=prototypes-loading-indicator--';
await page.goto(base + 'indeterminate', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
const r = await page.evaluate(() => {
  const root = document.querySelector('.loading-indicator');
  const turn = root.querySelector('.turn');
  const shape = root.querySelector('.shape');
  const sheetBytes = document.adoptedStyleSheets.map(
    (s) => [...s.cssRules].map((x) => x.cssText).join('').length,
  );
  const names = root
    .getAnimations({ subtree: true })
    .map((a) => `${a.animationName} ${a.effect.getTiming().duration}`);
  const at = (t) => {
    for (const a of root.getAnimations({ subtree: true })) {
      a.pause();
      a.currentTime = t;
    }
    return {
      rot: getComputedStyle(turn).rotate,
      x0: getComputedStyle(shape).clipPath.match(/[\d.]+%/)[0],
    };
  };
  return {
    names,
    sheetBytes,
    t0: at(0),
    t100: at(100),
    t200: at(200),
    t400: at(400),
    t649: at(649),
    t650: at(650),
    t1000: at(1000),
  };
});
console.log(JSON.stringify(r, null, 1));
await page.screenshot({ path: `${out}/simple-indeterminate.png` });
for (const id of ['determinate', 'shapes']) {
  await page.goto(base + id, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/simple-${id}.png` });
}
console.log('errors', JSON.stringify(errors));
await browser.close();
