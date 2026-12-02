// node header.mjs: loads two pages in Chromium and reports whether headerTitle, title and description texts are rendered.
import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext();
const page = await ctx.newPage();
for (const [url, texts] of [
  [
    'https://m3.material.io/foundations/watches/overview',
    ['Design for watches', 'Watches'],
  ],
  [
    'https://m3.material.io/styles/color/static/baseline',
    ['Static color schemes', 'Static'],
  ],
  ['https://m3.material.io/components/app-bars/overview', ['App bars', 'XR']],
]) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  const h1 = await page.locator('h1').allInnerTexts();
  const tabs = await page.locator('[role=tab], a[role=tab]').allInnerTexts();
  console.log(
    url,
    '| h1:',
    JSON.stringify(h1),
    '| tabs:',
    JSON.stringify(tabs),
  );
}
await b.close();
