// Why is a gap off for a frame in WebKit, when the layout changes during a smooth scroll with
// the pointer over the carousel? node layout-gap.mjs [engine] [runs]. It needs the package's
// Storybook on port 6012, and ONLY names a case by the layout that it starts from. A task after
// each frame reads the scroll position, the spring's factor, and of each item the box that is
// drawn, the box around it that the scroll's animation places, and the animation's shifts of the
// start and the width, as the outer box has them and, after the slash, as the drawn box inherits
// them. "No hover transitions" takes the items' transitions away and leaves the pointer where it
// is. For each wrong frame it prints how far the scroll moved in the frame before it and in it.
import { createRequire } from 'node:module';

const playwright = createRequire(
  new URL('../../../packages/material-x/package.json', import.meta.url),
)('playwright');
const [engine = 'webkit', runs = '24'] = process.argv.slice(2);
const browser = await playwright[engine].launch();
console.log('== ' + engine + ' ' + browser.version() + ', headless');
const CASES = [
  ['multi-browse', 'hero'],
  ['hero', 'center-aligned-hero'],
  ['center-aligned-hero', 'multi-browse'],
];
for (const [from, to] of CASES.filter(
  ([layout]) => !process.env.ONLY || layout === process.env.ONLY,
))
  for (const mode of ['over', 'over, no hover transitions']) {
    const offs = [];
    let printed = 0;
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
      const box = await page.evaluate(async (still) => {
        const c = (window.c = document.querySelector('mx-carousel'));
        c.parentElement.style.maxInlineSize = 'none';
        c.parentElement.style.overflow = 'clip';
        if (still)
          for (const item of c.children) {
            const sheet = new CSSStyleSheet();
            sheet.replaceSync(
              '*, *::before, *::after { transition: none !important }',
            );
            item.shadowRoot.adoptedStyleSheets.push(sheet);
          }
        window.pitch = c.children[1].offsetLeft - c.children[0].offsetLeft;
        c.scrollTo({ left: 3 * pitch, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 300));
        window.track = [];
        window.on = true;
        const { port1, port2 } = new MessageChannel();
        port1.onmessage = () => {
          const o = c.getBoundingClientRect();
          const items = [...c.children].map((i) => {
            const b = i.shadowRoot
              .querySelector('.host')
              .getBoundingClientRect();
            const p = i.shadowRoot
              .querySelector('.place')
              .getBoundingClientRect();
            return {
              start: b.x - o.x,
              end: b.right - o.x,
              place: [p.x - o.x, p.width].map((v) => v.toFixed(1)).join('+'),
            };
          });
          // After every box, so that this read changes none of them.
          const shift = (element) =>
            ['--_shift-start', '--_shift-width']
              .map((name) =>
                parseFloat(
                  getComputedStyle(element).getPropertyValue(name),
                ).toFixed(1),
              )
              .join(' ');
          [...c.children].forEach((i, n) => {
            items[n].shifts =
              shift(i.shadowRoot.querySelector('.place')) +
              ' / ' +
              shift(i.shadowRoot.querySelector('.host'));
            items[n].hover = i.matches(':hover') ? ', hovered' : '';
          });
          track.push({
            time: performance.now(),
            left: c.scrollLeft,
            width: c.offsetWidth,
            layout: c.layout,
            spring: +getComputedStyle(
              c.shadowRoot.querySelector('slot'),
            ).getPropertyValue('--_rearrange'),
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
      }, mode.includes('no hover'));
      await page.mouse.move(
        box.x + 30,
        box.y + (mode === 'outside' ? 300 : 190),
      );
      await page.waitForTimeout(280);
      await page.evaluate(() =>
        c.scrollTo({ left: 6 * pitch, behavior: 'smooth' }),
      );
      await page.waitForTimeout(60);
      await page.evaluate(async (layout) => {
        await new Promise(requestAnimationFrame);
        c.layout = layout;
      }, to);
      await page.waitForTimeout(1100);
      const track = await page.evaluate(() => {
        on = false;
        return track;
      });
      const errors = track.map(({ items, width }) => {
        let off = 0;
        for (let i = 1; i < items.length; i++) {
          const [a, b] = [items[i - 1], items[i]];
          if (b.start > width - 11 || a.end < 11) continue;
          off = Math.max(off, Math.abs(b.start - a.end - 8));
        }
        return off;
      });
      const wrong = errors.flatMap((off, n) => (off > 1 ? [n] : []));
      offs.push(
        wrong.length === 0
          ? '-'
          : wrong
              .map(
                (n) =>
                  errors[n].toFixed(1) +
                  ' at steps of ' +
                  [n - 1, n]
                    .map((at) =>
                      (track[at].left - track[at - 1].left).toFixed(0),
                    )
                    .join(' and '),
              )
              .join(', '),
      );
      if (wrong.length > 0 && printed++ < 2)
        for (const { time, left, layout, spring, width, items } of track.slice(
          wrong[0] - 2,
          wrong.at(-1) + 2,
        ))
          console.log(
            '  ' +
              time.toFixed(0) +
              'ms, ' +
              layout +
              ', scroll ' +
              left.toFixed(0) +
              ', spring ' +
              spring.toFixed(3) +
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
                    'placed ' +
                    i.place +
                    ', shifts ' +
                    i.shifts +
                    i.hover +
                    ')',
                )
                .join(', '),
          );
      await page.close();
    }
    console.log(
      from +
        ' to ' +
        to +
        ', the pointer ' +
        mode +
        ', each run: ' +
        offs.join(' | '),
    );
  }
await browser.close();
