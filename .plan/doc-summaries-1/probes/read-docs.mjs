import { chromium } from 'playwright';
const base = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage();
const out = [];
async function summary(id) {
  await page.goto(`${base}/iframe.html?id=${id}&viewMode=docs`);
  await page.waitForSelector('h2', { timeout: 60000 });
  return page.evaluate(() => {
    const h = [...document.querySelectorAll('h2')].find(
      (e) => e.textContent.trim() === 'Summary',
    );
    const parts = [];
    for (
      let el = h.nextElementSibling;
      el && !/^H[12]$/.test(el.tagName);
      el = el.nextElementSibling
    )
      parts.push(el.outerHTML);
    return parts;
  });
}
for (const id of ['interactive-card--docs', 'card--docs', 'fab-link--docs']) {
  const parts = await summary(id);
  out.push(
    `## ${id}: ${parts.length} element(s) under Summary until the next h2`,
  );
  for (const p of parts) out.push(p.replace(/ class="[^"]*"/g, ''));
}
await page.goto(`${base}/iframe.html?id=button-regular--docs&viewMode=docs`);
await page.waitForSelector('h2', { timeout: 60000 });
const rows = await page.evaluate(() =>
  [...document.querySelectorAll('tr')]
    .filter((tr) =>
      /^(type|--md-button-press-duration)$/.test(
        tr.querySelector('td code')?.textContent ?? '',
      ),
    )
    .map((tr) => tr.lastElementChild.innerHTML),
);
out.push(
  '## button-regular--docs: the `type` attribute and `--md-button-press-duration`, their description cells',
);
out.push(...rows.map((r) => r.replace(/ class="[^"]*"/g, '')));
console.log(out.join('\n'));
await browser.close();
