// Probe for Q7 of the time pickers' plan (#939): how a horizontal dial could fit the window of a phone on its side. The
// prototype's own dialog, with styles laid over it and with its room for the dial set lower. No source is changed.
// A Storybook of this branch has to run first (prototype-p1.md says how).
//
// node .plan/time-pickers-1/probes/low-dial.ts <chromium|firefox> [port] [folder for screenshots]
import { chromium, firefox } from 'playwright';

const name = process.argv[2] as 'chromium' | 'firefox';
const port = process.argv[3] ?? '6006';
const shots = process.argv[4];
const browser = await { chromium, firefox }[name].launch();
console.log(name, browser.version());

/** Each variant is the styles of the dialog with a horizontal dial. */
const VARIANTS = {
  'as Material draws it': '',
  "Android's 12px above and below":
    '.host.dial-view.horizontal { padding-block: 12px; }',
  'the actions under the fields': `.host.dial-view.horizontal {
    padding-block: 12px;
    row-gap: 0;
    align-items: stretch;
    .time { grid-area: 1 / 1; align-self: start; }
    .dial { grid-area: 1 / 2 / 3; align-self: center; }
    .actions { grid-area: 2 / 1; align-self: end; }
  }`,
};
// The windows of the owner's phone on its side, in Firefox and in Brave, and the lowest of Playwright's table.
const WINDOWS = [
  [871, 361],
  [865, 303],
  [640, 293],
] as const;

for (const [variant, css] of Object.entries(VARIANTS)) {
  for (const [width, height] of WINDOWS) {
    for (const hourcycle of ['h12', 'h23']) {
      const page = await browser.newPage({ viewport: { width, height } });
      await page.addInitScript(() => {
        const own = window.matchMedia.bind(window);
        window.matchMedia = (query) =>
          own(query.replace('min-height: 376px', 'min-height: 1px'));
      });
      await page.goto(
        `http://localhost:${port}/iframe.html?viewMode=story&id=time-picker-prototype-p1--orientation`,
      );
      const picker = page.locator('mx-modal-time-picker').nth(2);
      await picker.waitFor({ state: 'attached', timeout: 90_000 });
      await page.waitForTimeout(700);
      const read = await picker.evaluate(
        async (element: any, [text, clock]) => {
          const sheet = new CSSStyleSheet();
          sheet.replaceSync(text!);
          const root = element.shadowRoot;
          root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
          element.setAttribute('hourcycle', clock);
          element.showModal();
          await new Promise((resolve) => setTimeout(resolve, 600));
          const dialog = root.querySelector('dialog');
          const size = (node: Element) => {
            const { width: w, height: h } = node.getBoundingClientRect();
            return `${Math.round(w)}x${Math.round(h)}`;
          };
          return `dialog ${size(dialog)}, needs ${dialog.scrollHeight}px, dial ${size(root.querySelector('.dial'))}, actions ${size(root.querySelector('.actions'))}, ${dialog.scrollHeight > dialog.clientHeight ? 'CUT OFF' : 'fits'}`;
        },
        [css, hourcycle],
      );
      console.log(`${width}x${height}, ${hourcycle}, ${variant}: ${read}`);
      if (shots)
        await page.screenshot({
          path: `${shots}/low-${name}-${width}x${height}-${hourcycle}-${variant.replaceAll(/\W+/g, '-')}.png`,
        });
      await page.close();
    }
  }
}
await browser.close();
