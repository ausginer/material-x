// Do limits in lh grow with the text, in each way and order of enlarging it that an engine here offers?
// Run from the repository root: node .plan/list-item-text-1/probes/enlarged.mjs
import { createRequire } from 'node:module';

const { chromium, firefox, webkit } = createRequire(
  new URL('../../../package.json', import.meta.url),
)('playwright');
const LONG =
  '24 new messages from your colleagues and your friends and from everyone else in the office today and tomorrow';
/** The rules of the item's three texts, with the class of a slot with content as an attribute. */
const BASE = `
  slot { display: none; line-height: 0 }
  slot[data-slotted] { display: block }
  :host { display: flex; width: 260px; background: #eee }
  .content { flex: 1 1 15%; min-inline-size: 0; display: flex; flex-direction: column }
  .label, .overline, .support { min-block-size: 0; overflow: hidden; text-overflow: ellipsis }
  .label { font: 16px/24px sans-serif }
  .overline { font: 11px/16px sans-serif }
  .support { font: 14px/20px sans-serif }`;
const SHEETS = {
  before:
    '.label, .overline, .support { align-content: center } .overline { max-block-size: 20px } .support { max-block-size: 40px }',
  repair: '.overline { max-block-size: 1lh } .support { max-block-size: 2lh }',
  clamp:
    '.overline, .support { -webkit-box-orient: vertical; -webkit-line-clamp: 1 } .support { -webkit-line-clamp: 2 } :is(.overline, .support)[data-slotted] { display: -webkit-box }',
};
/** Adds the model of an item to the page. */
const add = ([css, html, dir, id]) => {
  const item = document.createElement('x-item');
  item.id = id;
  item.dir = dir;
  item.innerHTML = html;
  item.attachShadow({
    mode: 'open',
  }).innerHTML = `<style>${css}</style><div class="content"><slot class="overline" name="overline"></slot><slot class="label"></slot><slot class="support" name="support"></slot></div>`;
  for (const slot of item.shadowRoot.querySelectorAll('slot')) {
    slot.toggleAttribute('data-slotted', slot.assignedNodes().length > 0);
  }
  document.body.append(item);
};

const HTML =
  '<!doctype html><meta name="viewport" content="width=device-width"><body></body>';
const addAll = async (page) => {
  for (const [sheet, css] of Object.entries(SHEETS)) {
    await page.evaluate(add, [
      BASE + css,
      `<span slot="overline">${LONG}</span>Inbox<span slot="support">${LONG}</span>`,
      'ltr',
      sheet,
    ]);
  }
};
const resize = (page, percent) =>
  page.evaluate(
    (value) =>
      document.documentElement.style.setProperty('text-size-adjust', value),
    `${percent}%`,
  );
const read = (page) =>
  page.evaluate(async () => {
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    return [...document.querySelectorAll('x-item')]
      .map(
        (item) =>
          `  ${item.id}: ${['overline', 'support']
            .map((name) => {
              const slot = item.shadowRoot.querySelector(`.${name}`);
              const box = slot.getBoundingClientRect();
              const range = document.createRange();
              range.selectNodeContents(slot.assignedElements()[0]);
              const shown = [...range.getClientRects()].filter(
                ({ top, bottom }) =>
                  top < box.bottom - 0.5 && bottom > box.top + 0.5,
              );
              const whole = shown.every(
                ({ top, bottom }) =>
                  top >= box.top - 0.5 && bottom <= box.bottom + 0.5,
              );
              return `${name} ${box.height.toFixed(1)}px, ${new Set(shown.map(({ top }) => top)).size} lines, ${whole ? 'whole' : 'CUT'}`;
            })
            .join('; ')}`,
      )
      .join('\n');
  });

const phone = await chromium.launch({ channel: 'chromium' });
for (const percent of [100, 115, 130, 150, 175, 200]) {
  for (const order of ['before', 'after']) {
    const page = await phone.newPage({
      viewport: { width: 320, height: 900 },
      isMobile: true,
      hasTouch: true,
    });
    await page.setContent(HTML);
    if (order === 'before') {
      await resize(page, percent);
    }
    await addAll(page);
    if (order === 'after') {
      await read(page);
      await resize(page, percent);
    }
    console.log(
      `chromium, a phone, text-size-adjust ${percent}% set ${order} the items are added\n${await read(page)}`,
    );
    await page.close();
  }
}
await phone.close();

for (const [name, type, options] of [
  [
    'firefox, the system text scale of 200% as a zoom of the text',
    firefox,
    {
      firefoxUserPrefs: {
        'ui.textScaleFactor': 200,
        'browser.display.os-zoom-behavior': 2,
      },
    },
  ],
  ['firefox, own size', firefox, {}],
  ['webkit, own size', webkit, {}],
]) {
  const browser = await type.launch(options);
  const page = await browser.newPage({ viewport: { width: 320, height: 900 } });
  await page.setContent(HTML);
  await addAll(page);
  console.log(`${name}\n${await read(page)}`);
  await browser.close();
}
