// node shown.mjs: whether a page's description, a caption and a caption label are rendered.
import { chromium } from 'playwright';
const b = await chromium.launch();
const page = await (await b.newContext()).newPage();
const probe = async (url, texts) => {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  for (const t of texts)
    console.log(
      url,
      '|',
      JSON.stringify(t),
      '→',
      await page.getByText(t, { exact: false }).count(),
    );
};
await probe('https://m3.material.io/foundations/building-for-all/user-needs', [
  'Building for everyone with everyone',
]);
await probe('https://m3.material.io/foundations/desktop/overview', [
  'Create desktop experiences with adaptive layouts',
]);
await probe('https://m3.material.io/components/switch/specs', [
  'Handle (formerly "thumb")',
]);
await probe('https://m3.material.io/components/switch/guidelines', [
  'Do',
  "Don't",
]);
await probe('https://m3.material.io/components', [
  'Button groups organize buttons',
]);
await b.close();
