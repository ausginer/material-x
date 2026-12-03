// Does the site give a part's block canon id as an anchor? Loads the menus' specs tab and looks for the id, piercing shadow roots.
import { createRequire } from 'node:module';
const require = createRequire(process.argv[2] + '/package.json');
const { chromium } = require('playwright');
const browser = await chromium.launch();
const page = await (await browser.newContext()).newPage();
const url =
  'https://m3.material.io/components/menus/specs#a80df2f9-8610-4ce0-b3a3-b9ee749d5c98';
await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
await page.waitForTimeout(4000);
for (const id of [
  'a80df2f9-8610-4ce0-b3a3-b9ee749d5c98',
  '8a8d697a-cd74-44c2-b502-f7ce0704d44e',
]) {
  const count = await page.locator(`[id="${id}"]`).count();
  console.log(id, 'elements with that id:', count);
}
const info = await page.evaluate(() => {
  const out = [];
  const walk = (root) => {
    for (const el of root.querySelectorAll('*')) {
      if (/baseline/i.test(el.textContent ?? '') && /^H[2-4]$/.test(el.tagName))
        out.push({
          tag: el.tagName,
          id: el.id,
          text: el.textContent.trim().slice(0, 40),
          parentIds: [
            el.parentElement?.id,
            el.parentElement?.parentElement?.id,
            el.closest('[id]')?.id,
          ],
        });
      if (el.shadowRoot) walk(el.shadowRoot);
    }
  };
  walk(document);
  return { out, scrollY: window.scrollY };
});
console.log(JSON.stringify(info, null, 1));
await browser.close();
