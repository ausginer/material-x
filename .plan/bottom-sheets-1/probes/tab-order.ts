// Probe for the sheet (#682): which elements of an open sheet are Tab stops, in which order, and what the dialog draws
// when it has focus, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/bottom-sheets-1/probes/tab-order.ts [chromium|firefox|webkit]
//
// The page is a button "before", the sheet and a button "after". The sheet is a <dialog> of a shadow tree with a handle
// before a slot that scrolls, 200px tall in all:
//   plain:    the dialog alone;
//   layer:    the dialog in a <div popover="manual">, as the element has it;
//   chosen:   the layer, with a <div> around the slot as the scroller in place of the slot, and with the forced-colors
//             edge only while :focus-visible doesn't match the dialog;
//   tabindex: the layer, with tabindex="-1" on the dialog.
// Its content: a button (short); a tall paragraph and a button (long); a tall paragraph (text); a tall paragraph with
// tabindex="0" (stop).
// Standard: Tab from "before" to "after" or the page's end, and Shift+Tab from "after" to "before".
// Modal: Tab, then Shift+Tab, five times each, from the focused dialog.
// focus: the dialog focused by Tab where it is a stop, and by dialog.focus() after a Tab: whether :focus-visible
//   matches and the computed outline, without and with emulated forced colors, where the sheet's edge is an outline.
// scroll: the standard sheet's stops as above, each with the scroll position that the End key gives there.
import { chromium, firefox, webkit } from 'playwright';

const html = `<!doctype html><button id="before">Before</button><div id="place"></div><button id="after">After</button>
<script>
const inner = (edge) => '<style>[popover] { inset: 0 auto auto 0; margin: 0; border: 0; padding: 0; width: 0; height: 0; overflow: visible; }' +
  'dialog { position: fixed; inset: auto 0 0; overflow: visible; } dialog[open] { display: flex; flex-direction: column; max-height: 200px; }' +
  '.scroller { display: block; flex: 1 1 auto; min-height: 0; overflow: auto; }' +
  '@media (forced-colors: active) { dialog { border: 0; } dialog' + edge + ' { outline: 1px solid CanvasText; outline-offset: -1px; } }</style>';
const slot = '<slot id="scroller" class="scroller"></slot>';
const dialog = (attribute, content = slot) => '<dialog' + attribute + '><button id="handle">Handle</button>' + content + '</dialog>';
const define = (name, markup, edge = '') => customElements.define(name, class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = inner(edge) + markup;
    this.layer = root.querySelector('[popover]');
    this.dialog = root.querySelector('dialog');
  }
  open(modal) { this.layer?.showPopover(); if (modal) this.dialog.showModal(); else this.dialog.show(); }
});
define('x-plain', dialog(''));
define('x-layer', '<div popover="manual">' + dialog('') + '</div>');
define('x-chosen', '<div popover="manual">' + dialog('', '<div id="scroller" class="scroller"><slot></slot></div>') + '</div>', ':not(:focus-visible)');
define('x-tabindex', '<div popover="manual">' + dialog(' tabindex="-1"') + '</div>');
</script>`;

type Host = HTMLElement & {
  dialog: HTMLDialogElement;
  open: (modal: boolean) => void;
};

const tall = '<p style="height: 1000px; margin: 0">Text</p>';
const contents = {
  short: '<button id="content">Content</button>',
  long: `${tall}<button id="content">Content</button>`,
  text: tall,
  stop: '<p id="content" tabindex="0" style="height: 1000px; margin: 0">Text</p>',
};
const engines = { chromium, firefox, webkit };
const names = process.argv.slice(2) as Array<keyof typeof engines>;

for (const name of names.length > 0
  ? names
  : (Object.keys(engines) as Array<keyof typeof engines>)) {
  const browser = await engines[name].launch();
  const page = await browser.newPage();
  console.log(name, browser.version());

  const open = async (tag: string, content: string, modal: boolean) => {
    await page.setContent(html);
    await page.evaluate(
      ([tag, content, modal]) => {
        const host = document.createElement(tag) as Host;
        host.innerHTML = content;
        document.querySelector('#place')!.append(host);
        host.open(modal);
      },
      [tag, content, modal] as const,
    );
  };
  const focus = async (target: string) =>
    await page.evaluate((target) => {
      const { dialog } = document.querySelector('#place')!
        .firstElementChild as Host;
      (target === 'dialog'
        ? dialog
        : document.querySelector<HTMLElement>(target)!
      ).focus();
    }, target);
  const active = async () =>
    await page.evaluate(() => {
      const element =
        document.activeElement?.shadowRoot?.activeElement ??
        document.activeElement!;
      return element.id || element.localName;
    });
  const walk = async (key: string, count: number, end?: string) => {
    const stops: string[] = [];
    for (let i = 0; i < count; i++) {
      await page.keyboard.press(key);
      const stop = await active();
      stops.push(stop);
      if (stop === end || (end && stop === 'body')) break;
    }
    return stops.join(' ');
  };

  for (const tag of ['x-plain', 'x-layer', 'x-tabindex', 'x-chosen']) {
    for (const [label, content] of Object.entries(contents)) {
      await open(tag, content, false);
      await focus('#before');
      const forward = await walk('Tab', 7, 'after');
      await focus('#after');
      const back = await walk('Shift+Tab', 7, 'before');
      console.log(
        `  ${tag} standard ${label}: Tab [${forward}] Shift+Tab [${back}]`,
      );

      await open(tag, content, true);
      await focus('dialog');
      const start = await active();
      const modalForward = await walk('Tab', 5);
      await focus('dialog');
      const modalBack = await walk('Shift+Tab', 5);
      console.log(
        `  ${tag} modal ${label}: from ${start} Tab [${modalForward}] Shift+Tab [${modalBack}]`,
      );
    }
  }

  for (const [tag, forcedColors] of [
    ['x-layer', 'none'],
    ['x-layer', 'active'],
    ['x-chosen', 'active'],
  ] as const) {
    await page.emulateMedia({ forcedColors });
    await open(tag, contents.short, false);
    const read = async () =>
      await page.evaluate(() => {
        const { dialog } = document.querySelector('#place')!
          .firstElementChild as Host;
        const style = getComputedStyle(dialog);
        return `focused ${dialog.matches(':focus')} focus-visible ${dialog.matches(':focus-visible')} outline ${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}`;
      });
    await focus('#before');
    console.log(`  focus ${tag} ${forcedColors} elsewhere: ${await read()}`);
    await page.keyboard.press('Tab');
    console.log(`  focus ${tag} ${forcedColors} by Tab: ${await read()}`);
    await focus('dialog');
    console.log(`  focus ${tag} ${forcedColors} by focus(): ${await read()}`);
  }

  await page.emulateMedia({ forcedColors: 'none' });

  for (const tag of ['x-layer', 'x-chosen']) {
    for (const label of ['text', 'stop'] as const) {
      await open(tag, contents[label], false);
      await focus('#before');
      const read: string[] = [];
      for (let i = 0; i < 5; i++) {
        const stop = await walk('Tab', 1);
        if (stop === 'after' || stop === 'body') break;
        await page.keyboard.press('End');
        await page.waitForTimeout(400);
        const top = await page.evaluate(() => {
          const { dialog } = document.querySelector('#place')!
            .firstElementChild as Host;
          const scroller = dialog.querySelector('#scroller')!;
          const { scrollTop } = scroller;
          scroller.scrollTop = 0;
          return Math.round(scrollTop);
        });
        read.push(`${stop} ${top}`);
      }
      console.log(`  scroll ${tag} ${label}: ${read.join(', ')}`);
    }
  }

  await browser.close();
}
