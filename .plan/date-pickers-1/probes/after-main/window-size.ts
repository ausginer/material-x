// Probe for the date dialogs (#936): how a low window's layout is found when the window changed its size while no
// dialog of its kind was in the page, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/date-pickers-1/probes/after-main/window-size.ts [chromium|firefox|webkit]
//
// The element is a stand-in for `mx-modal-date-picker`: a shadow root whose <dialog>, in a <div popover="manual">, is a
// grid. In a window at least 560px wide and lower than 564px the header stands beside the calendar, and otherwise
// above it. Its one stylesheet is constructed and shared:
//   media: the layout is in an @media of that sheet, as in the prototype P2;
//   query: the script reads one MediaQueryList of the module, at each opening and at each change while it is connected,
//          and sets a class.
//
// Each case starts in a new page, and the windows go from upright (412 by 780) to low (871 by 361) and back:
//   new:   a dialog is drawn and removed, the window changes, and another element is connected and opened;
//   again: the same, and the first element is connected again;
//   shut:  a dialog is drawn and closed, the window changes, and the same dialog is opened;
//   open:  the window changes under the open dialog.
// "late" is a reading that is wrong, with what the element draws once the window has changed by 1px more.
import { chromium, firefox, webkit, type Page } from 'playwright';

const html = `<!doctype html><body style="margin: 0"><script>
const QUERY = '(width >= 560px) and (height < 564px)';
const BASE = '[popover] { inset: 0 auto auto 0; margin: 0; border: 0; padding: 0; inline-size: 0; block-size: 0; overflow: visible; }' +
  'dialog { position: fixed; padding: 0; border: 0; } dialog[open] { display: grid; grid-template-columns: 200px; }' +
  '.header { block-size: 50px; } .calendar { block-size: 100px; }';
const BESIDE = 'grid-template-columns: 100px 200px;';
const sheets = {
  media: BASE + '@media ' + QUERY + ' { dialog[open] { ' + BESIDE + ' } }',
  query: BASE + 'dialog.low[open] { ' + BESIDE + ' }',
};
const list = matchMedia(QUERY);
for (const [name, text] of Object.entries(sheets)) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(text);
  customElements.define('x-' + name, class extends HTMLElement {
    constructor() {
      super();
      const root = this.attachShadow({ mode: 'open' });
      root.adoptedStyleSheets = [sheet];
      root.innerHTML = '<div popover="manual"><dialog><div class="header"></div><div class="calendar"></div></dialog></div>';
      this.update = () => root.querySelector('dialog').classList.toggle('low', list.matches);
    }
    connectedCallback() { list.addEventListener('change', this.update); }
    disconnectedCallback() { list.removeEventListener('change', this.update); }
    open() {
      this.update();
      const layer = this.shadowRoot.firstElementChild;
      if (!layer.matches(':popover-open')) layer.showPopover();
      layer.firstElementChild.showModal();
    }
    shut() {
      const layer = this.shadowRoot.firstElementChild;
      layer.firstElementChild.close();
      layer.hidePopover();
    }
    read() {
      const header = this.shadowRoot.querySelector('.header').getBoundingClientRect();
      const calendar = this.shadowRoot.querySelector('.calendar').getBoundingClientRect();
      return header.top === calendar.top ? 'beside' : 'above';
    }
  });
}
</script>`;

type Host = HTMLElement & {
  open: () => void;
  shut: () => void;
  read: () => string;
};
type Size = Readonly<{ width: number; height: number }>;

const UPRIGHT: Size = { width: 412, height: 780 };
const LOW: Size = { width: 871, height: 361 };
const expected = ({ width, height }: Size) =>
  width >= 560 && height < 564 ? 'beside' : 'above';

/** Two frames, so that the page has been drawn. */
async function draw(page: Page): Promise<void> {
  await page.evaluate(
    async () =>
      await new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      }),
  );
}

async function resize(page: Page, size: Size): Promise<void> {
  await page.setViewportSize(size);
  await page.waitForFunction(
    ({ width, height }) => innerWidth === width && innerHeight === height,
    size,
  );
  await draw(page);
}

async function read(page: Page): Promise<string> {
  return await page.evaluate(() =>
    (document.body.lastElementChild as Host).read(),
  );
}

const CASES = ['new', 'again', 'shut', 'open'] as const;
const engines = { chromium, firefox, webkit };
const names = process.argv.slice(2) as Array<keyof typeof engines>;

for (const name of names.length > 0
  ? names
  : (Object.keys(engines) as Array<keyof typeof engines>)) {
  const browser = await engines[name].launch();
  console.log(name, browser.version());

  for (const variant of ['media', 'query']) {
    for (const testCase of CASES) {
      const readings: string[] = [];

      for (const [from, to] of [
        [UPRIGHT, LOW],
        [LOW, UPRIGHT],
      ] as const) {
        const page = await browser.newPage({ viewport: from });
        await page.setContent(html);
        await page.evaluate(
          ([tag, testCase]) => {
            const host = document.createElement(tag) as Host;
            document.body.append(host);
            host.open();
            (window as { kept?: Host }).kept =
              testCase === 'new' ? (document.createElement(tag) as Host) : host;
          },
          [`x-${variant}`, testCase] as const,
        );
        await draw(page);
        const first = await read(page);

        await page.evaluate((testCase) => {
          const host = document.body.lastElementChild as Host;
          if (testCase === 'shut') host.shut();
          if (testCase === 'new' || testCase === 'again') {
            host.shut();
            host.remove();
          }
        }, testCase);
        await draw(page);
        await resize(page, to);

        if (testCase !== 'open') {
          await page.evaluate(() => {
            const { kept } = window as { kept?: Host };
            if (!kept!.isConnected) document.body.append(kept!);
            kept!.open();
          });
          await draw(page);
        }

        const reading = await read(page);
        let text = first === expected(from) ? '' : `first ${first}, `;
        text += reading;

        if (reading !== expected(to)) {
          await resize(page, { width: to.width, height: to.height + 1 });
          text += ` WRONG, late: ${await read(page)}`;
        }

        readings.push(`${from.width} to ${to.width}: ${text}`);
        await page.close();
      }

      console.log(`  ${variant} ${testCase}: ${readings.join('; ')}`);
    }
  }

  await browser.close();
}
