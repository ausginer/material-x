// Is an item blank in the recording of a pointer that goes from item to item, with
// nothing scrolling? node recorded-hover.mjs <engine> <variant,...> [changes].
// `base` is P2's drawing and `p1` P1's, and the others take one part of P2's away.
// It needs prototype P2's Storybook on port 6010. KEEP names a directory for images.
// It counts a frame with no item too, which p1-frames.mjs doesn't.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
const playwright = createRequire(
  new URL('../../../package.json', import.meta.url),
)('playwright');
const [engine, list, changes = '100'] = process.argv.slice(2);
const origin = 'http://127.0.0.1:6010';
const size = { width: 600, height: 400 };
const CSS = {
  base: '',
  p1: '',
  noshadow: '.host{box-shadow:none!important}',
  nolayer: '.ripple{display:none!important}',
  notransition: '.ripple::before{transition:none!important}',
  neither: '.host{box-shadow:none!important}.ripple{display:none!important}',
  nosticky: '.pin{position:absolute!important}',
  noclip: '.host{overflow:visible!important}',
  noradius: '.host{border-radius:0!important}',
  nocontainer: '.host{container-type:normal!important}',
  nolabel: '.label{opacity:1!important}',
  noanim: '',
  isolate: '.host{isolation:isolate}',
  willchange: '.ripple::before{will-change:opacity}',
};
const directory = await mkdtemp('/tmp/hover-');
const browser = await playwright[engine].launch({
  headless: !process.env.HEADED,
});
const version = browser.version();
const runs = [];
for (const variant of list.split(',')) {
  const context = await browser.newContext({
    viewport: size,
    recordVideo: { dir: directory, size },
  });
  const page = await context.newPage();
  await page.goto(
    origin +
      '/iframe.html?id=carousel-prototype-p2--playground&viewMode=story&args=drawing:' +
      (variant === 'p1' ? 'P1' : 'P2'),
  );
  await page.waitForSelector('mx-carousel');
  await page.waitForTimeout(800);
  const box = await page.evaluate(
    ({ css, freeze }) => {
      const c = document.querySelector('mx-carousel');
      for (const item of c.children) {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(css);
        item.shadowRoot.adoptedStyleSheets.push(sheet);
        if (freeze) {
          const h = item.shadowRoot.querySelector('.host');
          const { insetInlineStart, inlineSize } = getComputedStyle(h);
          h.getAnimations().forEach((a) => a.cancel());
          Object.assign(h.style, { insetInlineStart, inlineSize });
        }
      }
      const { x, y } = c.getBoundingClientRect();
      return { x, y };
    },
    { css: CSS[variant], freeze: variant === 'noanim' },
  );
  for (let i = 0; i < +changes; i++) {
    await page.mouse.move(box.x + (i % 2 ? 260 : 100), box.y + 100);
    await new Promise((r) => setTimeout(r, 160));
  }
  await page.waitForTimeout(300);
  const video = page.video();
  await context.close();
  runs.push({
    variant,
    file: await video.path(),
    row: Math.round(box.y + 41),
    left: Math.round(box.x),
  });
}
await browser.close();
const chromium = await playwright.chromium.launch();
const reader = await chromium.newPage();
console.log(
  '== ' +
    engine +
    ' ' +
    version +
    (process.env.HEADED ? ', headed' : ', headless'),
);
for (const run of runs) {
  const source =
    'data:video/webm;base64,' + (await readFile(run.file)).toString('base64');
  const r = await reader.evaluate(
    async ({ source, row, left }) => {
      const v = document.createElement('video');
      v.src = source;
      v.muted = true;
      await new Promise((r) => (v.onloadeddata = r));
      v.currentTime = 1e6;
      await new Promise((r) => (v.onseeked = r));
      const { duration } = v;
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 400;
      const g = canvas.getContext('2d', { willReadFrequently: true });
      let count = 0,
        blank = 0,
        torn = 0,
        last = false;
      const kept = [];
      let episodes = 0;
      const colored = (x0, x1, y0, y1) => {
        const { data } = g.getImageData(left + x0, y0, x1 - x0, y1 - y0);
        let n = 0;
        for (let i = 0; i < data.length; i += 4) {
          const d = data.subarray(i, i + 3);
          if (Math.max(...d) - Math.min(...d) > 25) n++;
        }
        return n / (data.length / 4);
      };
      let started = false;
      for (let t = 0; t < duration; t += 0.04) {
        v.currentTime = t;
        await new Promise((r) => (v.onseeked = r));
        g.drawImage(v, 0, 0, 600, 400);
        // The three items' insides, below the sun and above the label's row.
        const parts = [
          [30, 190],
          [225, 325],
          [345, 390],
        ].map(([a, b]) => colored(a, b, row + 60, row + 110));
        const whole = parts.every((p) => p > 0.9);
        started ||= whole;
        if (!started) continue;
        count++;
        if (!whole) {
          const isBlank = parts.some((p) => p < 0.05);
          isBlank ? blank++ : torn++;
          if (!last) episodes++;
          if (kept.length < 3)
            kept.push([
              parts.map((p) => p.toFixed(2)).join(' '),
              canvas.toDataURL(),
            ]);
        }
        last = !whole;
      }
      return { count, blank, torn, episodes, kept };
    },
    { source, row: run.row, left: run.left },
  );
  console.log(
    run.variant.padEnd(13),
    'frames',
    r.count,
    'changes',
    changes,
    'blank',
    r.blank,
    'part',
    r.torn,
    'episodes',
    r.episodes,
    r.kept.map((k) => k[0]).join(' | '),
  );
  if (process.env.KEEP) {
    await mkdir(process.env.KEEP, { recursive: true });
    for (const [i, k] of r.kept.entries())
      await writeFile(
        join(
          process.env.KEEP,
          engine +
            (process.env.HEADED ? '-headed' : '') +
            '-' +
            run.variant +
            '-' +
            i +
            '.png',
        ),
        Buffer.from(k[1].split(',')[1], 'base64'),
      );
  }
}
await chromium.close();
await rm(directory, { recursive: true });
