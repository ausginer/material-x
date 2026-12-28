import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
const pw = createRequire(new URL('../../../package.json', import.meta.url))(
  'playwright',
);
const js = readFileSync(new URL('./carousel.js', import.meta.url), 'utf8');
const V = {
  both: js,
  noCell: js.replace('var(--l,100%)', 'var(--l)'),
  noRest: js.replace('var(--rest,0px)', 'var(--rest)'),
  neither: js
    .replace('var(--l,100%)', 'var(--l)')
    .replace('var(--rest,0px)', 'var(--rest)'),
};
const srv = createServer((q, r) => {
  const k = q.url.slice(1);
  r.setHeader(
    'content-type',
    k.endsWith('.js') ? 'text/javascript' : 'text/html',
  );
  r.end(
    k.endsWith('.js')
      ? V[k.slice(0, -3)]
      : '<!doctype html><script type=module src=/' + k + '.js></script><body>',
  );
}).listen(0);
const url = 'http://127.0.0.1:' + srv.address().port + '/';
for (const n of ['chromium', 'firefox', 'webkit']) {
  const b = await pw[n].launch();
  for (const k of Object.keys(V)) {
    const r = [];
    for (let t = 0; t < 5; t++) {
      const p = await b.newPage();
      await p.goto(url + k);
      await p.waitForFunction(() => window.ready);
      r.push(
        await p.evaluate(async () => {
          const c = make(8);
          for (let i = 0; i < 5; i++) await frame();
          return +(c.scrollLeft / (c.arr.L + 8)).toFixed(2);
        }),
      );
      await p.close();
    }
    console.log(
      n,
      'fallbacks:',
      {
        both: 'cell size and padding',
        noCell: 'padding only',
        noRest: 'cell size only',
        neither: 'none',
      }[k],
      '-> starts at stop',
      r.join(' '),
    );
  }
  await b.close();
}
srv.close();
