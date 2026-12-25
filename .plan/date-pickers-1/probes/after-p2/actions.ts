// Long texts of the actions, and the place of the range dialog's input view.
// Material's dialogs put the confirming action above the dismissive one when the two are stacked, and P2 has them the other
// way round. The probe reads P2, and P2 with `flex-wrap: wrap-reverse`.
//
// PORT=6006 node .plan/date-pickers-1/probes/after-p2/actions.ts <chromium|firefox|webkit>
import { port } from '../p1/shared.ts';
import { engine, launch, openStory } from '../p2/shared.ts';

const browser = await launch();
console.log('#', engine, browser.version());
const TEXTS = {
  en: ['Clear', 'Cancel', 'OK'],
  de: ['Löschen', 'Abbrechen', 'Übernehmen'],
  ru: ['Очистить', 'Отмена', 'Подтвердить'],
} as const;

for (const window of [
  [871, 361],
  [560, 280],
] as const) {
  for (const [lang, [, cancel, confirm]] of Object.entries(TEXTS)) {
    const page = await openStory(browser, 'modal', window);
    await page.locator('mx-button').first().click();
    await page.waitForTimeout(500);
    const boxes = await page
      .locator('mx-modal-date-picker')
      .first()
      .evaluate(
        async (element: any, texts: readonly string[]) => {
          const root = element.shadowRoot;
          element.querySelector('[slot=cancel]').textContent = texts[0];
          element.querySelector('[slot=confirm]').textContent = texts[1];
          const read = () => {
            const [cancel, confirm] = ['.cancel', '.confirm'].map((name) =>
              root
                .querySelector(name)
                .shadowRoot.querySelector('button')
                .getBoundingClientRect(),
            );
            const dialog = root.querySelector('dialog').getBoundingClientRect();
            return `cancel ${Math.round(cancel.top)}-${Math.round(cancel.bottom)}, confirm ${Math.round(confirm.top)}-${Math.round(confirm.bottom)}, inside ${Math.max(cancel.bottom, confirm.bottom) <= dialog.bottom && Math.min(cancel.left, confirm.left) >= dialog.left}`;
          };
          const before = read();
          const sheet = new CSSStyleSheet();
          sheet.replaceSync('.actions { flex-wrap: wrap-reverse !important; }');
          root.adoptedStyleSheets.push(sheet);
          return `P2: ${before}; reversed: ${read()}`;
        },
        [cancel, confirm],
      );
    console.log(`${window.join('x')} ${lang}: ${boxes}`);
    await page.context().close();
  }
}

for (const [lang, texts] of Object.entries(TEXTS)) {
  const page = await openStory(browser, 'form', [900, 700]);
  await page.locator('mx-date-picker .toggle').first().click();
  await page.waitForTimeout(400);
  const result = await page
    .locator('mx-date-picker')
    .first()
    .evaluate((element: any, texts: readonly string[]) => {
      ['clear', 'cancel', 'confirm'].forEach((name, index) => {
        element.querySelector(`[slot=${name}]`).textContent = texts[index];
      });
      const root = element.shadowRoot;
      const row = root.querySelector('.popup .actions');
      const buttons = ['.clear', '.cancel', '.confirm'].map((name) =>
        row
          .querySelector(name)
          .shadowRoot.querySelector('button')
          .getBoundingClientRect(),
      );
      const width = buttons.reduce((sum, box) => sum + box.width, 16);
      return `the three texts need ${Math.ceil(width)} of ${row.clientWidth}px`;
    }, texts);
  console.log(`docked ${lang}: ${result}`);
  await page.context().close();
}

for (const window of [
  [412, 780],
  [900, 700],
] as const) {
  // The helper waits for an element that this story doesn't have.
  const context = await browser.newContext({
    viewport: { width: window[0], height: window[1] },
  });
  const page = await context.newPage();
  await page.goto(
    `http://localhost:${port}/iframe.html?id=date-picker--modal-range&viewMode=story&args=layout:basic`,
  );
  await page.waitForSelector('mx-modal-date-range-picker', {
    state: 'attached',
  });
  await page.locator('mx-button').first().click();
  await page.waitForTimeout(500);
  const read = async () =>
    await page
      .locator('mx-modal-date-range-picker')
      .first()
      .evaluate((element: any) => {
        const root = element.shadowRoot;
        const { top, bottom } = root
          .querySelector('dialog')
          .getBoundingClientRect();
        const ok = root
          .querySelector('.confirm')
          .shadowRoot.querySelector('button')
          .getBoundingClientRect();
        return `dialog ${Math.round(top)}-${Math.round(bottom)}, OK ends at ${Math.round(ok.bottom)}`;
      });
  const calendar = await read();
  await page
    .locator('mx-modal-date-range-picker .switch button')
    .first()
    .click();
  await page.waitForTimeout(500);
  console.log(
    `range, basic, ${window.join('x')}: calendar ${calendar}; input ${await read()}`,
  );
  await page.context().close();
}

await browser.close();
