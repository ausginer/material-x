// Probe for the side sheets plan (#937): what a <dialog> of a shadow tree does as a box of the page's layout, opened
// with show(), and whether an open sheet can change between the standard and the modal variant without closing for the
// page, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/side-sheets-1/probes/in-flow-dialog.ts [chromium|firefox|webkit]
//
// The sheet is an <x-sheet> with display: contents, whose dialog is a grid with overflow: clip and one track of the
// sheet's width (256px). Standard: the dialog is position: relative and its inline size runs from 0 to 256px on the
// expressive default spatial spring. Modal: fixed at the inline end, and translate runs from 100% to 0. The exit keeps
// the box through display (and overlay) transitioned allow-discrete. Window 1000x600. Readings:
//   layout:   for each page layout, the body's and the sheet's boxes at rest, open and closed. flex and grid are 600px
//             tall; doc is a scrolled document with the sheet in a sticky <aside> of the page, scrolled by 700px;
//   motion:   per frame of the opening and the closing, the sheet's inline size; the largest gap or overlap between the
//             body's end and the sheet's start; the largest distance between the sheet's end and the window's; the
//             smallest and the largest place of the content's start against the sheet's; whether the page ever could
//             scroll sideways;
//   rtl:      the flex layout's boxes in dir=rtl;
//   focus:    show() from #opener, then close() with focus in the sheet, and with focus on #page;
//   change:   a modal sheet opened from #opener, its slotted field focused with the caret at 2 and its content scrolled
//             by 120px, then changed to standard in one task (close(), show(), focus() on the field), and back; the
//             events of the dialog, the focus, the caret, the scroll position and the animations after it; then close()
//             and the focus. "plain" changes only that, "kept" also puts the scroll position back and turns the
//             transitions off for the task;
//   load:     show() in the document's first task: the focused element, and whether it matches :focus-visible;
//   part:     the opening's frames when the page sets the dialog's inline size by ::part();
//   cost:     the median time of one forced layout after a 1px step of the sheet's inline size, with a body of 400
//             paragraphs, against the same step of a translate.
import { chromium, firefox, webkit, type Page } from 'playwright';
import { springTransition } from '../../../packages/core/src/utils/spring.ts';
import store from '../../../packages/tproc/src/store/index.ts';

type Layout = 'flex' | 'grid' | 'doc';

/** The expressive default spatial spring, as tproc's motion-effects.ts derives it. */
const parameter = (name: 'stiffness' | 'damping'): number =>
  store.select(
    store.getToken(`md.sys.motion.spring.default.spatial.${name}`)!,
    { 'motion.scheme': 'expressive' },
  )!.value.numeric!;
const { easing: EASING, duration } = springTransition({
  stiffness: parameter('stiffness'),
  damping: parameter('damping'),
});
const DURATION = `${duration}ms`;

const LAYOUTS: Readonly<Record<Layout, string>> = {
  flex: '#app{display:flex;height:600px} #body{flex:1;min-width:0;overflow:auto}',
  grid: '#app{display:grid;grid-template:minmax(0,1fr) / minmax(0,1fr) auto;height:600px} #body{overflow:auto}',
  doc: '#app{display:flex} #body{flex:1;min-width:0;height:3000px} aside{position:sticky;top:0;height:100vh}',
};

const html = (
  layout: Layout,
  dir: 'ltr' | 'rtl',
  paragraphs = 3,
  load = false,
) =>
  `<!doctype html><html dir="${dir}"><style>
  body { margin: 0; }
  ${LAYOUTS[layout]}
</style>
<div id="app">
  <main id="body"><button id="opener">Open</button><button id="page">Page</button>
  ${'<p>Words of the body that wrap over several lines when it is narrow. '.repeat(paragraphs)}</main>
  ${layout === 'doc' ? '<aside>' : ''}<x-sheet id="s"><button slot="close" id="close">x</button>
  <div><input id="field" value="abcdef"><div style="height:2000px">Content</div></div></x-sheet>${layout === 'doc' ? '</aside>' : ''}
</div>
<script>
const STYLE = ${JSON.stringify(sheetStyle)};
customElements.define('x-sheet', class extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + STYLE + '</style><dialog part="impl"><slot name="close"></slot><slot class="content"></slot></dialog>';
    this.dialog = root.querySelector('dialog');
    this.content = root.querySelector('.content');
  }
});
window.s = document.getElementById('s');
window.d = s.dialog;
window.events = [];
for (const type of ['cancel', 'close']) d.addEventListener(type, () => events.push(type));
${load ? 'd.show();' : ''}
</script>`;

const sheetStyle = `
:host { display: contents; }
dialog { box-sizing: border-box; margin: 0; border: 0; padding: 0; max-width: none; max-height: none; overflow: clip;
  grid-template: auto minmax(0, 1fr) / 256px; background: #ccc; color: inherit; }
dialog[open] { display: grid; }
.content { display: block; overflow: auto; }
dialog:not(:modal) { position: relative; flex: none; inline-size: 0; block-size: 100%;
  transition: inline-size ${DURATION} ${EASING}, display ${DURATION} allow-discrete; display: none; }
dialog[open]:not(:modal) { display: grid; inline-size: 256px; }
dialog:modal { position: fixed; inset: 0 0 0 auto; inline-size: 256px; block-size: 100%; translate: 0;
  transition: translate ${DURATION} ${EASING}, display ${DURATION} allow-discrete, overlay ${DURATION} allow-discrete; }
@starting-style {
  dialog[open]:not(:modal) { inline-size: 0; }
  dialog[open]:modal { translate: 100%; }
}
.still, .still::backdrop { transition: none !important; }
`;

async function load(
  p: Page,
  layout: Layout,
  dir: 'ltr' | 'rtl' = 'ltr',
  paragraphs = 3,
  atLoad = false,
) {
  await p.goto('about:blank');
  await p.setContent(html(layout, dir, paragraphs, atLoad));
}

/** Runs in the page: the boxes, rounded to a tenth. */
const boxes = (p: Page) =>
  p.evaluate(() => {
    const r = (n: number) => Math.round(n * 10) / 10;
    const box = (e: Element) => {
      const b = e.getBoundingClientRect();
      return `${r(b.left)}..${r(b.right)} x ${r(b.top)}..${r(b.bottom)}`;
    };
    return `body ${box(document.getElementById('body')!)}, sheet ${(window as any).d.getClientRects().length ? box((window as any).d) : 'no box'}`;
  });

const settle = (p: Page) => p.waitForTimeout(900);

const focused = (p: Page) =>
  p.evaluate(
    () =>
      document.activeElement?.id || document.activeElement?.localName || '-',
  );

/** Samples each frame of an opening or a closing until 800ms after it. */
const motion = (p: Page, method: 'show' | 'close') =>
  p.evaluate(async (method) => {
    const { d, s } = window as any;
    const body = document.getElementById('body')!;
    const sizes: number[] = [];
    let gap = 0,
      end = 0,
      min = Infinity,
      max = -Infinity,
      sideways = false;
    d[method]();
    const start = performance.now();
    let gone = -1;
    while (performance.now() - start < 800) {
      await new Promise(requestAnimationFrame);
      if (!d.getClientRects().length) {
        if (gone < 0) gone = Math.round(performance.now() - start);
        continue;
      }
      const b = body.getBoundingClientRect(),
        r = d.getBoundingClientRect();
      const c = s.content.getBoundingClientRect();
      sizes.push(Math.round(r.width));
      gap = Math.max(gap, Math.abs(r.left - b.right));
      end = Math.max(
        end,
        Math.abs(document.documentElement.clientWidth - r.right),
      );
      min = Math.min(min, c.left - r.left);
      max = Math.max(max, c.left - r.left);
      sideways ||=
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth;
    }
    const f = (n: number) => n.toFixed(2);
    return `sizes ${sizes.join(' ')}; body to sheet ${f(gap)}, sheet to window ${f(end)}, content start ${f(min)}..${f(max)}, sideways ${sideways}, no box at ${gone}ms`;
  }, method);

/** Changes an open sheet's variant in one task, and reads what is left. */
const change = (p: Page, to: 'show' | 'showModal', kept: boolean) =>
  p.evaluate(
    async ([to, kept]) => {
      const { d, s, events } = window as any;
      const field = document.activeElement as HTMLInputElement;
      const top = s.content.scrollTop;
      events.length = 0;
      if (kept) d.classList.add('still');
      d.close();
      d[to as string]();
      field.focus({ preventScroll: true });
      if (kept) {
        s.content.scrollTop = top;
        d.getBoundingClientRect();
        d.classList.remove('still');
      }
      const animations = d
        .getAnimations({ subtree: true })
        .map((a: any) => a.transitionProperty);
      const left = Math.round(d.getBoundingClientRect().left),
        width = Math.round(d.getBoundingClientRect().width);
      await new Promise((resolve) => setTimeout(resolve, 100));
      return `open ${d.open}, :modal ${d.matches(':modal')}, events [${events}], focus ${document.activeElement!.id}, caret ${field.selectionStart}, scroll ${top} -> ${s.content.scrollTop}, animations [${animations}], box ${left}+${width}`;
    },
    [to, kept] as const,
  );

const cost = (p: Page) =>
  p.evaluate(() => {
    const { d } = window as any;
    d.style.transition = 'none';
    const median = (step: (i: number) => void) => {
      const times: number[] = [];
      for (let k = 0; k < 15; k++) {
        const t = performance.now();
        for (let i = 0; i < 20; i++) {
          step(i);
          void document.body.offsetHeight;
          d.getBoundingClientRect();
        }
        times.push((performance.now() - t) / 20);
      }
      return times.sort((a, b) => a - b)[7]!.toFixed(3);
    };
    const size = median((i) => {
      d.style.inlineSize = `${100 + i}px`;
    });
    d.style.inlineSize = '';
    const translate = median((i) => {
      d.style.translate = `${i}px`;
    });
    return `inline size ${size} ms, translate ${translate} ms`;
  });

const only = process.argv[2];

for (const type of [chromium, firefox, webkit]) {
  if (only && type.name() !== only) continue;
  const browser = await type.launch();
  const p = await browser.newPage({ viewport: { width: 1000, height: 600 } });
  console.log(`${type.name()} ${browser.version()}`);

  for (const layout of ['flex', 'grid', 'doc'] as const) {
    await load(p, layout);
    const closed = await boxes(p);
    await p.evaluate(() => (window as any).d.show());
    await settle(p);
    if (layout === 'doc') await p.evaluate(() => scrollTo(0, 700));
    console.log(`  layout ${layout}: closed ${closed}; open ${await boxes(p)}`);
    await p.evaluate(() => {
      scrollTo(0, 0);
      (window as any).d.close();
    });
    await settle(p);
    console.log(`  motion ${layout} show: ${await motion(p, 'show')}`);
    console.log(`  motion ${layout} close: ${await motion(p, 'close')}`);
  }

  await load(p, 'flex', 'rtl');
  await p.evaluate(() => (window as any).d.show());
  await settle(p);
  console.log(`  rtl: ${await boxes(p)}`);

  await load(p, 'flex');
  await p.focus('#opener');
  await p.evaluate(() => (window as any).d.show());
  await p.focus('#field');
  await p.evaluate(() => (window as any).d.close());
  const inside = await focused(p);
  await p.focus('#opener');
  await p.evaluate(() => (window as any).d.show());
  await p.focus('#page');
  await p.evaluate(() => (window as any).d.close());
  console.log(
    `  focus after close(): from the field ${inside}, from #page ${await focused(p)}`,
  );

  for (const kept of [false, true]) {
    await load(p, 'flex');
    await p.focus('#opener');
    await p.evaluate(() => (window as any).d.showModal());
    await settle(p);
    await p.focus('#field');
    await p.evaluate(() => {
      (document.getElementById('field') as HTMLInputElement).setSelectionRange(
        2,
        2,
      );
      (window as any).s.content.scrollTop = 120;
    });
    const name = kept ? 'kept' : 'plain';
    console.log(
      `  change ${name} modal to standard: ${await change(p, 'show', kept)}`,
    );
    console.log(
      `  change ${name} standard to modal: ${await change(p, 'showModal', kept)}`,
    );
    console.log(`  change ${name} back: ${await change(p, 'show', kept)}`);
    await p.evaluate(() => (window as any).d.close());
    console.log(`  change ${name}, then close(): focus ${await focused(p)}`);
  }

  await load(p, 'flex', 'ltr', 3, true);
  console.log(
    `  load: focus ${await focused(p)}, :focus-visible ${await p.evaluate(() => document.activeElement!.matches(':focus-visible'))}`,
  );

  await load(p, 'flex', 'ltr', 400);
  await p.evaluate(() => (window as any).d.show());
  await settle(p);
  console.log(`  cost: ${await cost(p)}`);

  await load(p, 'flex');
  await p.addStyleTag({
    content: 'x-sheet::part(impl) { inline-size: 320px; }',
  });
  console.log(`  part: ${await motion(p, 'show')}`);

  await browser.close();
}
