// The wave's geometry in the video: per column, the dark run's centre and thickness; crests from the centre line.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire('/workspaces/material-x/package.json')(
  'playwright',
);
const [file, ...spec] = process.argv.slice(2); // spec: t:x0:x1 ...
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
for (const s of spec) {
  const [t, x0, x1] = s.split(':').map(Number);
  const r = await p.evaluate(
    async ({ t, x0, x1 }) => {
      const v = document.getElementById('v');
      const c = document.getElementById('c');
      c.width = v.videoWidth;
      c.height = v.videoHeight;
      const g = c.getContext('2d');
      await new Promise((r) => {
        v.onseeked = () => r();
        v.currentTime = t;
      });
      g.drawImage(v, 0, 0);
      const { data, width } = g.getImageData(0, 0, c.width, c.height);
      const lum = (x, y) => {
        const k = (y * width + x) * 4;
        return 0.3 * data[k] + 0.59 * data[k + 1] + 0.11 * data[k + 2];
      };
      const cols = [];
      for (let x = x0; x < x1; x++) {
        let n = 0,
          sy = 0;
        for (let y = 130; y < 206; y++) {
          const d = Math.max(0, Math.min(1, (200 - lum(x, y)) / 100));
          n += d;
          sy += d * y;
        }
        cols.push(n > 2 ? { x, cy: sy / n, th: n } : null);
      }
      const ok = cols.filter(Boolean);
      const ys = ok.map((c) => c.cy);
      const mid = (Math.max(...ys) + Math.min(...ys)) / 2;
      // Crests: local extrema of the centre line.
      const ext = [];
      for (let i = 3; i < ok.length - 3; i++) {
        const y = ok[i].cy;
        const w = ok.slice(i - 3, i + 4).map((c) => c.cy);
        if (y === Math.max(...w) || y === Math.min(...w)) {
          if (!ext.length || ok[i].x - ext.at(-1).x > 4)
            ext.push({ x: ok[i].x, y: +y.toFixed(1) });
        }
      }
      const th = ok.map((c) => c.th).sort((a, b) => a - b);
      return {
        cols: ok.length,
        centreRange: +(Math.max(...ys) - Math.min(...ys)).toFixed(1),
        thicknessMedian: +th[th.length >> 1].toFixed(1),
        thicknessMin: +th[0].toFixed(1),
        extrema: ext,
      };
    },
    { t, x0, x1 },
  );
  console.log(s, JSON.stringify(r));
}
await b.close();
server.close();
