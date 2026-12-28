// Probe for the owner's answer of 2026-12-22 on the sheets (#937, #682): what was opened above a sheet stays above it
// while the sheet closes, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/side-sheets-1/probes/closing-order.ts [chromium|firefox|webkit]
//
// Two mechanisms hold the closing of a <dialog> of a shadow tree:
//   reshow: held-exit.ts's. The dialog is shown as a manual popover from the close until the end of the motion;
//   layer:  the dialog is inside a <div popover="manual"> of the shadow tree, which is shown just before the dialog opens
//           and hidden at the end of the motion. Its ::backdrop is the scrim. While it isn't shown, it is
//           display: contents, so the dialog of a standard side sheet is a child of the page's layout.
// Three sheets: "side" is a standard side sheet, a flex item with no layer; "side modal"; "bottom", a standard bottom
// sheet, drawn above the page; "bottom modal". With "reshow", the standard bottom sheet's dialog is the popover from
// its opening, as in P1, and its closing only leaves it shown.
// Window 1000x600. The things opened above are green, the sheet is blue, a page element with z-index 10 is red. Readings:
//   above:   the pixel where the sheet and the thing overlap, before the close and with the closing's animations paused
//            at 50ms, for a modal dialog, a manual popover and an auto popover of the page that were opened after the
//            sheet; and for a dialog opened during the closing;
//   again:   the sheet's method called during the closing, with the manual popover above: the pixel afterwards;
//   cover:   the pixel over the red element at the closing's 50ms, with nothing above;
//   exit:    per way of closing: the number of frames between the two places, the greatest and the least opacity of the
//            scrim in them, the time without a box, the host's events, the focus right after the close, and whether a
//            real click at the sheet's place during the closing reaches the page;
//   page:    a standard sheet that closes while a page button has the focus: the focus;
//   removed: the sheet removed while it closes, and connected again: its box, and whether it opens again;
//   change:  the side sheet's change of variant with the caret in a field, both ways, and a later close;
//   layout:  the body's width with the side sheet closed, open, and closed again after a modal opening;
//   initial: a standard sheet opened with no move of focus and no motion: the focus, the animations, the pixel over the
//            red element, and a later close;
//   nested:  showModal() called while another popover closes, in its beforetoggle: the sheet's, and a plain dialog's;
//   tree:    Playwright's ARIA snapshot of the open sheet.
import { chromium, firefox, webkit, type Page } from 'playwright';
import { springTransition } from '../../../packages/core/src/utils/spring.ts';
import store from '../../../packages/tproc/src/store/index.ts';

type Mechanism = 'reshow' | 'layer';
type Sheet = 'side' | 'side modal' | 'bottom' | 'bottom modal';

const parameter = (name: 'stiffness' | 'damping'): number =>
  store.select(
    store.getToken(`md.sys.motion.spring.default.spatial.${name}`)!,
    { 'motion.scheme': 'expressive' },
  )!.value.numeric!;
const { easing: EASING, duration } = springTransition({
  stiffness: parameter('stiffness'),
  damping: parameter('damping'),
});

const style = `
:host { display: contents; }
.layer:not(:popover-open) { display: contents; }
.layer:popover-open { position: fixed; inset: 0; margin: 0; border: 0; padding: 0; width: auto; height: auto; overflow: visible; background: none; color: inherit; pointer-events: none; }
dialog { box-sizing: border-box; margin: 0; border: 0; padding: 0; max-width: none; max-height: none; overflow: clip;
  background: rgb(0, 0, 255); color: inherit; display: none; grid-template: auto minmax(0, 1fr) / 256px; pointer-events: auto; }
dialog[open], dialog.closing, dialog.changing { display: grid; }
dialog.closing { pointer-events: none; }
.content { display: block; overflow: auto; }
dialog.side { position: relative; inset: auto; flex: none; inline-size: 0; block-size: 100%; transition: inline-size ${duration}ms ${EASING}; }
dialog.side[open] { inline-size: 256px; }
dialog.side-modal { position: fixed; inset: 0 0 0 auto; inline-size: 256px; block-size: 100%; translate: 100%; transition: translate ${duration}ms ${EASING}; }
dialog:is(.bottom, .bottom-modal) { position: fixed; inset: auto 0 0; inline-size: 100%; block-size: 400px; translate: 0 100%; transition: translate ${duration}ms ${EASING}; }
dialog:is(.side-modal, .bottom, .bottom-modal)[open] { translate: 0; }
::backdrop { background: transparent; pointer-events: none; }
dialog::backdrop { pointer-events: auto; }
.reshow:is(.side-modal, .bottom-modal)::backdrop, .scrim::backdrop { background: rgba(0, 0, 0, 0.32); opacity: 0; transition: opacity 200ms linear; }
.reshow:is(.side-modal, .bottom-modal)[open]::backdrop, .scrim.opened::backdrop { opacity: 1; }
@starting-style {
  dialog.side[open] { inline-size: 0; }
  dialog.side-modal[open] { translate: 100%; }
  dialog:is(.bottom, .bottom-modal)[open] { translate: 0 100%; }
  .reshow:is(.side-modal, .bottom-modal)[open]::backdrop, .scrim.opened::backdrop { opacity: 0; }
  .reshow:is(.side-modal, .bottom-modal).closing::backdrop { opacity: 1; }
}
.changing, .changing::backdrop { transition: none !important; }
`;

const html = (mechanism: Mechanism) => `<!doctype html><style>
  body { margin: 0; background: rgb(255, 255, 255); }
  #app { display: flex; height: 600px; } #body { flex: 1; min-width: 0; overflow: auto; }
  #cover { position: fixed; right: 60px; bottom: 60px; width: 40px; height: 40px; z-index: 10; background: rgb(255, 0, 0); }
  .above { position: fixed; inset: auto 60px 60px auto; margin: 0; border: 0; padding: 0; width: 40px; height: 40px; background: rgb(0, 200, 0); }
  .above::backdrop { background: transparent; }
</style>
<div id="app"><main id="body"><button id="opener">Open</button><button id="page">Page</button></main>
<x-sheet id="s" aria-label="Sheet"><button slot="close" id="close">x</button><div><div style="height:200px">Content</div><input id="field" value="abcdef"><div style="height:2000px">Content</div></div></x-sheet></div>
<div id="cover"></div>
<dialog class="above" id="dialog"></dialog>
<div class="above" id="manual" popover="manual"></div>
<div class="above" id="auto" popover="auto"></div>
<dialog id="plain"></dialog>
<script>
const LAYER = ${mechanism === 'layer'};
customElements.define('x-sheet', class extends HTMLElement {
  #change = false;
  skip = 0;
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    const inner = '<slot name="close"></slot><slot class="content"></slot></dialog>';
    root.innerHTML = '<style>' + ${JSON.stringify(style)} + '</style>' + (LAYER
      ? '<div class="layer" popover="manual"><dialog>' + inner + '</div>'
      : '<dialog class="reshow" popover="manual">' + inner);
    const dialog = this.dialog = root.querySelector('dialog');
    this.popup = LAYER ? root.querySelector('.layer') : dialog;
    this.content = root.querySelector('.content');
    dialog.setAttribute('aria-label', 'Sheet');
    dialog.addEventListener('beforetoggle', (event) => {
      if (event.newState !== 'closed' || !dialog.open || this.#change) return;
      dialog.classList.add('closing');
      const go = this.go = () => {
        if (dialog.open || this.go !== go) return;
        this.go = null;
        dialog.inert = true;
        this.popup.classList.remove('opened');
        if (!LAYER && this.kind.endsWith('modal')) dialog.showPopover();
        const animations = this.popup.getAnimations({ subtree: true });
        const run = this.run = {};
        Promise.allSettled(animations.map((a) => a.finished)).then(() => { if (this.run === run) this.end(); });
      };
      queueMicrotask(go);
    });
    dialog.addEventListener('close', () => { this.go?.(); if (this.skip) { this.skip--; return; } this.dispatchEvent(new Event('close')); });
    dialog.addEventListener('cancel', () => this.dispatchEvent(new Event('cancel')));
  }
  disconnectedCallback() { this.end(); }
  end() {
    this.run = this.go = null;
    this.dialog.classList.remove('closing');
    this.popup.classList.remove('opened');
    this.dialog.inert = false;
    if (this.popup.matches(':popover-open')) this.popup.hidePopover();
  }
  open(kind, initial = false) {
    const { dialog, popup } = this;
    const modal = kind.endsWith('modal');
    const changes = dialog.open;
    if (changes && this.kind === kind) return;
    const field = document.activeElement;
    if (changes) { this.#change = true; this.skip++; dialog.classList.add('changing'); popup.classList.add('changing'); dialog.close(); this.#change = false; }
    this.run = this.go = null;
    dialog.inert = false;
    if (popup.matches(':popover-open')) { dialog.classList.add('closing'); popup.hidePopover(); }
    if (this.kind) dialog.classList.remove(this.kind.replace(' ', '-'));
    this.kind = kind;
    dialog.classList.add(kind.replace(' ', '-'));
    popup.classList.toggle('scrim', LAYER && modal);
    dialog.setAttribute('closedby', modal ? 'any' : 'none');
    if (initial) { dialog.classList.add('changing'); }
    if (LAYER && kind !== 'side') { popup.showPopover(); }
    if (LAYER) popup.classList.add('opened');
    if (initial) dialog.open = true;
    else if (modal) dialog.showModal();
    else dialog.show();
    if (!LAYER && kind === 'bottom') dialog.showPopover();
    dialog.classList.remove('closing');
    if (changes) field.focus({ preventScroll: true });
    if (changes || initial) { dialog.getBoundingClientRect(); dialog.classList.remove('changing'); popup.classList.remove('changing'); }
  }
  close() { this.dialog.close(); }
});
window.s = document.getElementById('s');
window.d = s.dialog;
window.events = [];
for (const type of ['cancel', 'close']) s.addEventListener(type, () => events.push(type));
document.addEventListener('click', (e) => events.push('click ' + (e.target.id || e.target.localName)));
window.pause = () => { for (const a of s.popup.getAnimations({ subtree: true })) { a.pause(); a.currentTime = 50; } };
</script>`;

const load = async (p: Page, mechanism: Mechanism) => {
  await p.goto('about:blank');
  await p.setContent(html(mechanism));
  await p.focus('#opener');
};
const open = async (p: Page, mechanism: Mechanism, sheet: Sheet) => {
  await load(p, mechanism);
  await p.evaluate((sheet) => (window as any).s.open(sheet), sheet);
  await p.waitForTimeout(800);
};

async function pixel(p: Page): Promise<string> {
  const shot = (
    await p.screenshot({ clip: { x: 915, y: 515, width: 10, height: 10 } })
  ).toString('base64');
  return p.evaluate(async (shot) => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + shot;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 10;
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0);
    const [r, g, b] = context.getImageData(5, 5, 1, 1).data as any;
    return b > 150 && r < 50 && g < 50
      ? 'sheet'
      : g > 100 && r < 50 && b < 50
        ? 'above'
        : r > 100 && g < 50
          ? 'cover'
          : 'rgb ' + [r, g, b];
  }, shot);
}

const show = (p: Page, id: string) =>
  p.evaluate((id) => {
    const element = document.getElementById(id) as any;
    if (id === 'dialog') element.showModal();
    else element.showPopover();
  }, id);

/** Records each frame from the next close on, in the page. */
const record = (p: Page) =>
  p.evaluate(() => {
    const w = window as any;
    const { d, s } = w;
    w.places = [];
    w.scrim = [];
    w.gone = -1;
    w.events.length = 0;
    const wait = () => {
      if (d.open) {
        requestAnimationFrame(wait);
        return;
      }
      const start = performance.now();
      w.after = document.activeElement!.id || document.activeElement!.localName;
      const loop = () => {
        const r = d.getBoundingClientRect();
        if (d.getClientRects().length) {
          w.places.push(
            Math.round(
              s.kind === 'side'
                ? r.width
                : s.kind === 'side modal'
                  ? r.left - 744
                  : r.top - 200,
            ),
          );
          if (s.kind.endsWith('modal'))
            w.scrim.push(
              Number(getComputedStyle(s.popup, '::backdrop').opacity),
            );
        } else if (w.gone < 0) w.gone = Math.round(performance.now() - start);
        if (performance.now() - start < 700) requestAnimationFrame(loop);
      };
      loop();
    };
    wait();
  });
const read = (p: Page) =>
  p.evaluate(() => {
    const w = window as any;
    const size = w.s.kind.startsWith('side') ? 256 : 400;
    const between = w.places.filter(
      (place: number) => place > 2 && place < size - 2,
    ).length;
    const scrim = w.scrim.length
      ? ', scrim ' +
        Math.max(...w.scrim).toFixed(1) +
        ' to ' +
        Math.min(...w.scrim).toFixed(1)
      : '';
    return (
      between +
      ' frames between' +
      scrim +
      ', no box at ' +
      w.gone +
      'ms, events [' +
      w.events +
      '], focus ' +
      w.after
    );
  });

const only = process.argv[2];

for (const type of [chromium, firefox, webkit]) {
  if (only && type.name() !== only) continue;
  const browser = await type.launch();
  const p = await browser.newPage({ viewport: { width: 1000, height: 600 } });
  p.on('pageerror', (error) => console.log('  page error', error.message));
  console.log(type.name() + ' ' + browser.version());

  for (const mechanism of ['reshow', 'layer'] as const) {
    for (const sheet of ['side modal', 'bottom modal', 'bottom'] as const) {
      const name = mechanism + ', ' + sheet;
      const line: string[] = [];
      for (const id of ['dialog', 'manual', 'auto']) {
        await open(p, mechanism, sheet);
        await show(p, id);
        const before = await pixel(p);
        await p.evaluate(async () => {
          const w = window as any;
          w.s.close();
          await new Promise((resolve) => setTimeout(resolve, 40));
          w.pause();
        });
        line.push(id + ' ' + before + ' -> ' + (await pixel(p)));
      }
      await open(p, mechanism, sheet);
      await p.evaluate(async () => {
        const w = window as any;
        w.s.close();
        await new Promise((resolve) => setTimeout(resolve, 40));
        (document.getElementById('dialog') as any).showModal();
        w.pause();
      });
      line.push('dialog during the closing ' + (await pixel(p)));
      console.log('  above ' + name + ': ' + line.join('; '));

      await open(p, mechanism, sheet);
      await show(p, 'manual');
      await p.evaluate(async (sheet) => {
        const w = window as any;
        w.s.close();
        await new Promise((resolve) => setTimeout(resolve, 100));
        w.s.open(sheet);
      }, sheet);
      const drawn = await p.evaluate(() => {
        const r = (window as any).d.getBoundingClientRect();
        return Math.round(
          (window as any).s.kind.startsWith('side')
            ? r.left - 744
            : r.top - 200,
        );
      });
      await p.waitForTimeout(800);
      console.log(
        '  again ' +
          name +
          ': starts at ' +
          drawn +
          ', then ' +
          (await pixel(p)),
      );

      await open(p, mechanism, sheet);
      await p.evaluate(async () => {
        const w = window as any;
        w.s.close();
        await new Promise((resolve) => setTimeout(resolve, 40));
        w.pause();
      });
      console.log('  cover ' + name + ': ' + (await pixel(p)));
    }
  }

  for (const sheet of [
    'side',
    'side modal',
    'bottom',
    'bottom modal',
  ] as const) {
    const modal = sheet.endsWith('modal');
    const ways: ReadonlyArray<readonly [string, () => Promise<unknown>]> = [
      ['close()', () => p.evaluate(() => (window as any).s.close())],
      ...(modal
        ? ([
            ['Escape', () => p.keyboard.press('Escape')],
            ['scrim', () => p.mouse.click(300, 100)],
          ] as const)
        : []),
    ];
    for (const [way, close] of ways) {
      await open(p, 'layer', sheet);
      await record(p);
      await close();
      await p.waitForTimeout(100);
      await p.mouse.click(980, 590);
      await p.waitForTimeout(800);
      console.log(
        '  exit layer, ' + sheet + ', ' + way + ': ' + (await read(p)),
      );
    }
    if (!modal) {
      await open(p, 'layer', sheet);
      console.log(
        '  page layer, ' +
          sheet +
          ': focus ' +
          (await p.evaluate(() => {
            document.getElementById('page')!.focus();
            (window as any).s.close();
            return document.activeElement!.id;
          })),
      );
      console.log(
        '  tree layer, ' +
          sheet +
          ': ' +
          (await (async () => {
            await open(p, 'layer', sheet);
            return (await p.locator('body').ariaSnapshot()).replaceAll(
              '\n',
              ' | ',
            );
          })()),
      );
      await load(p, 'layer');
      const first = await p.evaluate((sheet) => {
        const w = window as any;
        w.s.open(sheet, true);
        return (
          'focus ' +
          document.activeElement!.id +
          ', animations ' +
          w.s.popup.getAnimations({ subtree: true }).length
        );
      }, sheet);
      const over = await pixel(p);
      await p.focus('#field');
      await record(p);
      await p.evaluate(() => (window as any).s.close());
      await p.waitForTimeout(800);
      console.log(
        '  initial layer, ' +
          sheet +
          ': ' +
          first +
          ', ' +
          over +
          '; then close(): ' +
          (await read(p)),
      );
    } else {
      console.log(
        '  tree layer, ' +
          sheet +
          ': ' +
          (await (async () => {
            await open(p, 'layer', sheet);
            return (await p.locator('body').ariaSnapshot()).replaceAll(
              '\n',
              ' | ',
            );
          })()),
      );
      await load(p, 'layer');
      console.log(
        '  nested layer, ' +
          sheet +
          ': ' +
          (await p.evaluate((sheet) => {
            const w = window as any;
            const out: string[] = [];
            for (const [name, go] of [
              ['sheet', () => w.s.open(sheet)],
              [
                'plain dialog',
                () => (document.getElementById('plain') as any).showModal(),
              ],
            ] as const) {
              const auto = document.getElementById('auto') as any;
              auto.showPopover();
              auto.addEventListener(
                'beforetoggle',
                () => {
                  try {
                    go();
                    out.push(name + ' opens');
                  } catch (e) {
                    out.push(name + ' throws ' + (e as Error).name);
                  }
                },
                { once: true },
              );
              auto.hidePopover();
            }
            return out.join(', ');
          }, sheet)),
      );
    }
    await open(p, 'layer', sheet);
    console.log(
      '  removed layer, ' +
        sheet +
        ': ' +
        (await p.evaluate(async (sheet) => {
          const { s, d } = window as any;
          s.close();
          await new Promise((resolve) => setTimeout(resolve, 60));
          const parent = s.parentNode;
          s.remove();
          parent.append(s);
          const box = d.getClientRects().length ? 'a box' : 'no box';
          s.open(sheet);
          return box + ', opens again ' + d.open;
        }, sheet)),
    );
  }

  await load(p, 'layer');
  const width = () =>
    p.evaluate(() =>
      Math.round(
        document.getElementById('body')!.getBoundingClientRect().width,
      ),
    );
  const widths = [await width()];
  for (const sheet of ['side', 'side modal'] as const) {
    await p.evaluate((sheet) => (window as any).s.open(sheet), sheet);
    await p.waitForTimeout(800);
    widths.push(await width());
    await p.evaluate(() => (window as any).s.close());
    await p.waitForTimeout(800);
    widths.push(await width());
  }
  console.log(
    '  layout layer: closed, standard, closed, modal, closed: ' +
      widths.join(', '),
  );

  await open(p, 'layer', 'side modal');
  await p.focus('#field');
  await p.evaluate(() => {
    (document.getElementById('field') as HTMLInputElement).setSelectionRange(
      2,
      2,
    );
    (window as any).s.content.scrollTop = 120;
  });
  for (const to of ['side', 'side modal', 'side'] as const) {
    console.log(
      '  change layer, to ' +
        to +
        ': ' +
        (await p.evaluate(async (to) => {
          const { d, s, events } = window as any;
          events.length = 0;
          s.open(to);
          const animations = s.popup
            .getAnimations({ subtree: true })
            .map((a: any) => a.transitionProperty);
          const r = d.getBoundingClientRect();
          const field = document.activeElement as HTMLInputElement;
          await new Promise((resolve) => setTimeout(resolve, 100));
          return (
            'open ' +
            d.open +
            ', :modal ' +
            d.matches(':modal') +
            ', events [' +
            events +
            '], focus ' +
            field.id +
            ', caret ' +
            field.selectionStart +
            ', scroll ' +
            s.content.scrollTop +
            ', animations [' +
            animations +
            '], box ' +
            Math.round(r.left) +
            '+' +
            Math.round(r.width)
          );
        }, to)),
    );
  }
  await record(p);
  await p.evaluate(() => (window as any).s.close());
  await p.waitForTimeout(800);
  console.log('  change layer, then close(): ' + (await read(p)));

  await browser.close();
}
