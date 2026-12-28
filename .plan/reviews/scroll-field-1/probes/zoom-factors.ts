// For which factors of CSS zoom WebKit draws the scroll field (#956) off its middle. From the repository root:
//   node .plan/reviews/scroll-field-1/probes/zoom-factors.ts
// @ts-nocheck
import { resolve } from 'node:path';
import { webkit } from 'playwright';
import { rolldown } from 'rolldown';
const bundle = await rolldown({
  input: resolve('packages/material-x/scroll-field/scroll-field.js'),
  platform: 'browser',
});
const { output } = await bundle.generate({ format: 'esm' });
const browser = await webkit.launch();
const page = await (
  await browser.newContext({ viewport: { width: 900, height: 600 } })
).newPage();
await page.setContent(
  '<!doctype html><html lang="en"><body style="margin:0"><div id="box"></div>',
);
await page.addScriptTag({
  content: output.map((c) => c.code ?? '').join('\n'),
  type: 'module',
});
await page.waitForFunction(() => customElements.get('mx-scroll-field'));
const rows = await page.evaluate(async () => {
  const all = [];
  for (let z = 50; z <= 300; z += 1) {
    box.replaceChildren();
    box.style.zoom = String(z / 100);
    const f = document.createElement('mx-scroll-field');
    f.setAttribute('max', '10000');
    f.setAttribute('value', '5000');
    box.append(f);
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    const s = f.shadowRoot.querySelector('.scroller');
    const c = s.querySelector('.chosen');
    const b = s.getBoundingClientRect();
    const r = c.getBoundingClientRect();
    const seen = [...s.children].filter((e) => {
      const q = e.getBoundingClientRect();
      return !e.hidden && q.bottom > b.top && q.top < b.bottom;
    }).length;
    all.push({
      z,
      h: c.offsetHeight,
      exact: r.height / (z / 100),
      off: r.top + r.height / 2 - b.top - b.height / 2,
      seen,
    });
  }
  return all;
});
console.log(
  '# webkit ' +
    browser.version() +
    ', a list from 0 to 10000 at 5000, CSS zoom 0.50 to 3.00 in steps of 0.01',
);
const wrong = rows.filter((r) => Math.abs(r.off) > 1.5);
console.log(
  'off by more than 1.5px: ' +
    wrong.length +
    ' of ' +
    rows.length +
    '; no number seen: ' +
    rows.filter((r) => !r.seen).length,
);
for (const r of wrong)
  console.log(
    'zoom ' +
      r.z / 100 +
      ' | offsetHeight ' +
      r.h +
      ' | height by its box ' +
      r.exact.toFixed(3) +
      ' | off ' +
      r.off.toFixed(1) +
      'px | numbers seen ' +
      r.seen,
  );
await browser.close();
process.exit(0);
