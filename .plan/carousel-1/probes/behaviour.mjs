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
  console.log('== ' + n + ' ' + b.version());
  // 1 focus(): the stop where the carousel rests after each focus call
  console.log(
    'focus() rests at',
    JSON.stringify(
      await p.evaluate(async () => {
        const c = make(8);
        await frame();
        const P = c.arr.L + 8,
          r = [];
        for (const i of [1, 2, 5, 7, 6, 3, 0]) {
          c.children[i].focus();
          await new Promise((f) => setTimeout(f, 300));
          const b = boxes(c)[i];
          r.push(
            'item' + i + '@' + (c.scrollLeft / P).toFixed(2) + ' w=' + b.w,
          );
        }
        return r;
      }),
    ),
  );
  // 2 preventScroll + scrollTo the item's own stop, smooth
  console.log(
    'preventScroll + smooth scrollTo',
    JSON.stringify(
      await p.evaluate(async () => {
        const c = make(8);
        await frame();
        const P = c.arr.L + 8,
          r = [];
        for (const i of [1, 2, 7, 3]) {
          c.children[i].focus({ preventScroll: true });
          c.scrollTo({ left: i * P, behavior: 'smooth' });
          await new Promise((f) => setTimeout(f, 900));
          r.push(
            'item' +
              i +
              '@' +
              (c.scrollLeft / P).toFixed(2) +
              ' w=' +
              boxes(c)[i].w,
          );
        }
        return r;
      }),
    ),
  );
  // 3 Tab through plain buttons
  await p.evaluate(async () => {
    make(8);
    await frame();
  });
  const tabs = [];
  for (let i = 0; i < 4; i++) {
    await p.keyboard.press('Tab');
    await p.waitForTimeout(500);
    tabs.push(
      await p.evaluate(() => {
        const c = document.querySelector('p-carousel'),
          a = document.activeElement;
        const i = [...c.children].indexOf(a);
        return a === c
          ? 'HOST'
          : 'item' + i + '@' + (c.scrollLeft / (c.arr.L + 8)).toFixed(2);
      }),
    );
  }
  console.log('Tab', tabs.join(' '));
  // 4 resize keeps the item
  console.log(
    'resize',
    JSON.stringify(
      await p.evaluate(async () => {
        const c = make(8);
        await frame();
        c.scrollLeft = 3 * (c.arr.L + 8);
        await frame();
        const r = [(c.scrollLeft / (c.arr.L + 8)).toFixed(2)];
        for (const w of [600, 1000, 412]) {
          c.style.width = w + 'px';
          await frame();
          await frame();
          r.push(
            w +
              ': a=' +
              c.arr.a +
              ' stop ' +
              (c.scrollLeft / (c.arr.L + 8)).toFixed(2),
          );
        }
        return r;
      }),
    ),
  );
  // 5 container query of slotted light content on the shadow container
  console.log(
    'container query',
    JSON.stringify(
      await p.evaluate(async () => {
        const c = make(8);
        const st = document.createElement('style');
        st.textContent =
          '.t{color:rgb(1,1,1)}@container (inline-size < 100px){.t{color:rgb(9,9,9)}}';
        document.body.append(st);
        [...c.children].forEach((i) => {
          const s = document.createElement('span');
          s.className = 't';
          s.slot = 'label';
          s.textContent = 'x';
          i.append(s);
        });
        await frame();
        return [...c.children]
          .slice(0, 4)
          .map((i) => getComputedStyle(i.querySelector('.t')).color);
      }),
    ),
  );
  // 6 wheel
  await p.evaluate(async () => {
    make(8);
    await frame();
  });
  await p.mouse.move(200, 100);
  await p.mouse.wheel(150, 0);
  await p.waitForTimeout(1200);
  console.log(
    'wheel 150 rests at',
    await p.evaluate(() => {
      const c = document.querySelector('p-carousel');
      return (c.scrollLeft / (c.arr.L + 8)).toFixed(2);
    }),
  );
  // 7 the cost of a frame
  for (const mode of ['layout', 'mask'])
    for (const k of [10, 100]) {
      const cdp = n === 'chromium' ? await p.context().newCDPSession(p) : null;
      if (cdp) await cdp.send('Performance.enable');
      await p.evaluate(
        async ([k, mode]) => {
          const c = make(k, { mode }, 1000);
          c.style.scrollSnapType = 'none';
          await frame();
        },
        [k, mode],
      );
      const m = async () =>
        cdp
          ? Object.fromEntries(
              (await cdp.send('Performance.getMetrics')).metrics.map((x) => [
                x.name,
                x.value,
              ]),
            )
          : {};
      const A = await m();
      const ms = await p.evaluate(async () => {
        const c = document.querySelector('p-carousel'),
          max = c.scrollWidth - c.clientWidth;
        const N = 200;
        const t = [];
        for (let i = 0; i < N; i++) {
          c.scrollLeft = (max * i) / N;
          const s = performance.now();
          await new Promise((r) => requestAnimationFrame(r));
          t.push(performance.now() - s);
        }
        t.sort((a, b) => a - b);
        return [t[100].toFixed(1), t[190].toFixed(1)];
      });
      const B = await m();
      console.log(
        'frames',
        mode,
        k,
        'items: rAF median/p95',
        ms.join('/'),
        cdp
          ? 'per frame ms: style ' +
              ((B.RecalcStyleDuration - A.RecalcStyleDuration) * 5).toFixed(3) +
              ' layout ' +
              ((B.LayoutDuration - A.LayoutDuration) * 5).toFixed(3) +
              ' task ' +
              ((B.TaskDuration - A.TaskDuration) * 5).toFixed(3)
          : '',
      );
    }
  await b.close();
}
srv.close();
