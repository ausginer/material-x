import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
const require = createRequire('/workspaces/material-x/package.json');
const pw = require('playwright');
const file = process.argv[2];
const data = readFileSync(file);
const server = createServer((req, res) => {
  if (req.url === '/spec.mp4') {
    const m = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
    if (m) {
      const start = +m[1];
      const end = m[2] ? +m[2] : data.length - 1;
      res.writeHead(206, {
        'content-type': 'video/mp4',
        'accept-ranges': 'bytes',
        'content-range': `bytes ${start}-${end}/${data.length}`,
        'content-length': end - start + 1,
      });
      res.end(data.subarray(start, end + 1));
    } else {
      res.writeHead(200, {
        'content-type': 'video/mp4',
        'accept-ranges': 'bytes',
        'content-length': data.length,
      });
      res.end(data);
    }
  } else {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(
      '<video id=v src="/spec.mp4" muted playsinline preload=auto></video>',
    );
  }
}).listen(0);
const url = `http://127.0.0.1:${server.address().port}/`;
for (const name of ['chromium', 'firefox', 'webkit']) {
  try {
    const browser = await pw[name].launch();
    const page = await browser.newPage();
    await page.goto(url);
    const r = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const v = document.getElementById('v');
          const can = v.canPlayType('video/mp4; codecs="avc1.640028"');
          v.onloadeddata = () =>
            resolve({
              can,
              ok: true,
              w: v.videoWidth,
              h: v.videoHeight,
              d: v.duration,
            });
          v.onerror = () =>
            resolve({ can, ok: false, err: v.error && v.error.message });
          if (v.readyState >= 2)
            resolve({
              can,
              ok: true,
              w: v.videoWidth,
              h: v.videoHeight,
              d: v.duration,
            });
          v.load();
          setTimeout(
            () =>
              resolve({
                can,
                ok: false,
                err: 'timeout',
                rs: v.readyState,
                ns: v.networkState,
              }),
            8000,
          );
        }),
    );
    console.log(name, JSON.stringify(r));
    await browser.close();
  } catch (e) {
    console.log(name, 'launch failed', String(e).split('\n')[0]);
  }
}
server.close();
