import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
const require = createRequire('/workspaces/material-x/package.json');
const { chromium } = require('playwright');
const [file, out] = process.argv.slice(2);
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
      '<body style="margin:0;background:#fff"><video id=v src="/spec.mp4" muted playsinline preload=auto style="display:none"></video><canvas id=c width=1400 height=230></canvas></body>',
    );
  }
}).listen(0);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 230 } });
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
const lobes = [];
const times = [0.02, 0.6, 1.27, 1.93, 2.6, 3.27, 3.93];
for (let i = 0; i < times.length; i++) {
  lobes.push(
    await page.evaluate(
      ([t, i]) =>
        new Promise((r) => {
          const v = document.getElementById('v');
          v.onseeked = () => {
            const c = document.getElementById('c');
            const g = c.getContext('2d', { willReadFrequently: true });
            g.drawImage(v, 560, 40, 400, 360, i * 200, 0, 200, 180);
            g.fillStyle = '#000';
            g.font = '14px sans-serif';
            g.fillText(`${Math.round(t * 1000)} ms`, i * 200 + 70, 215);
            // Count radius maxima around the centroid in the full-resolution frame.
            const k = document.createElement('canvas');
            k.width = v.videoWidth;
            k.height = v.videoHeight;
            const h = k.getContext('2d', { willReadFrequently: true });
            h.drawImage(v, 0, 0);
            const d = h.getImageData(560, 0, 400, 390).data;
            const bg = [d[0], d[1], d[2]];
            const inside = (x, y) => {
              if (x < 0 || y < 0 || x >= 400 || y >= 390) return false;
              const q = (y * 400 + x) * 4;
              return (
                Math.abs(d[q] - bg[0]) +
                  Math.abs(d[q + 1] - bg[1]) +
                  Math.abs(d[q + 2] - bg[2]) >
                120
              );
            };
            let n = 0,
              sx = 0,
              sy = 0;
            for (let y = 0; y < 390; y++)
              for (let x = 0; x < 400; x++)
                if (inside(x, y)) {
                  n++;
                  sx += x;
                  sy += y;
                }
            const cx = sx / n,
              cy = sy / n;
            const rs = [];
            for (let a = 0; a < 720; a++) {
              const th = (a * Math.PI) / 360;
              let rr = 0;
              while (
                inside(
                  Math.round(cx + Math.cos(th) * rr),
                  Math.round(cy + Math.sin(th) * rr),
                )
              )
                rr += 0.5;
              rs.push(rr);
            }
            const mean = rs.reduce((p, q) => p + q, 0) / rs.length;
            let peaks = 0;
            for (let a = 0; a < 720; a++) {
              const p = rs[(a + 719) % 720],
                q = rs[a],
                s = rs[(a + 1) % 720];
              if (q >= p && q > s && q > mean) {
                let w = true;
                for (let j = -12; j <= 12; j++)
                  if (rs[(a + j + 720) % 720] > q) w = false;
                if (w) peaks++;
              }
            }
            r({ t, peaks, rmin: Math.min(...rs), rmax: Math.max(...rs) });
          };
          v.currentTime = t;
        }),
      [times[i], i],
    ),
  );
}
await page.screenshot({ path: `${out}/strip.png` });
console.log(JSON.stringify(lobes));
await browser.close();
server.close();
