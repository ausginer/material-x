// A scroll that goes on while prototype P1 (#956) goes to its number, without any event of a finger or a wheel, and the
// separator of a field's own lang, its ancestors' and the browser's.
//
// node .plan/scroll-field-1/probes/interrupted.ts <chromium|firefox|webkit> [port]
//
// The first part draws the bug that the owner saw in Weight: the field leaves row 22.4, reaches 30.0, and jumps to 41.0.
// @ts-nocheck
import { chromium, firefox, webkit } from 'playwright';

const name = process.argv[2];
const b = await { chromium, firefox, webkit }[name].launch(
  name === 'chromium' ? { channel: 'chromium' } : {},
);
const page = await b.newPage({ viewport: { width: 411, height: 780 } });
await page.goto(
  `http://127.0.0.1:${process.argv[3] ?? '6006'}/iframe.html?viewMode=story&id=scroll-field-prototype-p1--weight`,
);
await page.waitForSelector('mx-scroll-field');
await page.waitForTimeout(1500);
for (const kind of ['wheel', 'script']) {
  await page.evaluate(() => {
    document.querySelector('mx-scroll-field').value = 72;
  });
  await page.waitForTimeout(500);
  if (kind === 'wheel') {
    const r = await page.locator('mx-scroll-field').boundingBox();
    await page.mouse.move(r.x + 40, r.y + 60);
  }
  const r = await page.evaluate(async (kind) => {
    const f = document.querySelector('mx-scroll-field'),
      s = f.shadowRoot.querySelector('.scroller');
    const log = [];
    const on = (e) => log.push(e.type + ' ' + f.value);
    f.addEventListener('input', on);
    f.addEventListener('change', on);
    const frame = () => new Promise(requestAnimationFrame);
    s.scrollTo({ top: 22.4 * 52, behavior: 'instant' });
    await frame();
    await frame();
    const from = s.scrollTop;
    const start = performance.now();
    while (s.scrollTop === from && performance.now() - start < 2000)
      await frame();
    const began = Math.round(performance.now() - start),
      at = s.scrollTop / 52;
    // Where the user's scrolling goes on to, with no event of a finger or a wheel.
    s.scrollTo({ top: 0, behavior: kind === 'script' ? 'instant' : 'smooth' });
    const seen = [];
    const t = performance.now();
    while (performance.now() - t < 1800) {
      await frame();
      const row = +(s.scrollTop / 52).toFixed(1);
      if (seen.at(-1) !== row) seen.push(row);
    }
    f.removeEventListener('input', on);
    f.removeEventListener('change', on);
    return {
      began,
      at,
      low: Math.min(...seen),
      end: seen.at(-1),
      value: f.value,
      log: log.slice(-3),
      changes: log.filter((e) => e.startsWith('change')).length,
    };
  }, kind);
  console.log(
    name,
    kind === 'wheel' ? 'smooth to 0' : 'instant to 0',
    JSON.stringify(r),
  );
}
{
  console.log(
    name,
    'separators',
    JSON.stringify(
      await page.evaluate(async () => {
        const out = {};
        const make = async (key, outer, own, shadow) => {
          const box = document.createElement('div');
          if (outer !== null) box.lang = outer;
          const f = document.createElement('mx-scroll-field');
          f.min = 0;
          f.max = 1;
          f.step = 0.5;
          f.value = 0.5;
          if (own !== null) f.setAttribute('lang', own);
          if (shadow) {
            const h = document.createElement('div');
            h.attachShadow({ mode: 'open' }).append(f);
            box.append(h);
          } else box.append(f);
          document.body.append(box);
          await new Promise((r) => setTimeout(r, 200));
          out[key] = f.shadowRoot.querySelector('.chosen').dataset.text;
        };
        out.browser = navigator.language;
        out.page = document.documentElement.lang;
        await make('own de in en', 'en', 'de');
        await make('own en in de', 'de', 'en');
        await make('none in de', 'de', null);
        await make('none in de, across a shadow root', 'de', null, true);
        await make('own empty in de', 'de', '');
        const root = document.documentElement.lang;
        document.documentElement.removeAttribute('lang');
        await make('no lang anywhere', null, null);
        document.documentElement.lang = root;
        return out;
      }),
    ),
  );
}
await b.close();
