// Where a press lands in the scroll field (#956), read in ways, under a zoom and a transform, for proof-1 of the feature proof.
// With the built package, unchanged. From the repository root, with core and material-x built:
//   node .plan/scroll-field-1/probes/press-place.ts <chromium|firefox|webkit>
// The press is in the middle of the number 41, or 8px outside the field below it. "cell" is the number of the row that the
// event's target draws, and "own" the event's offsetY in the area that reaches outside the field, less that area's half.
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
  await browser.newContext({ viewport: { width: 900, height: 700 } })
).newPage();
await page.setContent(
  '<!doctype html><html lang="en"><body style="margin:0"><div id="box"></div>',
);
await page.addScriptTag({
  content: output.map((chunk) => chunk.code ?? '').join('\n'),
  type: 'module',
});
await page.waitForFunction(() => customElements.get('mx-scroll-field'));
console.log('# ' + name + ' ' + browser.version());
for (const css of [
  '',
  'zoom:0.5',
  'zoom:0.8',
  'zoom:2',
  'transform:scale(0.5)',
  'transform:scale(1.7)',
  'transform:rotate(90deg)',
  'transform:rotate(180deg)',
  'transform:rotate(30deg) skewX(10deg)',
  'zoom:0.5;transform:scale(3) rotate(200deg)',
]) {
  const points = await page.evaluate(async (style) => {
    box.style.cssText = 'width:max-content;margin:200px;' + style;
    box.innerHTML = '<mx-scroll-field value="40"></mx-scroll-field>';
    const f = box.firstChild;
    await new Promise((r) => setTimeout(r, 200));
    const root = f.shadowRoot;
    // A box of 2px in the field's own coordinates gives the point in the window.
    const at = (top) => {
      const mark = document.createElement('i');
      mark.style.cssText = `position:absolute;pointer-events:none;width:2px;height:2px;left:calc(50% - 1px);top:${top - 1}px`;
      root.append(mark);
      const r = mark.getBoundingClientRect();
      mark.remove();
      return [r.x + r.width / 2, r.y + r.height / 2];
    };
    window.seen = [];
    for (const area of root.querySelectorAll('.scroller, .target'))
      area.addEventListener(
        'click',
        (e) => {
          e.stopImmediatePropagation();
          seen.push(
            e.target.className === 'target'
              ? 'own ' + (e.offsetY - e.target.offsetHeight / 2).toFixed(1)
              : 'cell ' + e.target.dataset.text,
          );
        },
        { capture: true },
      );
    // The middle of the row of 41 inside the field is at 60 + 40, and the area goes on below 120.
    return [at(100), at(128)];
  }, css);
  for (const p of points) await page.mouse.click(...p);
  console.log(
    `${css || 'neither'} | on 41: ${await page.evaluate(() => seen[0] ?? 'no press')} | 8px below the field, 68 from its middle: ${await page.evaluate(() => seen[1] ?? 'no press')}`,
  );
}
await browser.close();
process.exit(0);
