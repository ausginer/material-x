// Why is a gap off by up to 8px for a frame in WebKit, when the carousel gets wider during a
// smooth scroll? node webkit-gap.mjs [engine] [runs]. It needs P3's Storybook on port 6012.
// The pointer rests over the carousel or outside it. A task after each frame reads the
// scroll position, each item's box and the animations of its shadow tree, with their
// progress: S follows the scroll, and D the document's timeline.
import { createRequire } from 'node:module';

const root = new URL('../../..', import.meta.url).pathname;
const playwright = createRequire(root + '/packages/material-x/package.json')(
  'playwright',
);
const [engine = 'webkit', runs = '24'] = process.argv.slice(2);
const browser = await playwright[engine].launch();
console.log('== ' + engine + ' ' + browser.version() + ', headless');
for (const pointer of ['over the carousel', 'outside it']) {
  const offs = [];
  let printed = 0;
  for (let run = 0; run < +runs; run++) {
    const page = await browser.newPage({
      viewport: { width: 720, height: 400 },
    });
    await page.goto(
      'http://127.0.0.1:6012/iframe.html?id=carousel-prototype-p3--playground&viewMode=story',
    );
    await page.waitForSelector('mx-carousel');
    await page.waitForTimeout(900);
    const box = await page.evaluate(async () => {
      const c = (window.c = document.querySelector('mx-carousel'));
      c.parentElement.style.maxInlineSize = 'none';
      c.parentElement.style.overflow = 'clip';
      window.pitch = c.children[1].offsetLeft - c.children[0].offsetLeft;
      c.scrollTo({ left: 9 * pitch, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 300));
      window.track = [];
      window.on = true;
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = () => {
        const o = c.getBoundingClientRect();
        const items = [...c.children].map((i) => {
          const b = i.shadowRoot.querySelector('.host').getBoundingClientRect();
          return { start: b.x - o.x, end: b.right - o.x };
        });
        [...c.children].forEach((i, n) => {
          items[n].animations = i.shadowRoot
            .getAnimations()
            .map(
              (a) =>
                (a.timeline instanceof ScrollTimeline
                  ? 'S'
                  : 'D ' + a.transitionProperty) +
                ' ' +
                a.effect.getComputedTiming().progress?.toFixed(4),
            )
            .join(' + ');
        });
        track.push({
          time: performance.now(),
          left: c.scrollLeft,
          width: c.offsetWidth,
          items,
        });
      };
      const tick = () => {
        port2.postMessage(null);
        if (on) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      const { x, y } = c.getBoundingClientRect();
      return { x, y };
    });
    if (pointer === 'outside it') await page.mouse.move(5, 395);
    else await page.mouse.move(box.x + 30, box.y + 190);
    await page.waitForTimeout(280);
    await page.evaluate(() =>
      c.scrollTo({ left: 6 * pitch, behavior: 'smooth' }),
    );
    await page.waitForTimeout(60);
    await page.evaluate(async () => {
      await new Promise(requestAnimationFrame);
      c.parentElement.style.inlineSize = '600px';
    });
    await page.waitForTimeout(1100);
    const track = await page.evaluate(() => {
      on = false;
      return track;
    });
    let off = 0;
    let at = 0;
    track.forEach(({ items, width }, n) => {
      for (let i = 1; i < items.length; i++) {
        const [a, b] = [items[i - 1], items[i]];
        if (b.start > width - 11 || a.end < 11) continue;
        const now = Math.abs(b.start - a.end - 8);
        if (now > off) [off, at] = [now, n];
      }
    });
    offs.push(off.toFixed(2));
    if (off > 1 && printed++ < 2)
      for (const { time, left, width, items } of track.slice(at - 1, at + 2))
        console.log(
          '  ' +
            time.toFixed(0) +
            'ms, scroll ' +
            left +
            ': ' +
            items
              .map((i, n) => ({ ...i, n }))
              .filter(({ start, end }) => end > -60 && start < width)
              .map(
                (i) =>
                  i.n +
                  ' at ' +
                  i.start.toFixed(1) +
                  ' to ' +
                  i.end.toFixed(1) +
                  ' (' +
                  i.animations +
                  ')',
              )
              .join(', '),
        );
    await page.close();
  }
  console.log(
    'the pointer ' +
      pointer +
      ', the greatest error of a gap in each run: ' +
      offs.join(' '),
  );
}
await browser.close();
