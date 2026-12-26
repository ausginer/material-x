// Do the items follow the scroll while they move to the places of another layout?
// node layout-frozen.mjs [engine] [runs]. It needs the package's Storybook on port 6012. A
// change comes during a smooth scroll of three items. In each frame, a box that the scroll's
// animation places (.place) is compared with its place at that scroll position, which the same
// page gives at rest after the motion. "Lag" is how far the scroll is ahead of the position
// that the box is drawn for.
import { createRequire } from 'node:module';

const playwright = createRequire(
  new URL('../../../packages/material-x/package.json', import.meta.url),
)('playwright');
const [engine = 'webkit', runs = '3'] = process.argv.slice(2);
const browser = await playwright[engine].launch();
console.log('== ' + engine + ' ' + browser.version() + ', headless');
const CASES = [
  ['multi-browse to hero', 'multi-browse', { layout: 'hero' }],
  ['hero to center-aligned-hero', 'hero', { layout: 'center-aligned-hero' }],
  ['412 to 600', 'multi-browse', { width: 600 }],
  ['no change', 'multi-browse', {}],
];
for (const [name, from, change] of CASES)
  for (const pointer of ['over', 'outside'])
    for (let run = 0; run < +runs; run++) {
      const page = await browser.newPage({
        viewport: { width: 720, height: 400 },
      });
      await page.goto(
        'http://127.0.0.1:6012/iframe.html?id=containment-carousel--playground&viewMode=story&args=layout:' +
          from,
        { timeout: 180000 },
      );
      await page.waitForSelector('mx-carousel');
      await page.waitForTimeout(900);
      const box = await page.evaluate(async () => {
        const c = (window.c = document.querySelector('mx-carousel'));
        c.parentElement.style.maxInlineSize = 'none';
        c.parentElement.style.overflow = 'clip';
        window.pitch = c.children[1].offsetLeft - c.children[0].offsetLeft;
        c.scrollTo({ left: 3 * pitch, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 300));
        window.read = () => {
          const o = c.getBoundingClientRect();
          return {
            time: performance.now(),
            left: c.scrollLeft,
            places: [...c.children].map((i) => {
              const p = i.shadowRoot
                .querySelector('.place')
                .getBoundingClientRect();
              return [p.x - o.x, p.width];
            }),
            drawn: [...c.children].map(
              (i) =>
                i.shadowRoot.querySelector('.host').getBoundingClientRect().x -
                o.x,
            ),
          };
        };
        window.track = [];
        window.on = true;
        const { port1, port2 } = new MessageChannel();
        port1.onmessage = () => track.push(read());
        const tick = () => {
          port2.postMessage(null);
          if (on) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        const { x, y } = c.getBoundingClientRect();
        return { x, y };
      });
      await page.mouse.move(
        box.x + 30,
        box.y + (pointer === 'outside' ? 300 : 190),
      );
      await page.waitForTimeout(280);
      await page.evaluate(() =>
        c.scrollTo({ left: 6 * pitch, behavior: 'smooth' }),
      );
      await page.waitForTimeout(60);
      await page.evaluate(async ({ layout, width }) => {
        await new Promise(requestAnimationFrame);
        window.changed = performance.now();
        if (layout) c.layout = layout;
        if (width) c.parentElement.style.inlineSize = width + 'px';
      }, change);
      await page.waitForTimeout(1500);
      // The places at rest, at positions 8px apart, from before the first to after the last.
      const { frames, settled } = await page.evaluate(async () => {
        on = false;
        const frames = track.filter(({ time }) => time > changed);
        const lefts = frames.map(({ left }) => left);
        const settled = [];
        c.style.scrollSnapType = 'none';
        for (
          let left = Math.min(...lefts) - 48;
          left <= Math.max(...lefts) + 48;
          left += 8
        ) {
          c.scrollTo({ left, behavior: 'instant' });
          for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
          settled.push(read());
        }
        return {
          frames: frames.map((f) => ({ ...f, time: f.time - changed })),
          settled,
        };
      });
      const lagOf = ({ left, places }) => {
        let least = Infinity;
        let at = 0;
        for (const s of settled) {
          const off = Math.max(
            ...places.map(([x, w], n) =>
              Math.max(
                Math.abs(x - s.places[n][0]),
                Math.abs(w - s.places[n][1]),
              ),
            ),
          );
          if (off < least) [least, at] = [off, s.left];
        }
        return least > 12
          ? 'no such place'
          : Math.abs(left - at) < 12
            ? '0'
            : (left - at).toFixed(0);
      };
      console.log(
        name +
          ', the pointer ' +
          pointer +
          ', ms after the change: scroll, lag: ' +
          frames
            .filter(({ time }) => time < 1200)
            .filter(
              (f, n, all) =>
                n === 0 ||
                f.left !== all[n - 1].left ||
                lagOf(f) !== lagOf(all[n - 1]),
            )
            .map(
              (f) =>
                f.time.toFixed(0) + ': ' + f.left.toFixed(0) + ', ' + lagOf(f),
            )
            .join(' | '),
      );
      await page.close();
    }
await browser.close();
