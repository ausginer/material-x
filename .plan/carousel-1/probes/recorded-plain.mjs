// The control of recorded-hover.mjs, without material-x: three plain buttons in a
// scroll container (`scroller`) and in a box that doesn't scroll (`noscroller`).
// node recorded-plain.mjs <engine> scroller,noscroller [changes]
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
const pic = (h) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="hsl(' +
      h +
      ' 70% 70%)"/></svg>',
  );
const make = (outer, hover) =>
  '<style>body{margin:0;background:#fff}#o{position:absolute;left:40px;top:84px;width:412px;height:221px;' +
  outer +
  '}button{all:unset;position:absolute;top:8px;height:205px;border-radius:28px;overflow:clip}img{width:100%;height:100%;object-fit:cover}button::after{content:"";position:absolute;inset:0;background:#000;opacity:0;transition:opacity 15ms linear}' +
  hover +
  '</style><div id=o>' +
  [
    [16, 186],
    [210, 122],
    [340, 56],
  ]
    .map(
      ([l, w], i) =>
        '<button style="left:' +
        l +
        'px;width:' +
        w +
        'px"><img src="' +
        pic(i * 47) +
        '"></button>',
    )
    .join('') +
  '<div style="width:1500px;height:1px"></div></div>';
const HOVER =
  'button:hover{box-shadow:0 1px 3px #0008}button:hover::after{opacity:.08}';
const PAGE = {
  scroller: make('overflow:auto hidden;scrollbar-width:none', HOVER),
  noscroller: make('overflow:clip', HOVER),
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
  await page.setContent(PAGE[variant]);
  await page.waitForTimeout(800);
  const box = { x: 40, y: 84 };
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
