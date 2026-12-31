// Probe for the sheet (#682): what an element that joins the page draws after the window crossed a width while no element
// of its kind was connected, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/bottom-sheets-1/probes/window-width.ts [chromium|firefox|webkit]
//
// The element is a stand-in for the sheet: a shadow root whose <dialog>, in a <div popover="manual">, is fixed at the
// window's bottom with 2000px of content. In a window wider than 640px it is at most 640px wide with 56px at its sides
// and above it, and otherwise as wide as the window with 72px above it. Its one stylesheet is constructed and shared:
//   media:     the wide window's values in @media (width > 640px);
//   units:     both values from 100vw, with a step at 640px in clamp(), and no @media;
//   document:  a document sheet sets a property on :root under the @media, and the element's sheet queries it with
//              @container style();
//   container: the layer is as wide as the window and a size container, and the sheet queries it with @container.
//
// Each case starts in a new page: an element is drawn in the first window and removed, the window changes, and then
//   new:       another element is connected, with the first one kept;
//   collected: the same, after a garbage collection of the first;
//   again:     the first element is connected again;
//   never:     an element is connected, and none was before;
//   stays:     the first element isn't removed.
// A reading is the dialog's width and top. "late" is a reading that is wrong, with what the element draws once the
// window has changed by 1px more. The windows are 800px tall.
import { chromium, firefox, webkit, type Page } from 'playwright';

const html = `<!doctype html><body style="margin: 0"><script>
const WIDE = 'max-inline-size: min(640px, 100% - 112px);';
const LAYER = '[popover] { inset: 0 auto auto 0; margin: 0; border: 0; padding: 0; inline-size: 0; block-size: 0; overflow: visible; }';
const DIALOG = 'dialog { position: fixed; inset: auto 0 0; box-sizing: border-box; margin: 0 auto; border: 0; padding: 0; inline-size: auto; max-inline-size: none; overflow: hidden; max-block-size: calc(100% - var(--top)); }';
const sheets = {
  media: ':host { --top: 72px; }' + LAYER + DIALOG + '@media (width > 640px) { :host { --top: 56px; } dialog { ' + WIDE + ' } }',
  units: ':host { --wide: clamp(0px, (100vw - 640px) * 9999, 56px); --top: clamp(56px, 72px - (100vw - 640px) * 9999, 72px); }' + LAYER + DIALOG +
    'dialog { max-inline-size: min(640px, 100% - 2 * var(--wide)); }',
  document: LAYER + DIALOG + 'dialog { --top: 72px; } @container style(--window-wide: 1) { dialog { --top: 56px; ' + WIDE + ' } }',
  container: LAYER + DIALOG + '[popover] { inline-size: 100vw; container-type: inline-size; } dialog { --top: 72px; } @container (width > 640px) { dialog { --top: 56px; ' + WIDE + ' } }',
};
const own = new CSSStyleSheet();
own.replaceSync('@media (width > 640px) { :root { --window-wide: 1; } }');
document.adoptedStyleSheets.push(own);
for (const [name, text] of Object.entries(sheets)) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(text);
  customElements.define('x-' + name, class extends HTMLElement {
    constructor() {
      super();
      const root = this.attachShadow({ mode: 'open' });
      root.adoptedStyleSheets = [sheet];
      root.innerHTML = '<div popover="manual"><dialog><div style="block-size: 2000px"></div></dialog></div>';
    }
    open(modal) {
      const layer = this.shadowRoot.firstElementChild;
      const dialog = layer.firstElementChild;
      if (dialog.open) dialog.close();
      if (!layer.matches(':popover-open')) layer.showPopover();
      if (modal) dialog.showModal(); else dialog.show();
    }
    read() {
      const { width, top } = this.shadowRoot.querySelector('dialog').getBoundingClientRect();
      return Math.round(width) + ' ' + Math.round(top);
    }
  });
}
</script>`;

type Host = HTMLElement & {
  open: (modal: boolean) => void;
  read: () => string;
};

const HEIGHT = 800;
const expected = (width: number) =>
  width > 640 ? `${Math.min(640, width - 112)} 56` : `${width} 72`;

/** Two frames, so that the page has been drawn. */
async function draw(page: Page): Promise<void> {
  await page.evaluate(
    async () =>
      await new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      }),
  );
}

async function resize(page: Page, width: number): Promise<void> {
  await page.setViewportSize({ width, height: HEIGHT });
  await page.waitForFunction((width) => innerWidth === width, width);
  await draw(page);
}

/** Connects a new element, or the one that was kept, opens it, and reads it once it is drawn. */
async function connect(
  page: Page,
  tag: string,
  modal: boolean,
  again = false,
): Promise<string> {
  await page.evaluate(
    ([tag, modal, again]) => {
      const kept = (window as { kept?: Host }).kept;
      const host = again ? kept! : (document.createElement(tag) as Host);
      document.body.append(host);
      host.open(modal);
    },
    [tag, modal, again] as const,
  );
  await draw(page);
  return await read(page);
}

async function read(page: Page): Promise<string> {
  return await page.evaluate(() =>
    (document.body.lastElementChild as Host).read(),
  );
}

const CASES = ['new', 'collected', 'again', 'never', 'stays'] as const;
const WINDOWS = [
  [412, 800],
  [800, 412],
  [640, 641],
  [641, 640],
  [412, 700],
] as const;
const engines = { chromium, firefox, webkit };
const names = process.argv.slice(2) as Array<keyof typeof engines>;

for (const name of names.length > 0
  ? names
  : (Object.keys(engines) as Array<keyof typeof engines>)) {
  const browser = await engines[name].launch();
  console.log(name, browser.version());

  for (const variant of ['media', 'units', 'document', 'container']) {
    const tag = `x-${variant}`;

    for (const testCase of CASES) {
      const wrong: string[] = [];
      let readings = 0;

      for (const modal of [false, true]) {
        for (const [from, to] of WINDOWS) {
          const page = await browser.newPage({
            viewport: { width: from, height: HEIGHT },
          });
          await page.setContent(html);
          const label = `${modal ? 'modal' : 'standard'} ${from} to ${to}`;

          if (testCase !== 'never') {
            const first = await connect(page, tag, modal);
            if (first !== expected(from)) {
              wrong.push(
                `${label}: first drawn ${first}, not ${expected(from)}`,
              );
            }
          }

          if (testCase !== 'never' && testCase !== 'stays') {
            await page.evaluate((keep) => {
              const host = document.body.lastElementChild as Host;
              if (keep) (window as { kept?: Host }).kept = host;
              host.remove();
            }, testCase !== 'collected');
            await draw(page);
            if (testCase === 'collected') await page.requestGC();
          }

          await resize(page, to);
          const reading =
            testCase === 'stays'
              ? await read(page)
              : await connect(page, tag, modal, testCase === 'again');
          readings += 1;

          if (reading !== expected(to)) {
            const after = to + (to > 640 ? 1 : -1);
            await resize(page, after);
            const late = await read(page);
            wrong.push(
              `${label}: ${reading}, not ${expected(to)}; late, at ${after}: ${late}${late === expected(after) ? '' : `, not ${expected(after)}`}`,
            );
          }

          await page.close();
        }
      }

      console.log(
        `  ${variant} ${testCase}: ${wrong.length === 0 ? `right, ${readings} readings` : `${wrong.length} wrong of ${readings}`}`,
      );
      for (const line of wrong) console.log(`    ${line}`);
    }
  }

  await browser.close();
}
