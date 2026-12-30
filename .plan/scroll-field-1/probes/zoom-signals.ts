// What a script can read about a CSS zoom in the scroll field (#956), for proof-1 and proof-3 of the feature proof. With the
// built package, unchanged. From the repository root, with core and material-x built:
//   node .plan/scroll-field-1/probes/zoom-signals.ts <chromium|firefox|webkit>
// @ts-nocheck
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const name = process.argv[2];
const bundle = await rolldown({
  input: resolve('packages/material-x/scroll-field/scroll-field.js'),
  platform: 'browser',
});
const { output } = await bundle.generate({ format: 'esm' });
const browser = await { chromium, firefox, webkit }[name].launch();
const page = await (
  await browser.newContext({ viewport: { width: 900, height: 600 } })
).newPage();
await page.setContent(
  '<!doctype html><html lang="en"><body style="margin:0"><div id="box" style="padding:40px"></div>',
);
await page.addScriptTag({
  content: output.map((chunk) => chunk.code ?? '').join('\n'),
  type: 'module',
});
await page.waitForFunction(() => customElements.get('mx-scroll-field'));
console.log('# ' + name + ' ' + browser.version());

console.log(
  '\n## The height of a row, read in ways, times 5000, against the place where the row 5000 is drawn, zoom 0.50 to 3.00 in steps of 0.01',
);
const heights = await page.evaluate(async () => {
  const worst = {};
  const frames = () =>
    new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  for (let z = 50; z <= 300; z += 1) {
    box.replaceChildren();
    box.style.zoom = String(z / 100);
    const f = document.createElement('mx-scroll-field');
    f.setAttribute('max', '10000');
    f.setAttribute('value', '5000');
    box.append(f);
    await frames();
    const s = f.shadowRoot.querySelector('.scroller');
    const c = s.querySelector('.chosen');
    const b = s.getBoundingClientRect();
    const r = c.getBoundingClientRect();
    const drawn =
      (r.top + r.height / 2 - b.top - b.height / 2) / (z / 100) + s.scrollTop;
    const style = getComputedStyle(c);
    const ways = {
      offsetHeight: c.offsetHeight,
      'computed height': parseFloat(style.height),
      'computed line-height': parseFloat(style.lineHeight),
      'its box / currentCSSZoom': r.height / (c.currentCSSZoom ?? NaN),
      'computed translate / its place':
        parseFloat(style.translate.split(' ')[1]) / 5000,
      'scrollHeight / places': (s.scrollHeight - s.clientHeight) / 10000,
    };
    for (const [way, height] of Object.entries(ways)) {
      const off = Math.abs(height * 5000 - drawn);
      const w = (worst[way] ??= { off: 0, wrong: 0 });
      if (!(off <= 5)) w.wrong += 1;
      if (!(off <= w.off)) Object.assign(w, { off, z, height });
    }
  }
  return worst;
});
for (const [way, w] of Object.entries(heights))
  console.log(
    `${way} | off by more than 5px at ${w.wrong} of 251 | at most ${Number(w.off).toFixed(2)}px, at ${w.z / 100}, where it gives ${w.height}`,
  );

console.log('\n## What a page is told when the zoom of an ancestor changes');
for (const [title, attributes] of [
  ['0 to 100 at 40', { value: 40 }],
  ['0 to 59 at 40, loop', { value: 40, max: 59, loop: '' }],
])
  for (const zoom of [0.5, 0.8, 0.9, 1.1, 1.5, 2])
    console.log(
      `${title} | 1 to ${zoom} | ` +
        (await page.evaluate(
          async ([attrs, z]) => {
            const wait = (ms) => new Promise((r) => setTimeout(r, ms));
            box.replaceChildren();
            box.style.zoom = 1;
            const f = document.createElement('mx-scroll-field');
            for (const [k, v] of Object.entries(attrs)) f.setAttribute(k, v);
            box.append(f);
            await wait(150);
            const s = f.shadowRoot.querySelector('.scroller');
            const log = [];
            const from = s.scrollTop;
            s.addEventListener('scroll', () =>
              log.push('scroll event at ' + s.scrollTop),
            );
            const observers = [];
            for (const kind of ['content-box', 'device-pixel-content-box']) {
              let first = true;
              const observer = new ResizeObserver(() => {
                if (!first) log.push('ResizeObserver ' + kind);
                first = false;
              });
              observers.push(observer);
              try {
                observer.observe(s, { box: kind });
              } catch (error) {
                log.push(kind + ' refused');
              }
            }
            await wait(100);
            box.style.zoom = z;
            const at = s.scrollTop;
            await wait(100);
            for (const o of observers) o.disconnect();
            return `scrollTop ${from}, ${at} in the same task, ${s.scrollTop} later | currentCSSZoom ${s.currentCSSZoom} | ${log.join(', ') || 'nothing'}`;
          },
          [attributes, zoom],
        )),
    );

console.log(
  '\n## A native range that the page disables in the first input of a drag',
);
await page.evaluate(() => {
  box.style.zoom = 1;
  box.innerHTML =
    '<input type="range" style="width:400px;margin:0;display:block">';
  const range = box.firstChild;
  window.log = [];
  for (const type of ['input', 'change'])
    range.addEventListener(type, () => {
      log.push(type + ' ' + range.value + (range.disabled ? ' DISABLED' : ''));
      if (type === 'input') range.disabled = true;
    });
});
const b = await page.evaluate(() => {
  const { x, y, width, height } = box.firstChild.getBoundingClientRect();
  return { x, y, width, height };
});
await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
await page.mouse.down();
for (let i = 1; i <= 10; i += 1)
  await page.mouse.move(b.x + b.width / 2 + i * 10, b.y + b.height / 2);
await page.mouse.up();
await page.waitForTimeout(200);
console.log(
  await page.evaluate(
    () => 'value ' + box.firstChild.value + ' | ' + log.join(', '),
  ),
);

console.log('\n## How far a wheel of 120px takes a plain scroll container');
for (const css of [
  '',
  'zoom:0.5',
  'zoom:2',
  'transform:scale(0.5);transform-origin:0 0',
  'transform:scale(2);transform-origin:0 0',
]) {
  await page.evaluate((style) => {
    box.style.cssText = 'padding:40px;' + style;
    box.innerHTML =
      '<div id="plain" style="height:120px;width:100px;overflow:hidden scroll"><div style="height:5000px"></div></div>';
    window.deltas = [];
    plain.addEventListener('wheel', (e) => deltas.push(e.deltaY));
    plain.scrollTop = 2000;
  }, css);
  const p = await page.evaluate(() => {
    const r = plain.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  });
  await page.mouse.move(...p);
  await page.mouse.wheel(0, 120);
  await page.waitForTimeout(700);
  console.log(
    `${css || 'neither'} | ` +
      (await page.evaluate(
        () => plain.scrollTop - 2000 + 'px, deltaY ' + deltas.join(', '),
      )),
  );
}
await browser.close();
process.exit(0);
