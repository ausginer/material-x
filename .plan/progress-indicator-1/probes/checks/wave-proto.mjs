// The same column measurement on the prototype's determinate wavy linear indicator, as a calibration.
import { createRequire } from 'node:module';
const { chromium } = createRequire('/workspaces/material-x/package.json')(
  'playwright',
);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 2400, height: 1400 } });
await p.goto(
  'http://127.0.0.1:6006/iframe.html?id=prototypes-progress-indicators--overview&args=progress:0.6;scale:3.7;paused:!true;timeMs:0',
);
await p.waitForSelector('.linear-progress[data-wavy]');
await p.waitForTimeout(1000);
const el = p.locator('.linear-progress[data-wavy]:not([data-indeterminate])');
const box = await el.boundingBox();
const png = await p.screenshot({
  clip: {
    x: box.x,
    y: box.y - 20,
    width: box.width * 0.55,
    height: box.height + 40,
  },
});
const r = await p.evaluate(async (b64) => {
  const bmp = await createImageBitmap(
    await (await fetch('data:image/png;base64,' + b64)).blob(),
  );
  const c = new OffscreenCanvas(bmp.width, bmp.height);
  const g = c.getContext('2d');
  g.drawImage(bmp, 0, 0);
  const { data, width, height } = g.getImageData(0, 0, c.width, c.height);
  const lum = (x, y) => {
    const k = (y * width + x) * 4;
    return 0.3 * data[k] + 0.59 * data[k + 1] + 0.11 * data[k + 2];
  };
  const cols = [];
  for (let x = 0; x < width; x++) {
    let n = 0,
      sy = 0;
    for (let y = 0; y < height; y++) {
      const d = Math.max(0, Math.min(1, (200 - lum(x, y)) / 100));
      n += d;
      sy += d * y;
    }
    cols.push(n > 2 ? { x, cy: sy / n, th: n } : null);
  }
  const ok = cols.filter(Boolean);
  const ys = ok.map((c) => c.cy);
  const ext = [];
  for (let i = 3; i < ok.length - 3; i++) {
    const y = ok[i].cy;
    const w = ok.slice(i - 3, i + 4).map((c) => c.cy);
    if (y === Math.max(...w) || y === Math.min(...w)) {
      if (!ext.length || ok[i].x - ext.at(-1).x > 4) ext.push(ok[i].x);
    }
  }
  const th = ok.map((c) => c.th).sort((a, b) => a - b);
  return {
    width,
    centreRange: +(Math.max(...ys) - Math.min(...ys)).toFixed(1),
    thicknessMin: +th[0].toFixed(1),
    thicknessMedian: +th[th.length >> 1].toFixed(1),
    extrema: ext,
  };
}, png.toString('base64'));
console.log(JSON.stringify(r));
await b.close();
