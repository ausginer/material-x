// Probe for the architect's ruling 9: what resets the scroll position of an
// anchored popover menu, and what keeps it. Each case renders a field and a
// menu of 30 options of 48px in one shadow root, at 800 × 600, opens the menu,
// waits two frames, sets the scroll container's position, optionally starts a
// trigger, waits 600 ms and reads the position. The scroll container is the
// menu's slot, as in mx-select, unless the case says `menu`.
//
// Sizes:   try 100%   the menu shrunk by `@position-try { max-block-size: 100% }`
//          try 300px  the same fallback with a fixed size
//          base 100%  `max-block-size: 100%` on the base place, no fallback
//          base dvh   `max-block-size: 100dvh` on the base place, and try 100%
//          fixed      `max-block-size: 200px` and `position-try-fallbacks: flip-block`
//          base shrunk  `max-block-size: 100%` and `min-block-size: 160px` on the base
//                       place, and `position-try-fallbacks: flip-block`
// Triggers: menu kf     an entry keyframe animation on the menu
//           sibling     a 350 ms transition on a sibling of the field, started at open
//           sibling+    the same, started 600 ms after the menu opened
//           option+     a 200 ms transition on a slotted option, 400 ms after the position is set
//           style+      a sibling's style changed with no transition
// Restore:  sync / raf  a listener on the shadow root sets the position back at
//                       each `transitionend` and `animationend`, at once or in the next frame
//
// node scroll-reset-cause.ts <chromium|firefox|webkit>
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';

const ENGINE = process.argv[2]!;
const launcher = { chromium, firefox, webkit }[ENGINE]!;

const TRY =
  '.menu { position-try-fallbacks: --fit; } @position-try --fit { max-block-size: 100%; }';
const SIZES = {
  'try 100%': TRY,
  'try 300px':
    '.menu { position-try-fallbacks: --fit; } @position-try --fit { max-block-size: 300px; }',
  'base 100%': '.menu { max-block-size: 100%; }',
  'base dvh': `.menu { max-block-size: 100dvh; } ${TRY}`,
  fixed: '.menu { max-block-size: 200px; position-try-fallbacks: flip-block; }',
  'base shrunk':
    '.menu { max-block-size: 100%; min-block-size: 160px; position-try-fallbacks: flip-block; }',
} as const;
const KF = '.menu:popover-open { animation: grow 300ms; }';
const SLOT =
  '.menu { overflow: visible; } .menu:popover-open { display: flex; flex-direction: column; } .menu slot { display: block; min-block-size: 0; overflow-y: auto; }';
const SIBLING =
  '.arrow { transition: rotate 350ms; } .arrow.on { rotate: 180deg; }';
const OPTION =
  '::slotted(div) { transition: background-color 200ms; } ::slotted(div.hot) { background-color: #ccc; }';

type Case = {
  size: keyof typeof SIZES;
  menu?: true;
  kf?: true;
  trigger?: 'sibling' | 'sibling+' | 'option+' | 'style+';
  to?: number;
  restore?: 'sync' | 'raf';
  bottom?: true;
};
const CASES: Record<string, Case> = {
  'try 100%, menu, sibling': {
    size: 'try 100%',
    menu: true,
    trigger: 'sibling',
  },
  'try 100%, menu, option+': {
    size: 'try 100%',
    menu: true,
    trigger: 'option+',
  },
  'try 100%, menu kf': { size: 'try 100%', kf: true },
  'try 100%, sibling': { size: 'try 100%', trigger: 'sibling' },
  'try 100%, menu kf, sibling+': {
    size: 'try 100%',
    kf: true,
    trigger: 'sibling+',
  },
  'try 100%, menu kf, option+': {
    size: 'try 100%',
    kf: true,
    trigger: 'option+',
  },
  'try 100%, style+': { size: 'try 100%', trigger: 'style+' },
  'try 300px, menu kf, sibling': {
    size: 'try 300px',
    kf: true,
    trigger: 'sibling',
  },
  'base 100%, menu kf, sibling': {
    size: 'base 100%',
    kf: true,
    trigger: 'sibling',
  },
  'base 100%, menu kf, sibling+': {
    size: 'base 100%',
    kf: true,
    trigger: 'sibling+',
  },
  'fixed, menu kf, sibling': { size: 'fixed', kf: true, trigger: 'sibling' },
  'fixed flipped, menu kf, sibling': {
    size: 'fixed',
    kf: true,
    trigger: 'sibling',
    bottom: true,
  },
  'base 100%, style+': { size: 'base 100%', trigger: 'style+' },
  'base shrunk, menu kf, sibling': {
    size: 'base shrunk',
    kf: true,
    trigger: 'sibling',
  },
  'base shrunk, style+': { size: 'base shrunk', trigger: 'style+' },
  'base shrunk flipped, menu kf, sibling': {
    size: 'base shrunk',
    kf: true,
    trigger: 'sibling',
    bottom: true,
  },
  'base shrunk flipped, style+': {
    size: 'base shrunk',
    trigger: 'style+',
    bottom: true,
  },
  'try 100%, sibling+, to 850': {
    size: 'try 100%',
    kf: true,
    trigger: 'sibling+',
    to: 850,
  },
  'base dvh, sibling+, to 100': {
    size: 'base dvh',
    kf: true,
    trigger: 'sibling+',
  },
  'base dvh, sibling+, to 850': {
    size: 'base dvh',
    kf: true,
    trigger: 'sibling+',
    to: 850,
  },
  'try 100%, sibling, restore sync': {
    size: 'try 100%',
    kf: true,
    trigger: 'sibling',
    restore: 'sync',
  },
  'try 100%, sibling, restore raf': {
    size: 'try 100%',
    kf: true,
    trigger: 'sibling',
    restore: 'raf',
  },
  'try 100%, sibling+, restore sync': {
    size: 'try 100%',
    kf: true,
    trigger: 'sibling+',
    restore: 'sync',
  },
  'try 100%, sibling+, restore raf': {
    size: 'try 100%',
    kf: true,
    trigger: 'sibling+',
    restore: 'raf',
  },
};

const css = (c: Case): string =>
  SIZES[c.size] +
  (c.kf ? KF : '') +
  (c.menu ? '' : SLOT) +
  SIBLING +
  OPTION +
  '.arrow.red { color: red; }';

const HTML = `<!doctype html><meta charset="utf-8">
<style>body { margin: 0; font: 16px/24px sans-serif; } #stage { position: absolute; inset-inline-start: 0; }</style>
<div id="stage"></div>
<script>
const CASES = ${JSON.stringify(Object.fromEntries(Object.entries(CASES).map(([k, c]) => [k, { ...c, css: css(c) }])))};
customElements.define('x-sel', class extends HTMLElement {
  render(c) {
    const root = this.shadowRoot ?? this.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>'
      + '.field { anchor-name: --field; inline-size: 200px; block-size: 56px; background: #ddd; }'
      + '.menu { position-anchor: --field; position-area: block-end span-inline-end; inset: auto; margin: 0; padding: 0; border: 0;'
      + ' overflow-y: auto; box-sizing: border-box; }'
      + '@keyframes grow { from { scale: 1 0.8; } }'
      + c.css
      + '</style><div class="field"><span class="arrow">v</span></div><div class="menu" popover="auto"><slot></slot></div>';
    this.menu = root.querySelector('.menu');
    this.arrow = root.querySelector('.arrow');
    this.scroller = c.menu ? this.menu : root.querySelector('slot');
    this.saved = null;
    this.restore = c.restore;
    if (!this.listening) {
      this.listening = true;
      for (const type of ['transitionend', 'animationend']) {
        root.addEventListener(type, () => {
          if (this.saved == null || !this.restore) return;
          const fix = () => { if (this.scroller.scrollTop !== this.saved) this.scroller.scrollTop = this.saved; };
          if (this.restore === 'sync') fix(); else requestAnimationFrame(fix);
        });
      }
    }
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
  for (const option of select.children) option.classList.remove('hot');
  stage.style.top = c.bottom ? '540px' : '0';
  select.render(c);
  await frame();
  select.menu.showPopover();
  if (c.trigger === 'sibling') select.arrow.classList.add('on');
  await frame();
  await frame();
  if (c.trigger === 'sibling+') await wait(600);
  select.scroller.scrollTop = c.to ?? 100;
  const set = select.scroller.scrollTop;
  select.saved = set;
  if (c.trigger === 'sibling+') select.arrow.classList.add('on');
  if (c.trigger === 'option+') { await wait(400); select.children[3].classList.add('hot'); }
  if (c.trigger === 'style+') { await wait(400); select.arrow.classList.add('red'); }
  await wait(600);
  const box = select.menu.getBoundingClientRect();
  return { set, after: select.scroller.scrollTop, menu: Math.round(box.top) + '+' + Math.round(box.height) };
};
</script>`;

const dir = await mkdtemp(join(tmpdir(), 'select-scroll-cause-'));
const file = join(dir, 'index.html');
await writeFile(file, HTML);

const browser = await launcher.launch();
console.log(`# ${ENGINE} ${browser.version()}`);
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
await page.goto(pathToFileURL(file).href);

for (const name of Object.keys(CASES)) {
  // oxlint-disable-next-line no-await-in-loop
  const reading = await page.evaluate(
    async (n) => await (window as any).__read(n),
    name,
  );
  console.log(`  ${name.padEnd(38)} ${JSON.stringify(reading)}`);
}

await browser.close();
await rm(dir, { recursive: true });
