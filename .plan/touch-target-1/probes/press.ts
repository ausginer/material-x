// Probe for the touch target plan's stage 1 (RD-95 properties 2, 3, 5 and 6),
// on plain elements rather than material-x's, with real mouse input from
// Playwright. Each custom element's shadow tree carries the shared sheet's rule
// as `.t`: an absolutely positioned box at least 48px in each axis, centred on
// its containing block.
//
// - btn: a 32px-high, 64px-wide <button> with an empty `.t` span in it.
// - lnk: the same as an <a href="#followed">.
// - chk, rad: a 40px host with an invisible <input> that is itself `.t`.
// Before each press, the range's value is 50 and the radio is unchecked.
// - rng: a 200px track, 44px high, with an invisible <input type=range> that
//   is `.t` in the block axis only.
// - scroll: a host flush with the block end of a scroll container with no
//   padding, with the target and without it.
// - pair: two 32px buttons 2px apart, each with a target.
//
// The accessibility reading is Chromium's tree, as the plan says.
//
// node press.ts <chromium|firefox|webkit>, from the repository root.
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, firefox, webkit, type Page } from 'playwright';

const ENGINE = process.argv[2]!;

const HTML = `<!doctype html><meta charset="utf-8">
<style>
  body { margin: 40px; font: 14px sans-serif; }
  .row { display: flex; gap: 40px; align-items: center; margin-block: 40px; }
  #pair { display: flex; gap: 2px; }
  .sc { overflow: auto; block-size: 60px; inline-size: 120px; padding: 0; }
</style>
<div class="row">
  <x-btn id="btn"></x-btn>
  <x-lnk id="lnk"></x-lnk>
  <x-btn id="bare" bare></x-btn>
  <x-chk id="chk"></x-chk>
  <x-rad id="rad"></x-rad>
  <x-rng id="rng"></x-rng>
</div>
<div class="row"><div id="pair"><x-btn id="p1" narrow></x-btn><x-btn id="p2" narrow></x-btn></div></div>
<div class="row">
  <div class="sc" id="sc1"><div style="block-size: 28px"></div><x-btn id="s1"></x-btn></div>
  <div class="sc" id="sc2"><div style="block-size: 28px"></div><x-btn id="s2" bare></x-btn></div>
</div>
<script>
const RULE = '.t { position: absolute; inset-block: min(0px, (100% - 48px) / 2); inset-inline: min(0px, (100% - var(--min-inline, 48px)) / 2); }';
const HOVER = ':host(:hover) { outline: 1px solid red; }';
window.__log = [];
const log = (s) => window.__log.push(s);
function make(name, html, css) {
  customElements.define(name, class extends HTMLElement {
    constructor() {
      super();
      const r = this.attachShadow({ mode: 'open' });
      r.innerHTML = '<style>' + RULE + HOVER + css + '</style>' + html(this);
    }
  });
}
const box = 'position: relative; display: inline-block; box-sizing: border-box; border: 0; padding: 0; margin: 0; background: #ddd;';
make('x-btn', (h) => '<button style="' + box + 'block-size: 32px; inline-size: ' + (h.hasAttribute('narrow') ? 32 : 64) + 'px">' + (h.hasAttribute('bare') ? '' : '<span class="t"></span>') + 'Go</button>', ':host { display: contents; }');
make('x-lnk', () => '<a href="#followed" style="' + box + 'block-size: 32px; inline-size: 64px"><span class="t"></span>Go</a>', ':host { display: contents; }');
const chk = (type) => () => '<input type="' + type + '" name="r" class="t">';
make('x-chk', chk('checkbox'), ':host { display: inline-block; position: relative; inline-size: 40px; block-size: 40px; background: #ddd; } input { all: unset; }');
make('x-rad', chk('radio'), ':host { display: inline-block; position: relative; inline-size: 40px; block-size: 40px; background: #ddd; } input { all: unset; }');
make('x-rng', () => '<input type="range" class="t">', ':host { display: inline-block; position: relative; inline-size: 200px; block-size: 44px; background: #ddd; } input { all: unset; appearance: none; opacity: 0; --min-inline: 0px; }');
for (const id of ['btn', 'lnk', 'bare', 'p1', 'p2', 's1', 's2']) {
  document.getElementById(id).addEventListener('click', () => log('click ' + id));
}
window.__reset = () => {
  document.getElementById('rng').shadowRoot.querySelector('input').value = '50';
  document.getElementById('rad').shadowRoot.querySelector('input').checked = false;
};
for (const id of ['chk', 'rad', 'rng']) {
  const i = document.getElementById(id).shadowRoot.querySelector('input');
  for (const t of ['click', 'input', 'change']) {
    i.addEventListener(t, () => log(t + ' ' + id + (id === 'rng' ? '=' + i.value : '')));
  }
}
</script>`;

type Rect = { x: number; y: number; w: number; h: number };

async function rectOf(p: Page, expr: string): Promise<Rect> {
  return p.evaluate((e) => {
    // oxlint-disable-next-line no-eval
    const r = (0, eval)(e).getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  }, expr);
}

async function pressAt(p: Page, x: number, y: number) {
  await p.evaluate(() => {
    (window as any).__log = [];
    (window as any).__reset();
  });
  await p.mouse.move(x, y);
  await p.mouse.down();
  await p.mouse.up();
  await p.waitForTimeout(50);
  return p.evaluate(() => (window as any).__log.join(', ') || '(nothing)');
}

const hovered = (p: Page, id: string) =>
  p.evaluate((i) => document.getElementById(i)!.matches(':hover'), id);

const browserType = { chromium, firefox, webkit }[ENGINE]!;
const browser = await browserType.launch();
console.log(`# ${ENGINE} ${browser.version()}`);
const dir = await mkdtemp(join(tmpdir(), 'press-target-'));
const file = join(dir, 'index.html');
await writeFile(file, HTML);
const p = await browser.newPage();
await p.goto(pathToFileURL(file).href);

const el = (id: string, inner = '') =>
  `document.getElementById('${id}')${inner ? `.shadowRoot.querySelector('${inner}')` : ''}`;

// 1. A press on the empty element inside a native <button> and <a>.
for (const [id, inner] of [
  ['btn', 'button'],
  ['lnk', 'a'],
  ['bare', 'button'],
] as const) {
  const r = await rectOf(p, el(id, inner));
  const cx = r.x + r.w / 2;
  for (const [where, y] of [
    ['3px above the box', r.y - 3],
    ['3px below the box', r.y + r.h + 3],
    ['9px above the box (outside the target)', r.y - 9],
  ] as const) {
    if (id === 'lnk') {
      await p.evaluate(() => history.replaceState(null, '', '#'));
    }
    const got = await pressAt(p, cx, y);
    const hash =
      id === 'lnk' ? ` hash=${await p.evaluate(() => location.hash)}` : '';
    console.log(`  ${id} ${where}: ${got}${hash}`);
  }
  await p.mouse.move(cx, r.y - 3);
  console.log(
    `  ${id} :host(:hover) with the pointer 3px above the box: ${await hovered(p, id)}`,
  );
}

// 2. An <input> that is the target: checkbox, radio and range.
for (const id of ['chk', 'rad']) {
  const r = await rectOf(p, el(id));
  const t = await rectOf(p, el(id, 'input'));
  console.log(
    `  ${id} host ${r.w}x${r.h}, input ${t.w}x${t.h} at (${t.x - r.x}, ${t.y - r.y})`,
  );
  console.log(
    `  ${id} 3px left of the host: ${await pressAt(p, r.x - 3, r.y + r.h / 2)}`,
  );
  console.log(
    `  ${id} 3px below the host: ${await pressAt(p, r.x + r.w / 2, r.y + r.h + 3)}`,
  );
  console.log(
    `  ${id} 5px left of the host (outside): ${await pressAt(p, r.x - 5, r.y + r.h / 2)}`,
  );
  await p.mouse.move(r.x - 3, r.y + r.h / 2);
  console.log(
    `  ${id} :host(:hover) 3px left of the host: ${await hovered(p, id)}`,
  );
}
{
  const r = await rectOf(p, el('rng'));
  const t = await rectOf(p, el('rng', 'input'));
  console.log(
    `  rng host ${r.w}x${r.h}, input ${t.w}x${t.h} at (${t.x - r.x}, ${t.y - r.y})`,
  );
  for (const f of [0.25, 0.75]) {
    const x = r.x + r.w * f;
    console.log(
      `  rng at ${f} of its width, inside the box: ${await pressAt(p, x, r.y + r.h / 2)}`,
    );
    console.log(
      `  rng at ${f} of its width, 1px above the box: ${await pressAt(p, x, r.y - 1)}`,
    );
    console.log(
      `  rng at ${f} of its width, 1px below the box: ${await pressAt(p, x, r.y + r.h + 1)}`,
    );
  }
  console.log(
    `  rng 3px above the box (outside): ${await pressAt(p, r.x + r.w / 2, r.y - 3)}`,
  );
  await p.mouse.move(r.x + r.w / 2, r.y - 1);
  console.log(
    `  rng :host(:hover) 1px above the box: ${await hovered(p, 'rng')}`,
  );
}

// 5. A host flush with a scroll container's block end, with no padding.
for (const id of ['sc1', 'sc2']) {
  const m = await p.evaluate((i) => {
    const s = document.getElementById(i)!;
    return {
      scrollHeight: s.scrollHeight,
      clientHeight: s.clientHeight,
      scrollWidth: s.scrollWidth,
      clientWidth: s.clientWidth,
    };
  }, id);
  console.log(
    `  ${id === 'sc1' ? 'with the target' : 'without it'}: ${JSON.stringify(m)}`,
  );
}

// 6. Two 32px buttons 2px apart.
{
  const a = await rectOf(p, el('p1', 'button'));
  const b = await rectOf(p, el('p2', 'button'));
  const y = a.y + a.h / 2;
  console.log(
    `  pair 1px inside p1's trailing edge: ${await pressAt(p, a.x + a.w - 1, y)}`,
  );
  console.log(
    `  pair 7px inside p1's trailing edge: ${await pressAt(p, a.x + a.w - 7, y)}`,
  );
  console.log(
    `  pair 1px inside p2's leading edge: ${await pressAt(p, b.x + 1, y)}`,
  );
  console.log(`  pair in the gap: ${await pressAt(p, a.x + a.w + 1, y)}`);
}

// 4. The button's accessible name and node count, in Chromium's tree.
if (ENGINE === 'chromium') {
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Accessibility.enable');
  const { nodes } = (await cdp.send('Accessibility.getFullAXTree')) as any;
  const buttons = nodes.filter(
    (n: any) => n.role?.value === 'button' && !n.ignored,
  );
  const byId = new Map(nodes.map((n: any) => [n.nodeId, n]));
  const count = (n: any): number =>
    (n.childIds ?? []).reduce((s: number, c: string) => {
      const k: any = byId.get(c);
      return s + (k && !k.ignored ? 1 : 0) + (k ? count(k) : 0);
    }, 0);
  const links = nodes.filter(
    (n: any) => n.role?.value === 'link' && !n.ignored,
  );
  for (const [n, label] of [
    [buttons[0], 'btn (with the element)'],
    [buttons[1], 'bare (without it)'],
    [links[0], 'lnk (with the element)'],
  ] as const) {
    console.log(
      `  ${label}: name=${JSON.stringify(n?.name?.value)} unignored descendants=${count(n)}`,
    );
  }
}

await browser.close();
await rm(dir, { recursive: true });
