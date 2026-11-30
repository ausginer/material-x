// Probe for the owner's question on Q5: whether another anchor-positioning
// tool keeps the plan's order (whole below, whole above, then shrunk) in
// WebKit without ruling 9's scroll reset. The harness is that of
// scroll-reset-cause.ts: a field and a menu of 30 options of 48px in one
// shadow root, at 800 × 600, the slot as the scroll container, and an entry
// keyframe animation on the menu. Each case opens the menu, waits two frames,
// sets the slot's position to 100, starts its trigger, waits 600 ms and reads
// the position and the menu's box. `at` is the field's top.
//
// Places:  try 100%      a fallback `max-block-size: 100%`, as mx-select's `--fit`
//          try insets    a fallback that sizes by insets in the area: `top: 0; bottom: 0`
//          try anchor()  a fallback that leaves the area and sizes by insets from
//                        the anchor: `position-area: none; top: anchor(bottom); bottom: 0`
//          … stretch     the same two, with `align-self: stretch`
//          order         `max-block-size: 100%` on the base, `flip-block` and
//                        `position-try-order: most-block-size`
//          visibility    try 100% with `position-visibility: always`
// Triggers: sibling      a 350 ms transition on a sibling of the field, started at open
//           style+       a sibling's style changed with no transition, 400 ms after the set
//
// The first lines of each engine are `CSS.supports` for the forms that size the
// menu from the anchor with no fallback.
//
// node scroll-reset-anchor-tools.ts <chromium|firefox|webkit>
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';

const ENGINE = process.argv[2]!;
const launcher = { chromium, firefox, webkit }[ENGINE]!;

const TRY =
  '.menu { position-try-fallbacks: --fit; } @position-try --fit { max-block-size: 100%; }';
const PLACES = {
  'try 100%': TRY,
  'try insets':
    '.menu { position-try-fallbacks: --fit; } @position-try --fit { top: 0; bottom: 0; }',
  'try anchor()':
    '.menu { position-try-fallbacks: --fit; } @position-try --fit { position-area: none; top: anchor(bottom); bottom: 0; left: anchor(left); }',
  'try insets stretch':
    '.menu { position-try-fallbacks: --fit; } @position-try --fit { inset-block: 0; align-self: stretch; }',
  'try anchor() stretch':
    '.menu { position-try-fallbacks: --fit; } @position-try --fit { position-area: none; top: anchor(bottom); bottom: 0px; left: anchor(left); align-self: stretch; }',
  order:
    '.menu { max-block-size: 100%; position-try-fallbacks: flip-block; position-try-order: most-block-size; }',
  visibility: `.menu { position-visibility: always; } ${TRY}`,
} as const;
const BASE =
  '.menu { overflow: visible; } .menu:popover-open { display: flex; flex-direction: column; animation: grow 300ms; }' +
  ' .menu slot { display: block; min-block-size: 0; overflow-y: auto; }' +
  ' .arrow { transition: rotate 350ms; } .arrow.on { rotate: 180deg; } .arrow.red { color: red; }';

type Case = {
  place: keyof typeof PLACES;
  trigger: 'sibling' | 'style+';
  at?: number;
};
const CASES: Record<string, Case> = {
  'try 100%, sibling': { place: 'try 100%', trigger: 'sibling' },
  'try insets, sibling': { place: 'try insets', trigger: 'sibling' },
  'try insets, style+': { place: 'try insets', trigger: 'style+' },
  'try anchor(), sibling': { place: 'try anchor()', trigger: 'sibling' },
  'try anchor(), style+': { place: 'try anchor()', trigger: 'style+' },
  'try insets stretch, sibling': {
    place: 'try insets stretch',
    trigger: 'sibling',
  },
  'try anchor() stretch, sibling': {
    place: 'try anchor() stretch',
    trigger: 'sibling',
  },
  'order, sibling, at 0': { place: 'order', trigger: 'sibling' },
  'order, sibling, at 340': { place: 'order', trigger: 'sibling', at: 340 },
  'visibility, sibling': { place: 'visibility', trigger: 'sibling' },
};

const SUPPORTS = [
  'position-try-order: most-block-size',
  'max-block-size: anchor-size(height)',
  'max-block-size: calc(100dvh - anchor(bottom))',
  'top: anchor(bottom)',
];

const HTML = `<!doctype html><meta charset="utf-8">
<style>body { margin: 0; font: 16px/24px sans-serif; } #stage { position: absolute; inset-inline-start: 0; }</style>
<div id="stage"></div>
<script>
const CASES = ${JSON.stringify(Object.fromEntries(Object.entries(CASES).map(([k, c]) => [k, { ...c, css: PLACES[c.place] + BASE }])))};
customElements.define('x-sel', class extends HTMLElement {
  render(c) {
    const root = this.shadowRoot ?? this.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>'
      + '.field { anchor-name: --field; inline-size: 200px; block-size: 56px; background: #ddd; }'
      + '.menu { position-anchor: --field; position-area: block-end span-inline-end; inset: auto; margin: 0; padding: 0; border: 0;'
      + ' box-sizing: border-box; }'
      + '@keyframes grow { from { scale: 1 0.8; } }'
      + c.css
      + '</style><div class="field"><span class="arrow">v</span></div><div class="menu" popover="auto"><slot></slot></div>';
    this.menu = root.querySelector('.menu');
    this.arrow = root.querySelector('.arrow');
    this.scroller = root.querySelector('slot');
  }
});
const select = document.createElement('x-sel');
for (let i = 0; i < 30; i++) {
  const option = document.createElement('div');
  option.textContent = 'Option ' + (i + 1);
  option.style.blockSize = '48px';
  select.append(option);
}
const stage = document.getElementById('stage');
stage.append(select);
const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
window.__read = async (name) => {
  const c = CASES[name];
  select.menu?.hidePopover();
  stage.style.top = (c.at ?? 0) + 'px';
  select.render(c);
  await frame();
  select.menu.showPopover();
  if (c.trigger === 'sibling') select.arrow.classList.add('on');
  await frame();
  await frame();
  select.scroller.scrollTop = 100;
  const set = select.scroller.scrollTop;
  if (c.trigger === 'style+') { await wait(400); select.arrow.classList.add('red'); }
  await wait(600);
  const box = select.menu.getBoundingClientRect();
  return { set, after: select.scroller.scrollTop, menu: Math.round(box.top) + '+' + Math.round(box.height) };
};
</script>`;

const dir = await mkdtemp(join(tmpdir(), 'select-anchor-tools-'));
const file = join(dir, 'index.html');
await writeFile(file, HTML);

const browser = await launcher.launch();
console.log(`# ${ENGINE} ${browser.version()}`);
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
await page.goto(pathToFileURL(file).href);

for (const declaration of SUPPORTS) {
  // oxlint-disable-next-line no-await-in-loop
  const supported = await page.evaluate((d) => CSS.supports(d), declaration);
  console.log(`  supports ${declaration.padEnd(46)} ${supported}`);
}

for (const name of Object.keys(CASES)) {
  // oxlint-disable-next-line no-await-in-loop
  const reading = await page.evaluate(
    async (n) => await (window as any).__read(n),
    name,
  );
  console.log(`  ${name.padEnd(46)} ${JSON.stringify(reading)}`);
}

await browser.close();
await rm(dir, { recursive: true });
