// Are the places of a change of the layout right at every scroll position, once the browser has
// drawn them? node layout-positions.mjs [engine]. It needs the package's Storybook on port 6012.
// The layout changes between two stops, without snapping, and the rearrangement's two springs
// are held at a time after the change. Each scroll position is then read after two frames, so
// no frame of a running scroll is read. A gap that is off here is the arrangement's own fault,
// and one that is off only during a scroll is the engine's.
import { createRequire } from 'node:module';

const playwright = createRequire(
  new URL('../../../packages/material-x/package.json', import.meta.url),
)('playwright');
const [engine = 'webkit'] = process.argv.slice(2);
const browser = await playwright[engine].launch();
console.log('== ' + engine + ' ' + browser.version() + ', headless');
for (const [from, to] of [
  ['multi-browse', 'hero'],
  ['hero', 'center-aligned-hero'],
  ['center-aligned-hero', 'multi-browse'],
])
  for (const before of [3, 3.3, 3.6]) {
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
    const lines = await page.evaluate(
      async ([to, before]) => {
        const c = document.querySelector('mx-carousel');
        const frames = async (count) => {
          for (let i = 0; i < count; i++)
            await new Promise(requestAnimationFrame);
        };
        const pitch = () => c.children[1].offsetLeft - c.children[0].offsetLeft;
        c.style.scrollSnapType = 'none';
        c.scrollTo({ left: before * pitch(), behavior: 'instant' });
        await frames(3);
        c.layout = to;
        const springs = c.shadowRoot
          .getAnimations({ subtree: true })
          .filter((a) => !(a.timeline instanceof ScrollTimeline));
        for (const spring of springs) spring.pause();
        const lines = [];
        const next = pitch();
        for (const time of [0, 30, 80, 150, 300]) {
          for (const spring of springs) spring.currentTime = time;
          let off = 0;
          let at = 0;
          let least = Infinity;
          for (let left = 2 * next; left <= 6.5 * next; left += next / 12) {
            c.scrollTo({ left, behavior: 'instant' });
            await frames(2);
            const o = c.getBoundingClientRect();
            const items = [...c.children].map((i) => {
              const b = i.shadowRoot
                .querySelector('.host')
                .getBoundingClientRect();
              return { start: b.x - o.x, end: b.right - o.x };
            });
            for (let i = 1; i < items.length; i++) {
              const [a, b] = [items[i - 1], items[i]];
              if (b.start > o.width - 11 || a.end < 11) continue;
              const now = Math.abs(b.start - a.end - 8);
              if (now > off) [off, at] = [now, left / next];
              if (i > 1 && a.start > 16)
                least = Math.min(least, a.end - a.start);
            }
          }
          lines.push(
            time +
              'ms: ' +
              off.toFixed(2) +
              (off > 1 ? ' at stop ' + at.toFixed(2) : '') +
              ', least width ' +
              least.toFixed(1),
          );
        }
        return springs.length + ' springs held; ' + lines.join(' | ');
      },
      [to, before],
    );
    console.log(from + ' to ' + to + ' at stop ' + before + ': ' + lines);
    await page.close();
  }
await browser.close();
