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
  await p.goto(url);
  await p.waitForFunction(() => window.ready);
  console.log('== ' + n);
  for (const early of [false, true]) {
    const r = await p.evaluate(async (early) => {
      const css =
        '.t{color:rgb(1,1,1)}@container (inline-size < 100px){.t{color:rgb(9,9,9)}}';
      const c = make(8);
      const st = document.createElement('style');
      st.textContent = css;
      const add = () => {
        document.body.append(st);
        [...c.children].forEach((i) => {
          const s = document.createElement('span');
          s.className = 't';
          s.slot = 'label';
          s.textContent = 'x';
          i.append(s);
        });
      };
      if (early) add();
      await frame();
      if (!early) add();
      const out = [];
      const read = (when) => {
        const B = boxes(c);
        out.push(
          when +
            ' ' +
            [...c.children]
              .slice(0, 6)
              .map((i, k) => {
                const small = B[k].w < 100,
                  nine =
                    getComputedStyle(i.querySelector('.t')).color ===
                    'rgb(9, 9, 9)';
                return Math.round(B[k].w) + (small === nine ? 'ok' : 'WRONG');
              })
              .join(' '),
        );
      };
      for (let i = 0; i < 6; i++) await frame();
      read('rest');
      const P = c.arr.L + 8;
      c.style.scrollSnapType = 'none';
      for (const s of [0.5, 1, 2.3, 3]) {
        c.scrollLeft = s * P;
        await frame();
        read('s=' + s);
        await new Promise((f) => setTimeout(f, 300));
        read('s=' + s + ' later');
      }
      return out;
    }, early);
    console.log(
      early ? 'labels before the first frame' : 'labels added later',
      '\n  ' + r.join('\n  '),
    );
  }
  // the host out of the tab order
  await p.evaluate(async () => {
    const c = make(8);
    c.tabIndex = -1;
    await frame();
  });
  await p.keyboard.press('Tab');
  console.log(
    'tabindex=-1 on the host, first Tab:',
    await p.evaluate(() => document.activeElement.localName),
  );
  await p.evaluate(async () => {
    const c = make(8);
    c.tabIndex = 0;
    [...c.children].forEach(
      (i) => (i.shadowRoot.querySelector('button').tabIndex = -1),
    );
    await frame();
  });
  await p.keyboard.press('Tab');
  await p.keyboard.press('ArrowRight');
  await p.waitForTimeout(900);
  console.log(
    'tabindex=0, no item focusable: focus on',
    await p.evaluate(
      () =>
        document.activeElement.localName +
        ', ArrowRight rests at stop ' +
        (
          document.querySelector('p-carousel').scrollLeft /
          (document.querySelector('p-carousel').arr.L + 8)
        ).toFixed(2),
    ),
  );
  await b.close();
}
srv.close();
