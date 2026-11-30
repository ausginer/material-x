// Probe for the select report's item 6: whether a popover menu, anchored to a
// field of the same shadow root, keeps a scroll position set while its opening
// animation runs. Each case opens a menu of 30 options, taller than the
// viewport, waits two frames, sets the scroll position to 100, and reads it
// two frames later and after the animation's end. The scroll container is the
// menu, except in the slot cases.
//
//   fit                 the menu shrunk by a @position-try fallback, no animation
//   fit keyframes       the same, with an entry keyframe animation
//   fit transition      the same, with an entry transition from @starting-style
//   fit keyframes slot  fit keyframes, with the menu's slot as its scroll container
//   fixed keyframes     the menu bounded by its own max-block-size, with no
//                       fallback, with the keyframe animation
//
// node scroll-reset.ts <chromium|firefox|webkit>
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';

const ENGINE = process.argv[2]!;
const launcher = { chromium, firefox, webkit }[ENGINE]!;

const FIT =
  '.menu { position-try-fallbacks: --fit; } @position-try --fit { max-block-size: 100%; }';
const KEYFRAMES = '.menu:popover-open { animation: grow 300ms; }';

const CASES = {
  fit: FIT,
  'fit keyframes': FIT + KEYFRAMES,
  'fit transition': `${FIT}
    .menu { transition: scale 300ms, display 300ms allow-discrete, overlay 300ms allow-discrete; }
    .menu:not(:popover-open) { scale: 1 0.8; }
    @starting-style { .menu:popover-open { scale: 1 0.8; } }`,
  'fit keyframes slot': `${FIT}${KEYFRAMES}
    .menu { overflow: visible; }
    .menu:popover-open { display: flex; flex-direction: column; }
    .menu slot { display: block; min-block-size: 0; overflow-y: auto; }`,
  'fixed keyframes': `.menu { max-block-size: 200px; } ${KEYFRAMES}`,
} as const;

const HTML = `<!doctype html><meta charset="utf-8">
<style>body { margin: 0; font: 16px/24px sans-serif; }</style>
<div id="stage"></div>
<script>
const CASES = ${JSON.stringify(CASES)};
customElements.define('x-sel', class extends HTMLElement {
  render(variant) {
    const root = this.shadowRoot ?? this.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>'
      + '.field { anchor-name: --field; inline-size: 200px; block-size: 56px; background: #ddd; }'
      + '.menu { position-anchor: --field; position-area: block-end span-inline-end; inset: auto; margin: 0; padding: 0; border: 0;'
      + ' overflow-y: auto; box-sizing: border-box; }'
      + '@keyframes grow { from { scale: 1 0.8; } }'
      + CASES[variant]
      + '</style><div class="field"></div><div class="menu" popover="auto"><slot></slot></div>';
    this.menu = root.querySelector('.menu');
    this.scroller = variant.endsWith('slot') ? root.querySelector('slot') : this.menu;
  }
});
const select = document.createElement('x-sel');
for (let i = 0; i < 30; i++) {
  const option = document.createElement('div');
  option.textContent = 'Option ' + (i + 1);
  option.style.blockSize = '48px';
  select.append(option);
}
document.getElementById('stage').append(select);
const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
window.__read = async (variant) => {
  select.menu?.hidePopover();
  select.render(variant);
  await frame();
  select.menu.showPopover();
  await frame();
  await frame();
  select.scroller.scrollTop = 100;
  const set = select.scroller.scrollTop;
  await frame();
  await frame();
  const frames = select.scroller.scrollTop;
  await new Promise((resolve) => setTimeout(resolve, 500));
  const settled = select.scroller.scrollTop;
  select.scroller.scrollTop = 200;
  await frame();
  await frame();
  return { set, afterTwoFrames: frames, afterTheAnimation: settled, setAfterTheAnimation: select.scroller.scrollTop };
};
</script>`;

const dir = await mkdtemp(join(tmpdir(), 'select-scroll-'));
const file = join(dir, 'index.html');
await writeFile(file, HTML);

const browser = await launcher.launch();
console.log(`# ${ENGINE} ${browser.version()}`);
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
await page.goto(pathToFileURL(file).href);

for (const variant of Object.keys(CASES)) {
  // oxlint-disable-next-line no-await-in-loop
  const reading = await page.evaluate(
    async (v) => await (window as any).__read(v),
    variant,
  );
  console.log(`  ${variant.padEnd(18)} ${JSON.stringify(reading)}`);
}

await browser.close();
await rm(dir, { recursive: true });
