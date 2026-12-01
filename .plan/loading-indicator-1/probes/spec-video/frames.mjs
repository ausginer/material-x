import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire('/workspaces/material-x/package.json');
const { chromium } = require('playwright');
const [file, out, mode] = process.argv.slice(2);
const data = readFileSync(file);
const server = createServer((req, res) => {
  if (req.url === '/spec.mp4') {
    const m = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
    const start = m ? +m[1] : 0;
    const end = m && m[2] ? +m[2] : data.length - 1;
    res.writeHead(m ? 206 : 200, {
      'content-type': 'video/mp4',
      'accept-ranges': 'bytes',
      'content-range': `bytes ${start}-${end}/${data.length}`,
      'content-length': end - start + 1,
    });
    res.end(data.subarray(start, end + 1));
  } else {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(
      '<body style="margin:0;background:#888"><video id=v src="/spec.mp4" muted playsinline preload=auto></video><canvas id=c></canvas></body>',
    );
  }
}).listen(0);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 2048, height: 600 } });
await page.goto(`http://127.0.0.1:${server.address().port}/`);
await page.evaluate(
  () =>
    new Promise((r) => {
      const v = document.getElementById('v');
      if (v.readyState >= 2) return r();
      v.onloadeddata = r;
      v.load();
    }),
);
const seek = (t) =>
  page.evaluate(
    (t) =>
      new Promise((r) => {
        const v = document.getElementById('v');
        if (Math.abs(v.currentTime - t) < 1e-6 && !v.seeking) {
          requestAnimationFrame(() => r());
          return;
        }
        v.onseeked = () => r();
        v.currentTime = t;
      }),
    t,
  );
if (mode === 'shots') {
  for (const t of [0, 1.0, 2.3]) {
    await seek(t);
    await page.locator('#v').screenshot({ path: `${out}/frame-${t}.png` });
  }
} else {
  // Per frame: for each third of the frame width, the bounding box of pixels that differ from the background.
  const fps = 60;
  const rows = [];
  const dur = await page.evaluate(() => document.getElementById('v').duration);
  console.log('duration', dur);
  for (let i = 0; i * (1 / fps) < dur; i++) {
    const t = i / fps + 0.0005;
    await seek(t);
    rows.push(
      await page.evaluate((t) => {
        const v = document.getElementById('v');
        const c = document.getElementById('c');
        c.width = v.videoWidth;
        c.height = v.videoHeight;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(v, 0, 0);
        const { data, width, height } = g.getImageData(0, 0, c.width, c.height);
        const bg = [data[0], data[1], data[2]];
        // The uncontained indicator: x 560..960, above the numbered labels.
        let n = 0,
          sx = 0,
          sy = 0;
        const pts = [];
        for (let y = 0; y < 390; y++)
          for (let x = 560; x < 960; x++) {
            const k = (y * width + x) * 4;
            const d =
              Math.abs(data[k] - bg[0]) +
              Math.abs(data[k + 1] - bg[1]) +
              Math.abs(data[k + 2] - bg[2]);
            if (d > 120) {
              n++;
              sx += x;
              sy += y;
              pts.push(x, y);
            }
          }
        const cx = sx / n,
          cy = sy / n;
        let rmax = 0;
        for (let i = 0; i < pts.length; i += 2)
          rmax = Math.max(rmax, Math.hypot(pts[i] - cx, pts[i + 1] - cy));
        const boxes = { n, cx, cy, rmax };
        return { t: v.currentTime, bg, boxes };
      }, t),
    );
  }
  writeFileSync(`${out}/measure.json`, JSON.stringify(rows));
  console.log('frames', rows.length);
}
await browser.close();
server.close();
