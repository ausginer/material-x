import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
const pw = createRequire(new URL('../../../package.json', import.meta.url))(
  'playwright',
);
const js = readFileSync(new URL('./carousel.js', import.meta.url));
const srv = createServer((q, r) => {
  r.setHeader(
    'content-type',
    q.url === '/c.js' ? 'text/javascript' : 'text/html',
  );
  r.end(
    q.url === '/c.js'
      ? js
      : '<!doctype html><script type=module src=/c.js></script><body>',
  );
}).listen(0);
const url = 'http://127.0.0.1:' + srv.address().port + '/';
for (const n of (process.argv[2] ?? 'chromium,firefox,webkit').split(',')) {
  const b = await pw[n].launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 700 } });
  p.on('pageerror', (e) => console.log(n, 'ERROR', e.message));
  await p.goto(url);
  await p.waitForFunction(() => window.ready);
  const r = await p.evaluate(async () => {
    const out = [];
    for (const [name, k, attrs, w, dir] of [
      ['multi 412', 8, {}, 412, 'ltr'],
      ['multi 412 rtl', 8, {}, 412, 'rtl'],
      ['multi 1000', 12, {}, 1000, 'ltr'],
      ['hero 412', 6, { layout: 'hero', max: 560 }, 412, 'ltr'],
      [
        'center 412',
        6,
        { layout: 'center-aligned-hero', max: 560 },
        412,
        'ltr',
      ],
      ['multi 412, 3 items', 3, {}, 412, 'ltr'],
      ['multi 412, 2 items', 2, {}, 412, 'ltr'],
    ]) {
      const c = make(k, attrs, w, dir);
      await frame();
      const { a, L, sizes } = c.arr,
        pitch = L + 8,
        J = k - a,
        sign = dir === 'rtl' ? -1 : 1;
      c.style.scrollSnapType = 'none';
      let worst = 0,
        gap = 0;
      const rows = [];
      const max = c.scrollWidth - c.clientWidth;
      for (let q = 0; q <= J * 4; q++) {
        c.scrollLeft = (sign * q * pitch) / 4;
        await frame();
        const real = Math.abs(c.scrollLeft) / pitch,
          got = boxes(c);
        const lo = Math.min(J, Math.floor(real + 1e-6)),
          hi = Math.min(J, lo + 1),
          f = real - lo;
        const vis = [];
        got.forEach((g, i) => {
          const A = c.stops[lo][i],
            B = c.stops[hi][i],
            o = A.o + (B.o - A.o) * f,
            ww = A.w + (B.w - A.w) * f;
          if (g.o + g.w > -16 && g.o < w - 16) {
            worst = Math.max(worst, Math.abs(g.o - o), Math.abs(g.w - ww));
            vis.push(i + ':' + g.w);
          }
        });
        if (q % 4 === 0) rows.push(q / 4 + ' [' + vis.join(' ') + ']');
      }
      // snapping
      c.style.scrollSnapType = '';
      c.scrollLeft = 0;
      await frame();
      const snaps = [];
      for (let j = 0; j <= J; j++) {
        c.scrollLeft = sign * (j * pitch + pitch * 0.3);
        await frame();
        snaps.push(+(Math.abs(c.scrollLeft) / pitch).toFixed(2));
      }
      out.push(
        name +
          ': a=' +
          a +
          ' L=' +
          L.toFixed(1) +
          ' rest=' +
          sizes.map((s) => s.toFixed(1)) +
          ' max/pitch=' +
          (max / pitch).toFixed(3) +
          ' J=' +
          J +
          ' worst error=' +
          worst.toFixed(2) +
          'px snaps=' +
          snaps +
          '\n    ' +
          rows.join(' '),
      );
    }
    return out;
  });
  console.log('== ' + n + ' ' + b.version() + '\n' + r.join('\n'));
  await b.close();
}
srv.close();
