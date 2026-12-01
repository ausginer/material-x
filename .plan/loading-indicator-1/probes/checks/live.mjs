import { createRequire } from 'node:module';
const require = createRequire('/workspaces/material-x/package.json');
const { chromium } = require('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 560, height: 300 } });
await page.goto(
  'http://localhost:6006/iframe.html?viewMode=story&id=prototypes-loading-indicator--indeterminate',
  { waitUntil: 'networkidle' },
);
await page.waitForTimeout(1000);
// Which animations run on the compositor? Chrome's CDP Animation domain doesn't say directly;
// a busy main thread shows it: block it for 600 ms and see which carrier keeps moving.
for (let i = 0; i < 3; i++) {
  await page.screenshot({
    path: `${process.argv[2]}/live-${i}.png`,
    clip: { x: 0, y: 60, width: 560, height: 220 },
  });
  await page.waitForTimeout(173);
}
await page.evaluate(() => {
  const t = performance.now();
  setTimeout(() => {
    while (performance.now() - t < 1200);
  }, 0);
});
await page.waitForTimeout(500);
await page
  .screenshot({
    path: `${process.argv[2]}/blocked.png`,
    clip: { x: 0, y: 60, width: 560, height: 220 },
    timeout: 5000,
  })
  .catch((e) =>
    console.log('shot during block failed:', e.message.split('\n')[0]),
  );
await browser.close();
