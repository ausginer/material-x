// Per 60 fps frame: dark (active) extents of both linear indicators, and the dark/light angle bins of both circles.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire('/workspaces/material-x/package.json')(
  'playwright',
);
const [file, out] = process.argv.slice(2);
const data = readFileSync(file);
const server = createServer((req, res) => {
  if (req.url === '/v.mp4') {
    const m = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
    const a = m ? +m[1] : 0;
    const z = m && m[2] ? +m[2] : data.length - 1;
    res.writeHead(m ? 206 : 200, {
      'content-type': 'video/mp4',
      'accept-ranges': 'bytes',
      'content-range': `bytes ${a}-${z}/${data.length}`,
      'content-length': z - a + 1,
    });
    res.end(data.subarray(a, z + 1));
  } else {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(
      '<video id=v src="/v.mp4" muted preload=auto></video><canvas id=c></canvas>',
    );
  }
}).listen(0);
const b = await chromium.launch();
const p = await b.newPage();
await p.goto(`http://127.0.0.1:${server.address().port}/`);
await p.evaluate(
  () =>
    new Promise((r) => {
      const v = document.getElementById('v');
      if (v.readyState >= 2) return r();
      v.onloadeddata = () => r();
    }),
);
const rows = await p.evaluate(async () => {
  const v = document.getElementById('v');
  const c = document.getElementById('c');
  c.width = v.videoWidth;
  c.height = v.videoHeight;
  const g = c.getContext('2d', { willReadFrequently: true });
  const seek = (t) =>
    new Promise((r) => {
      if (Math.abs(v.currentTime - t) < 1e-6) return r();
      v.onseeked = () => r();
      v.currentTime = t;
    });
  const out = [];
  for (let i = 0; i / 60 < v.duration; i++) {
    await seek(i / 60 + 0.0005);
    g.drawImage(v, 0, 0);
    const { data, width } = g.getImageData(0, 0, c.width, c.height);
    const lum = (x, y) => {
      const k = (y * width + x) * 4;
      return 0.3 * data[k] + 0.59 * data[k + 1] + 0.11 * data[k + 2];
    };
    const linear = (x0, x1) => {
      const cols = [];
      for (let x = x0; x < x1; x++) {
        let d = 0,
          l = 0;
        for (let y = 140; y < 196; y++) {
          const L = lum(x, y);
          if (L < 150) d = 1;
          else if (L < 236) l = 1;
        }
        cols.push(d ? 2 : l ? 1 : 0);
      }
      return cols.map(String).join('');
    };
    const circle = (cx, cy) => {
      const dark = new Array(120).fill(0),
        light = new Array(120).fill(0);
      for (let y = cy - 70; y < cy + 70; y++)
        for (let x = cx - 70; x < cx + 70; x++) {
          const r = Math.hypot(x - cx, y - cy);
          if (r < 30 || r > 68) continue;
          const a = Math.floor(
            (((Math.atan2(y - cy, x - cx) * 180) / Math.PI + 360 + 90) % 360) /
              3,
          );
          const L = lum(x, y);
          if (L < 150) dark[a]++;
          else if (L < 236) light[a]++;
        }
      return {
        dark: dark.map((n) => (n > 3 ? 1 : 0)).join(''),
        light: light.map((n) => (n > 3 ? 1 : 0)).join(''),
      };
    };
    out.push({
      t: +(i / 60).toFixed(4),
      l1: linear(110, 620),
      l2: linear(730, 1250),
      c1: circle(366, 305),
      c2: circle(980, 302),
    });
  }
  return out;
});
writeFileSync(out, JSON.stringify(rows));
console.log('frames', rows.length);
await b.close();
server.close();
