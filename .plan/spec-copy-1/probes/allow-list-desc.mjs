// node desc.mjs: whether a page's description is visible, for one page with isDescriptionVisible true and two with false.
import { chromium } from 'playwright';
const b = await chromium.launch();
const page = await (await b.newContext()).newPage();
for (const [url, t] of [
  [
    'https://m3.material.io/components',
    'Components are interactive building blocks',
  ],
  ['https://m3.material.io/foundations', 'Foundations inform the basis'],
  [
    'https://m3.material.io/foundations/desktop/overview',
    'Create desktop experiences with adaptive layouts',
  ],
  [
    'https://m3.material.io/foundations/layout/bidirectionality-rtl',
    'Design products that adapt to languages that read right-to-left',
  ],
]) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  const loc = page.getByText(t, { exact: false });
  const n = await loc.count();
  const vis = [];
  for (let i = 0; i < n; i++) vis.push(await loc.nth(i).isVisible());
  const tag = n
    ? await loc
        .first()
        .evaluate((e) =>
          `${e.tagName} ${e.closest('[class]')?.className ?? ''}`.slice(0, 80),
        )
    : '';
  console.log(url, '| count', n, '| visible', JSON.stringify(vis), '|', tag);
}
await b.close();
