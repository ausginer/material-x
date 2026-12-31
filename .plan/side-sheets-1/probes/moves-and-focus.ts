// Probe for the side sheet (#937, repo:RD-221), after #1097, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/side-sheets-1/probes/moves-and-focus.ts [chromium|firefox|webkit]
//
// The sheet is a <dialog> in a <div popover="manual"> with the styles of core/styles/dialog-layer at 46b437bc2: no size
// when it is shown. The standard sheet leaves it hidden and display: contents, in a flex row beside the page's body, and
// opens from no width in 400 ms, linear. The dialog has a header with a button, a scroller and a button of actions.
//
// move:   an open sheet whose field has focus, moved by append() to another row, taken out and put back a frame later, or
//         moved by moveBefore(). No code acts on it. Read at once, after the next frame and 600 ms later: open, :modal,
//         the layer, the width, the animations, the focus. Then close(): the native events and the focus.
// change: the other method on an open sheet, in both directions, with this layer: focus, caret, scroll, box, body.
// tab:    a long text in which nothing takes focus. The Tab stops, and where End scrolls, with the slot as the scroller
//         and with an element around the slot.
// ring:   forced colors, the dialog focused: its outline with the edge always, and only without :focus-visible.
import { chromium, firefox, webkit, type Page } from 'playwright';

const engines = { chromium, firefox, webkit };
const names = process.argv.slice(2) as Array<keyof typeof engines>;

const css = `:host { display: contents; }
.layer { inset: 0 auto auto 0; margin: 0; border: 0; padding: 0; width: 0; height: 0; overflow: visible; background: none; }
.layer:not(:popover-open) { display: contents; }
dialog { box-sizing: border-box; margin: 0; border: 0; padding: 0; max-width: none; max-height: none; color: inherit; background: #cde; }
dialog[open] { display: flex; flex-direction: column; overflow: clip; }
.layer:not(:popover-open) > dialog { position: relative; inset: auto; height: auto; width: 0; flex: none; }
.layer:not(:popover-open) > dialog[open] { width: 256px; transition: width 400ms linear; }
.layer:popover-open > dialog { position: fixed; inset: 0 0 0 auto; width: 256px; height: 100%; }
@starting-style { .layer:not(:popover-open) > dialog[open] { width: 0; } }
.still { transition: none !important; }
.scroller { flex: 1; min-height: 0; overflow: auto; display: block; }
header, footer { width: 256px; flex: none; }`;

const html = (
  around: boolean,
  content: string,
) => `<!doctype html><style>body { margin: 0; } .row { display: flex; height: 300px; } main { flex: 1; min-width: 0; }</style>
<div class="row" id="a"><main><button id="opener">Open</button></main><x-sheet id="s"><button slot="close" id="close">x</button>${content}<button slot="actions" id="action">Save</button></x-sheet></div>
<div class="row" id="b"><main>Other</main></div><button id="after">After</button>
<script>
customElements.define('x-sheet', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + ${JSON.stringify(css)} + '</style><div class="layer" popover="manual"><dialog><header><slot name="close"></slot></header>${around ? '<div class="scroller" id="scroller"><slot></slot></div>' : '<slot class="scroller" id="scroller"></slot>'}<footer><slot name="actions"></slot></footer></dialog></div>';
    this.layer = root.querySelector('.layer');
    this.dialog = root.querySelector('dialog');
    this.scroller = root.querySelector('.scroller');
    this.log = [];
    for (const type of ['cancel', 'close']) this.dialog.addEventListener(type, () => this.log.push(type));
  }
  show() { this.dialog.show(); }
  showModal() { this.layer.showPopover(); this.dialog.showModal(); }
  change(modal) {
    const field = document.activeElement;
    this.dialog.classList.add('still');
    if (modal) this.layer.showPopover();
    this.dialog.close();
    if (!modal) this.layer.hidePopover();
    if (modal) this.dialog.showModal(); else this.dialog.show();
    field.focus({ preventScroll: true });
    this.dialog.getBoundingClientRect();
    this.dialog.classList.remove('still');
  }
});
window.s = document.getElementById('s');
</script>`;

const field =
  '<div><div style="height:200px">Text</div><input id="field" value="abcdef"><div style="height:2000px">Text</div></div>';
const text = '<div style="height:2000px">Text</div>';

async function start(
  page: Page,
  around: boolean,
  content: string,
  method: string,
): Promise<void> {
  await page.goto('about:blank');
  await page.setContent(html(around, content));
  await page.focus('#opener');
  await page.evaluate((method) => (window as any).s[method](), method);
  await page.waitForTimeout(600);
}

const active = (page: Page) =>
  page.evaluate(() => {
    const root = (window as any).s.shadowRoot;
    const inner = root.activeElement;
    return inner
      ? inner.id || inner.localName
      : document.activeElement!.id || document.activeElement!.localName;
  });

for (const name of names.length > 0
  ? names
  : (Object.keys(engines) as Array<keyof typeof engines>)) {
  const browser = await engines[name].launch();
  const page = await browser.newPage({
    viewport: { width: 1000, height: 640 },
  });
  page.on('pageerror', (error) => console.log('  page error', error.message));
  console.log(name, browser.version());

  for (const method of ['show', 'showModal']) {
    for (const way of ['append', 'remove', 'moveBefore']) {
      await start(page, true, field, method);
      await page.focus('#field');
      const read = await page.evaluate(async (way) => {
        const { s } = window as any;
        const to = document.getElementById('b') as any;
        if (way === 'moveBefore' && !to.moveBefore) return 'no moveBefore()';
        const frame = () =>
          new Promise((resolve) => requestAnimationFrame(resolve));
        const state = () =>
          `${s.dialog.open ? 'open' : 'closed'}${s.dialog.matches(':modal') ? ' modal' : ''}, layer ${s.layer.matches(':popover-open') ? 'shown' : 'hidden'}, ${Math.round(s.dialog.getBoundingClientRect().width)}px, ${s.dialog.getAnimations().length} running, focus ${document.activeElement!.id || document.activeElement!.localName}`;
        if (way === 'append') to.append(s);
        else if (way === 'moveBefore') to.moveBefore(s, null);
        else {
          s.remove();
          await frame();
          to.append(s);
        }
        const once = state();
        await frame();
        await frame();
        const next = state();
        await new Promise((resolve) => setTimeout(resolve, 600));
        const later = state();
        s.log.length = 0;
        document.getElementById('field')!.focus();
        s.dialog.close();
        const focus =
          document.activeElement!.id || document.activeElement!.localName;
        await frame();
        await frame();
        return `at once ${once}; next ${next}; later ${later}; close(): [${s.log}], focus ${focus}`;
      }, way);
      console.log(`  move ${method}, ${way}: ${read}`);
    }
  }

  await start(page, true, field, 'show');
  await page.focus('#field');
  for (const modal of [true, false]) {
    console.log(
      `  change to ${modal ? 'modal' : 'standard'}: ${await page.evaluate(
        (modal) => {
          const { s } = window as any;
          const input = document.getElementById('field') as HTMLInputElement;
          input.setSelectionRange(2, 2);
          s.scroller.scrollTop = 120;
          s.change(modal);
          const r = s.dialog.getBoundingClientRect();
          return `modal ${s.dialog.matches(':modal')}, focus ${document.activeElement!.id}, caret ${input.selectionStart}, scroll ${s.scroller.scrollTop}, box ${r.left}+${r.width} by ${r.height}, body ${document.querySelector('main')!.getBoundingClientRect().width}, ${s.dialog.getAnimations().length} running`;
        },
        modal,
      )}`,
    );
  }

  for (const around of [false, true]) {
    for (const method of ['show', 'showModal']) {
      await start(page, around, text, method);
      await page.focus('#close');
      const stops: string[] = [];
      for (let i = 0; i < 3; i++) {
        await page.keyboard.press('Tab');
        const stop = await active(page);
        await page.keyboard.press('End');
        await page.waitForTimeout(400);
        const top = await page.evaluate(() => {
          const { scroller } = (window as any).s;
          const { scrollTop } = scroller;
          scroller.scrollTop = 0;
          return Math.round(scrollTop);
        });
        stops.push(`${stop} ${top}`);
      }
      console.log(
        `  tab ${around ? 'around' : 'slot'}, ${method}: ${stops.join(', ')}`,
      );
    }
  }

  if (name !== 'webkit') {
    await page.emulateMedia({ forcedColors: 'active' });
    for (const rule of ['dialog', 'dialog:not(:focus-visible)']) {
      await start(page, true, text, 'showModal');
      await page.keyboard.press('Tab');
      const read = await page.evaluate((rule) => {
        const { s } = window as any;
        const style = document.createElement('style');
        style.textContent = rule + ' { outline: 1px solid CanvasText; }';
        s.shadowRoot.append(style);
        const outline = () => getComputedStyle(s.dialog).outlineStyle;
        document.getElementById('close')!.focus();
        const without = outline();
        s.dialog.focus();
        return `without focus ${without}, focused ${outline()}, :focus-visible ${s.dialog.matches(':focus-visible')}`;
      }, rule);
      console.log(`  ring ${rule}: ${read}`);
    }
    await page.emulateMedia({ forcedColors: null });
  }

  await browser.close();
}
