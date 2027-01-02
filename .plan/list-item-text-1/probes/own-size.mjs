// Is a model of the list item drawn as before the repair, at the text's own size? Compares screenshots in three engines.
// Run from the repository root: node .plan/list-item-text-1/probes/own-size.mjs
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

const CONTENTS = {
  'one line':
    '<span slot="overline">Mail</span>Inbox<span slot="support">Spec</span>',
  'support of two lines':
    '<span slot="overline">Mail</span>Inbox<span slot="support">24 new messages from your colleagues, friends</span>',
  'support over two lines': `<span slot="overline">Mail</span>Inbox<span slot="support">${LONG}</span>`,
  'support over two lines, right to left': `<span slot="support">${LONG}</span>Inbox`,
  'overline over one line': `<span slot="overline">${LONG}</span>Inbox<span slot="support">Spec</span>`,
  'one long word in each': `<span slot="overline">${'x'.repeat(60)}</span>Inbox<span slot="support">${'x'.repeat(60)}</span>`,
  'two elements in a slot':
    '<span slot="support">Edited</span> <span slot="support">yesterday</span>Inbox',
  'two blocks in a slot':
    '<div slot="support">One line</div>Inbox<div slot="support">Another line</div>',
  'a line break': '<span slot="support">One<br>Two</span>Inbox',
  'an inline block':
    '<span slot="support"><i style="display: inline-block; width: 18px; height: 18px; background: red"></i> Spec</span>Inbox',
};

for (const [name, type] of Object.entries({ chromium, firefox, webkit })) {
  const browser = await type.launch(
    name === 'chromium' ? { channel: 'chromium' } : {},
  );
  const page = await browser.newPage({ viewport: { width: 320, height: 300 } });
  console.log(name, browser.version());
  for (const [content, html] of Object.entries(CONTENTS)) {
    const shots = {};
    for (const [sheet, css] of Object.entries(SHEETS)) {
      await page.setContent('<!doctype html><body></body>');
      await page.evaluate(add, [
        BASE + css,
        html,
        content.includes('right') ? 'rtl' : 'ltr',
        sheet,
      ]);
      shots[sheet] = await page.screenshot();
    }
    const is = (sheet) =>
      shots.before.equals(shots[sheet]) ? 'as before' : 'DIFFERS';
    console.log(
      `  ${content}: repair ${is('repair')}, line clamp ${is('clamp')}`,
    );
  }
  await browser.close();
}
