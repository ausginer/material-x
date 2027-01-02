// What a held key does to a button that switches a state, with and without the
// default of its repeats. Run from the repository root:
// node .plan/date-pickers-2/probes/held-button.ts
import { createRequire } from 'node:module';

const { chromium, firefox, webkit } = createRequire(
  `${process.cwd()}/packages/material-x/package.json`,
)('playwright');

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  const page = await browser.newPage();

  for (const guarded of [false, true]) {
    for (const key of ['Enter', 'Space']) {
      await page.setContent('<div id="host"></div>');
      await page.evaluate((isGuarded: boolean) => {
        const host = document.querySelector('#host')!;
        // The button is in a shadow tree, and the listener on its host, as the
        // picker has an `mx-icon-button`.
        const button = document.createElement('button');
        host
          .attachShadow({ mode: 'open', delegatesFocus: true })
          .append(button);
        const state = { clicks: 0, keydowns: 0, repeats: 0 };
        Object.assign(globalThis, { state });
        host.addEventListener('click', () => {
          state.clicks += 1;
        });
        host.addEventListener('keydown', (event) => {
          const { repeat } = event as KeyboardEvent;
          state.keydowns += 1;
          state.repeats += repeat ? 1 : 0;

          if (isGuarded && repeat) {
            event.preventDefault();
          }
        });
        button.focus();
      }, guarded);

      // One press and five repeats, and then a second press.
      for (let index = 0; index < 6; index += 1) {
        await page.keyboard.down(key);
      }

      await page.keyboard.up(key);
      const held = await page.evaluate('({ ...state })');
      await page.keyboard.press(key);
      const again = await page.evaluate('state.clicks');
      console.log(
        `${type.name()} | ${key} | ${guarded ? 'repeats without their default' : 'plain'} | ${JSON.stringify(held)} | clicks after one more press: ${again}`,
      );
    }
  }

  await browser.close();
}
