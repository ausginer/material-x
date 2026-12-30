// Probe for the side sheets plan (#937): an exit that the sheet holds itself, and a change of variant that never
// drops the sheet's box, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/side-sheets-1/probes/held-exit.ts [chromium|firefox|webkit]
//
// The sheet is in-flow-dialog.ts's, with no transition of display or overlay. The dialog's beforetoggle, which comes
// before the native close whatever its reason, adds the class "closing", which keeps the box until the dialog's
// transitions have finished. The dialog is inert while it closes. "hold" does only that. "hold+popover" also shows a
// modal sheet's dialog as a manual popover from the close until the end of the exit, so that it stays in the top layer
// with its backdrop. Window 1000x600, a page element with z-index 10 over the sheet's place. Readings:
//   exit:    for each way of closing, per frame from the close, the standard sheet's inline size or the modal sheet's
//            distance from its place, and the backdrop's opacity; the frame's time at which the box is gone; the events
//            on the host, the focus at once after the close, and whether a real click at the sheet's place 100ms after
//            the close reaches the page;
//   layer:   the pixel at the sheet's place, with the exit's animations paused at 50ms, and the sheet's distance from its
//            place there: sheet, cover or page;
//   reopen:  the same method again 120ms after the close: the frames continue from the drawn place, or start again;
//   other:   the other method 120ms after the close: whether it opens, and the box after 900ms;
//   removed: the sheet removed while it closes, and connected again: its box;
//   reduced: no transition runs: the time at which the box is gone;
//   change:  as in in-flow-dialog.ts, with the box held by a class through close() and the other method, and the
//            native close event of the change not sent to the host. The field is in view, 80px below the content's top.
//            "field out of view" scrolls it out first;
//   initial: a standard sheet opened in the document's first task by the dialog's open property, with no transition:
//            the focus, the animations, the box, and then close() with focus in it, and show() again.
import { chromium, firefox, webkit, type Page } from 'playwright';
import { springTransition } from '../../../packages/core/src/utils/spring.ts';
import store from '../../../packages/tproc/src/store/index.ts';

type Hold = 'hold' | 'hold+popover';
type Method = 'show' | 'showModal';

const parameter = (name: 'stiffness' | 'damping'): number =>
  store.select(
    store.getToken(`md.sys.motion.spring.default.spatial.${name}`)!,
    { 'motion.scheme': 'expressive' },
  )!.value.numeric!;
const { easing: EASING, duration } = springTransition({
  stiffness: parameter('stiffness'),
  damping: parameter('damping'),
});

const sheetStyle = (ms: number) => `
:host { display: contents; }
dialog { box-sizing: border-box; margin: 0; border: 0; padding: 0; max-width: none; max-height: none; overflow: clip;
  background: rgb(0, 0, 255); color: inherit; display: none; grid-template: auto minmax(0, 1fr) / 256px; }
dialog[open], dialog.closing, dialog.changing { display: grid; }
.content { display: block; overflow: auto; }
dialog.standard { position: relative; inset: auto; flex: none; inline-size: 0; block-size: 100%; transition: inline-size ${ms}ms ${EASING}; }
dialog.standard[open] { inline-size: 256px; }
dialog.modal { position: fixed; inset: 0 0 0 auto; inline-size: 256px; block-size: 100%; translate: 100%; transition: translate ${ms}ms ${EASING}; }
dialog.modal[open] { translate: 0; }
dialog::backdrop { background: rgba(0, 0, 0, 0.32); opacity: 0; transition: opacity 200ms linear; }
dialog.modal[open]::backdrop { opacity: 1; }
@starting-style {
  dialog.standard[open] { inline-size: 0; }
  dialog.modal[open] { translate: 100%; }
  dialog.modal[open]::backdrop { opacity: 0; }
  dialog.modal.closing::backdrop { opacity: 1; }
}
dialog.changing, dialog.changing::backdrop { transition: none; }
`;

const html = (
  hold: Hold,
  ms: number,
  initial = false,
) => `<!doctype html><style>
  body { margin: 0; background: rgb(255, 255, 255); }
  #app { display: flex; height: 600px; } #body { flex: 1; min-width: 0; overflow: auto; }
  #cover { position: fixed; right: 100px; top: 300px; width: 40px; height: 40px; z-index: 10; background: rgb(255, 0, 0); }
</style>
<div id="app"><main id="body"><button id="opener">Open</button><p>Body</p></main>
<x-sheet id="s"><button slot="close" id="close">x</button><div><div style="height:200px">Content</div><input id="field" value="abcdef"><div style="height:2000px">Content</div></div></x-sheet></div>
<div id="cover"></div>
<script>
const POPOVER = ${hold === 'hold+popover'};
customElements.define('x-sheet', class extends HTMLElement {
  #change = false;
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + ${JSON.stringify(sheetStyle(ms))} + '</style><dialog closedby="any" popover="manual"><slot name="close"></slot><slot class="content"></slot></dialog>';
    const dialog = this.dialog = root.querySelector('dialog');
    this.content = root.querySelector('.content');
    dialog.addEventListener('beforetoggle', (event) => {
      if (event.newState !== 'closed' || !dialog.open || this.#change) return;
      dialog.classList.add('closing');
      // A close by a script has finished by the microtask. A close by the browser, on Escape or a click on the scrim, runs
      // the microtask before it closes the dialog, so the close event goes on with it.
      const go = this.go = () => {
        if (dialog.open || this.go !== go) return;
        this.go = null;
        dialog.inert = true;
        if (POPOVER && dialog.classList.contains('modal')) dialog.showPopover();
        const animations = dialog.getAnimations();
        const run = this.run = {};
        Promise.allSettled(animations.map((a) => a.finished)).then(() => { if (this.run === run) this.end(); });
      };
      queueMicrotask(go);
    });
    dialog.addEventListener('close', () => { this.go?.(); if (this.skip) { this.skip--; return; } this.dispatchEvent(new Event('close')); });
    dialog.addEventListener('cancel', () => this.dispatchEvent(new Event('cancel')));
  }
  skip = 0;
  disconnectedCallback() { this.end(); }
  end() {
    const { dialog } = this;
    this.run = this.go = null;
    dialog.classList.remove('closing');
    dialog.inert = false;
    if (dialog.matches(':popover-open')) dialog.hidePopover();
  }
  show() { this.#open('show', 'standard'); }
  initial() {
    this.dialog.classList.add('standard', 'changing');
    this.dialog.open = true;
    this.dialog.getBoundingClientRect();
    this.dialog.classList.remove('changing');
  }
  showModal() { this.#open('showModal', 'modal'); }
  close() { this.dialog.close(); }
  #open(method, variant) {
    const { dialog } = this;
    const changes = dialog.open;
    if (changes && dialog.classList.contains(variant)) return;
    const field = document.activeElement;
    if (changes) { this.#change = true; this.skip++; dialog.classList.add('changing'); dialog.close(); this.#change = false; }
    this.run = this.go = null;
    dialog.inert = false;
    if (dialog.matches(':popover-open')) { dialog.classList.add('closing'); dialog.hidePopover(); }
    dialog.classList.remove('standard', 'modal');
    dialog.classList.add(variant);
    dialog[method]();
    dialog.classList.remove('closing');
    if (changes) { field.focus({ preventScroll: true }); dialog.getBoundingClientRect(); dialog.classList.remove('changing'); }
  }
});
window.s = document.getElementById('s');
window.d = s.dialog;
window.events = [];
for (const type of ['cancel', 'close']) s.addEventListener(type, () => events.push(type));
${initial ? "s.initial(); window.first = document.activeElement.localName + ', animations ' + d.getAnimations().length + ', width ' + d.getBoundingClientRect().width;" : ''}
document.addEventListener('click', (e) => events.push('click ' + (e.target.id || e.target.localName)));
</script>`;

async function open(
  p: Page,
  hold: Hold,
  method: Method,
  ms = duration,
): Promise<void> {
  await p.goto('about:blank');
  await p.setContent(html(hold, ms));
  await p.focus('#opener');
  await p.evaluate((method) => (window as any).s[method](), method);
  await p.waitForTimeout(900);
}

/** Records each frame from the next close or opening on, in the page. */
const record = (p: Page) =>
  p.evaluate(() => {
    const { d } = window as any;
    const w = window as any;
    w.frames = [];
    w.gone = -1;
    w.events.length = 0;
    const state = () => {
      const r = d.getBoundingClientRect();
      const opacity = d.matches(':modal, :popover-open')
        ? Number(getComputedStyle(d, '::backdrop').opacity).toFixed(1)
        : '-';
      return d.classList.contains('standard')
        ? String(Math.round(r.width))
        : Math.round(r.left - 744) + '/' + opacity;
    };
    const was = d.open;
    const wait = () => {
      if (d.open === was) {
        requestAnimationFrame(wait);
        return;
      }
      const start = performance.now();
      w.after = document.activeElement!.id || document.activeElement!.localName;
      const loop = () => {
        if (d.getClientRects().length) w.frames.push(state());
        else if (w.gone < 0) w.gone = Math.round(performance.now() - start);
        if (performance.now() - start < 800) requestAnimationFrame(loop);
      };
      loop();
    };
    wait();
  });

const read = (p: Page) =>
  p.evaluate(() => {
    const w = window as any;
    return `frames ${w.frames.join(' ')}; no box at ${w.gone}ms; events [${w.events}]; focus ${w.after}`;
  });

async function pixel(p: Page): Promise<string> {
  const shot = (
    await p.screenshot({ clip: { x: 870, y: 310, width: 10, height: 10 } })
  ).toString('base64');
  return p.evaluate(async (shot) => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + shot;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 10;
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0);
    const [r, g, b] = context.getImageData(5, 5, 1, 1).data;
    return b! > 200 && r! < 50
      ? 'sheet'
      : r! > 100 && g! < 50
        ? 'cover'
        : `rgb ${r},${g},${b}`;
  }, shot);
}

const only = process.argv[2];

for (const type of [chromium, firefox, webkit]) {
  if (only && type.name() !== only) continue;
  const browser = await type.launch();
  const p = await browser.newPage({ viewport: { width: 1000, height: 600 } });
  p.on('pageerror', (error) => console.log('  page error', error.message));
  console.log(`${type.name()} ${browser.version()}`);

  for (const [hold, method] of [
    ['hold', 'show'],
    ['hold', 'showModal'],
    ['hold+popover', 'showModal'],
  ] as const) {
    const name = `${hold} ${method === 'show' ? 'standard' : 'modal'}`;
    const ways: ReadonlyArray<readonly [string, () => Promise<unknown>]> = [
      ['close()', () => p.evaluate(() => (window as any).s.close())],
      ...(method === 'showModal'
        ? ([
            ['Escape', () => p.keyboard.press('Escape')],
            ['scrim', () => p.mouse.click(300, 300)],
          ] as const)
        : []),
    ];
    for (const [way, close] of ways) {
      await open(p, hold, method);
      await record(p);
      await close();
      await p.waitForTimeout(100);
      await p.mouse.click(980, 500);
      await p.waitForTimeout(900);
      console.log(`  exit ${name}, ${way}: ${await read(p)}`);
    }

    await open(p, hold, method);
    await p.evaluate(async () => {
      (window as any).s.close();
      await new Promise((resolve) => setTimeout(resolve, 60));
      // The exit's place 50ms after its start, whenever this task runs.
      for (const a of (window as any).d.getAnimations({ subtree: true })) {
        a.pause();
        a.currentTime = 50;
      }
    });
    console.log(
      `  layer ${name}: ${await pixel(p)}, at ${await p.evaluate(() => Math.round((window as any).d.getBoundingClientRect().left - 744))}`,
    );

    for (const next of [
      method,
      method === 'show' ? 'showModal' : 'show',
    ] as const) {
      await open(p, hold, method);
      await p.evaluate(() => (window as any).s.close());
      await p.waitForTimeout(120);
      await record(p);
      await p.evaluate((next) => (window as any).s[next](), next);
      await p.waitForTimeout(950);
      const end = await p.evaluate(() => {
        const { d } = window as any;
        const r = d.getBoundingClientRect();
        return `open ${d.open}, :modal ${d.matches(':modal')}, inert ${d.inert}, class ${d.className}, box ${Math.round(r.left)}+${Math.round(r.width)}`;
      });
      console.log(
        `  ${next === method ? 'reopen' : 'other'} ${name}: ${end}; ${await read(p)}`,
      );
    }

    await open(p, hold, method);
    console.log(
      `  removed ${name}: ${await p.evaluate(async () => {
        const { s, d } = window as any;
        s.close();
        await new Promise((resolve) => setTimeout(resolve, 60));
        const parent = s.parentNode;
        s.remove();
        parent.append(s);
        return d.getClientRects().length ? 'a box' : 'no box';
      })}`,
    );

    await open(p, hold, method, 0);
    await record(p);
    await p.evaluate(() => (window as any).s.close());
    await p.waitForTimeout(900);
    console.log(`  reduced ${name}: ${await read(p)}`);
  }

  await open(p, 'hold+popover', 'showModal');
  await p.focus('#field');
  await p.evaluate(() => {
    (window as any).s.content.scrollTop = 400;
  });
  const hidden = await p.evaluate(async () => {
    const { s } = window as any;
    s.show();
    await new Promise((resolve) => setTimeout(resolve, 100));
    return s.content.scrollTop;
  });
  console.log(`  change to show, field out of view: scroll 400 -> ${hidden}`);

  await open(p, 'hold+popover', 'showModal');
  await p.focus('#field');
  await p.evaluate(() => {
    (document.getElementById('field') as HTMLInputElement).setSelectionRange(
      2,
      2,
    );
    (window as any).s.content.scrollTop = 120;
  });
  for (const to of ['show', 'showModal', 'show'] as const) {
    const left = await p.evaluate(async (to) => {
      const { d, s, events } = window as any;
      events.length = 0;
      s[to]();
      const animations = d
        .getAnimations({ subtree: true })
        .map((a: any) => a.transitionProperty);
      const r = d.getBoundingClientRect();
      const field = document.activeElement as HTMLInputElement;
      await new Promise((resolve) => setTimeout(resolve, 100));
      return `open ${d.open}, :modal ${d.matches(':modal')}, events [${events}], focus ${field.id}, caret ${field.selectionStart}, scroll ${s.content.scrollTop}, animations [${animations}], box ${Math.round(r.left)}+${Math.round(r.width)}`;
    }, to);
    console.log(`  change to ${to}: ${left}`);
  }
  await record(p);
  await p.evaluate(() => (window as any).s.close());
  await p.waitForTimeout(900);
  console.log(`  change, then close(): ${await read(p)}`);

  await open(p, 'hold+popover', 'show');
  await p.evaluate(() => {
    document.body.insertAdjacentHTML(
      'afterbegin',
      '<button id="page">Page</button>',
    );
    document.getElementById('page')!.focus();
    (window as any).s.showModal();
    document.getElementById('field')!.focus();
    (window as any).s.close();
  });
  console.log(
    `  change to showModal with focus on #page, then close(): focus ${await p.evaluate(() => document.activeElement!.id)}`,
  );

  await p.goto('about:blank');
  await p.setContent(html('hold+popover', duration, true));
  await p.waitForTimeout(500);
  const first = await p.evaluate(
    () =>
      `${(window as any).first}; later focus ${document.activeElement!.localName}`,
  );
  await p.focus('#field');
  await record(p);
  await p.evaluate(() => (window as any).s.close());
  await p.waitForTimeout(900);
  console.log(`  initial: focus ${first}; then close(): ${await read(p)}`);
  await p.focus('#opener');
  await p.evaluate(() => {
    (window as any).s.show();
    (window as any).s.close();
  });
  console.log(
    `  initial, then show() and close(): focus ${await p.evaluate(() => document.activeElement!.id)}`,
  );

  await browser.close();
}
