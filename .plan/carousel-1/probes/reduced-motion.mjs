import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
const pw = createRequire(new URL('../../../package.json', import.meta.url))(
  'playwright',
);
const js = readFileSync(new URL('./carousel.js', import.meta.url), 'utf8');
const srv = createServer((q, r) => {
  r.setHeader(
    'content-type',
    q.url.endsWith('.js') ? 'text/javascript' : 'text/html',
  );
  r.end(
    q.url === '/c.js'
      ? js
      : '<!doctype html><script type=module src=' +
          '/c.js' +
          '></script><body>',
  );
}).listen(0);
const url = 'http://127.0.0.1:' + srv.address().port + '/';
for (const n of (process.argv[2] ?? 'chromium,firefox,webkit').split(',')) {
  const b = await pw[n].launch();
  console.log('== ' + n);
  const p = await b.newPage({
    viewport: { width: 1200, height: 700 },
    reducedMotion: 'reduce',
  });
  await p.goto(url);
  await p.waitForFunction(() => window.ready);
  for (const layout of ['multi-browse', 'hero'])
    console.log(
      'reduced motion',
      layout,
      await p.evaluate(async (layout) => {
        const c = make(8, { layout, max: layout === 'hero' ? 560 : 200 });
        await frame();
        const a = boxes(c)
          .slice(0, 4)
          .map((x) => Math.round(x.o) + '+' + x.w);
        c.scrollLeft = 1e5;
        await frame();
        const z = boxes(c).at(-1);
        return (
          a.join(' ') +
          ' | end: last item ' +
          Math.round(z.o) +
          '+' +
          z.w +
          ' of ' +
          (c.clientWidth - 32)
        );
      }, layout),
    );
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  console.log(
    'the preference changes while open',
    await p.evaluate(async () => {
      const c = document.querySelector('p-carousel');
      c.scrollLeft = 0;
      for (let i = 0; i < 3; i++) await frame();
      return JSON.stringify(
        boxes(c)
          .slice(0, 3)
          .map((x) => x.w),
      );
    }),
  );
  await b.close();
}
srv.close();
