// node hidden.mjs: whether text from an isHidden block is rendered.
import { chromium } from 'playwright';
const b = await chromium.launch();
const page = await (await b.newContext()).newPage();
for (const [url, t] of [
  [
    'https://m3.material.io/components/switch/guidelines',
    'Switches should be used instead of radio buttons if each item',
  ],
  [
    'https://m3.material.io/styles/typography/applying-type',
    'When scaling between a desktop and TV display',
  ],
]) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  const loc = page.getByText(t, { exact: false });
  const n = await loc.count();
  const vis = [];
  for (let i = 0; i < n; i++) vis.push(await loc.nth(i).isVisible());
  console.log(url, '| count', n, '| visible', JSON.stringify(vis));
}
await b.close();
