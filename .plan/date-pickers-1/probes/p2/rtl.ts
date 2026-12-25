// Where the docked calendar stands when the field's part of the page, or the whole page, is right to left. Firefox misplaces a
// popover whose direction isn't the page's (Mozilla's bug 2019601), as src/menu/menu.mdx says of the menu.
//
// PORT=6038 node .plan/date-pickers-1/probes/p2/rtl.ts <chromium|firefox|webkit>
import { engine, launch, openStory } from './shared.ts';

const browser = await launch();
console.log('#', engine, browser.version());

for (const direction of ['ltr', 'rtl']) {
  const page = await openStory(browser, 'form', [900, 700], 'lang:fa');
  await page.evaluate((dir) => {
    document.documentElement.dir = dir;
  }, direction);
  const picker = page.locator('mx-date-picker').first();
  await picker.locator('.toggle').click();
  await page.waitForTimeout(700);
  console.log(
    `a right-to-left field in a page that is ${direction}: ${await picker.evaluate(
      (element: any) => {
        const popup = element.shadowRoot
          .querySelector('.popup')
          .getBoundingClientRect();
        const box = element.getBoundingClientRect();
        return `calendar ${popup.left.toFixed(0)}-${popup.right.toFixed(0)}, field ${box.left.toFixed(0)}-${box.right.toFixed(0)}`;
      },
    )}`,
  );
  await page.context().close();
}
await browser.close();
