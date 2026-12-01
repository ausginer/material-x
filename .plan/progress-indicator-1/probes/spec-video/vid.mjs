// Usage: node vid.mjs <video> <out.png> <cols> <scale> <t0> <t1> <step>  (seconds) — a contact sheet.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire('/workspaces/material-x/package.json')(
  'playwright',
);
const [file, out, cols = '4', scale = '0.25', t0 = '0', t1 = '', step = '0.5'] =
  process.argv.slice(2);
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
    res.end('<video id=v src="/v.mp4" muted preload=auto></video>');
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
const png = await p.evaluate(
  async ({ cols, scale, t0, t1, step }) => {
    const v = document.getElementById('v');
    const seek = (t) =>
      new Promise((r) => {
        if (Math.abs(v.currentTime - t) < 1e-6) return r();
        v.onseeked = () => r();
        v.currentTime = t;
      });
    const end = t1 === '' ? v.duration : +t1;
    const times = [];
    for (let t = +t0; t < end - 1e-6; t += +step) times.push(t);
    const w = Math.round(v.videoWidth * scale),
      h = Math.round(v.videoHeight * scale),
      rows = Math.ceil(times.length / cols);
    const c = document.createElement('canvas');
    c.width = w * cols;
    c.height = (h + 16) * rows;
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.font = '12px sans-serif';
    g.fillStyle = '#000';
    for (let i = 0; i < times.length; i++) {
      await seek(times[i] + 0.0005);
      const x = (i % cols) * w,
        y = Math.floor(i / cols) * (h + 16);
      g.drawImage(v, x, y + 16, w, h);
      g.fillText(`${Math.round(times[i] * 1000)} ms`, x + 4, y + 12);
      g.strokeRect(x, y + 16, w, h);
    }
    return {
      url: c.toDataURL('image/png'),
      info: {
        w: v.videoWidth,
        h: v.videoHeight,
        d: v.duration,
        n: times.length,
      },
    };
  },
  { cols: +cols, scale: +scale, t0, t1, step },
);
writeFileSync(out, Buffer.from(png.url.split(',')[1], 'base64'));
console.log(JSON.stringify(png.info));
await b.close();
server.close();
