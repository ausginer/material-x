// More readings of prototype P3, on the elements themselves: focus on an item that
// is removed or hidden, reduced motion, and in Chromium the cost of a motion with 100
// items. node p3-more.mjs <engine> [origin]. It needs P3's Storybook on port 6012.
import { createRequire } from 'node:module';

const playwright = createRequire(
  new URL('../../../package.json', import.meta.url),
)('playwright');
const [engine, origin = 'http://127.0.0.1:6012'] = process.argv.slice(2);
const browser = await playwright[engine].launch();
console.log('== ' + engine + ' ' + browser.version() + ', headless');

async function open(args = '', options = {}) {
  const context = await browser.newContext({
    viewport: { width: 720, height: 400 },
    ...options,
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(
    `${origin}/iframe.html?id=carousel-prototype-p3--playground&viewMode=story&args=${args}`,
  );
  await page.waitForSelector('mx-carousel');
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    window.c = document.querySelector('mx-carousel');
    c.parentElement.style.maxInlineSize = 'none';
    const names = new Map([...c.children].map((item, i) => [item, i]));
    window.text = () => {
      const view = c.getBoundingClientRect();
      const focus = document.activeElement;
      return (
        '[' +
        [...c.children]
          .filter((item) => !item.hidden)
          .flatMap((item) => {
            const b = item.shadowRoot
              .querySelector('.host')
              .getBoundingClientRect();
            return b.right > view.left + 11 && b.left < view.right - 11
              ? [names.get(item) + ':' + b.width.toFixed(0)]
              : [];
          })
          .join(' ') +
        '], focus on ' +
        (names.has(focus) ? 'item ' + names.get(focus) : focus.localName)
      );
    };
  });
  return page;
}

// 1. Focus on an item that goes.
for (const [name, index, act] of [
  ['removed, the first shown', 4, 'remove'],
  ['removed, the second shown', 5, 'remove'],
  ['removed, the last', 9, 'remove'],
  ['hidden', 4, 'hide'],
]) {
  const page = await open();
  const before = await page.evaluate(async (i) => {
    c.children[i].focus();
    await new Promise((r) => setTimeout(r, 1200));
    return text();
  }, index);
  await page.evaluate(
    ([i, how]) => {
      if (how === 'remove') c.children[i].remove();
      else c.children[i].hidden = true;
    },
    [index, act],
  );
  await page.waitForTimeout(1000);
  const after = await page.evaluate(() => text());
  await page.keyboard.press('Tab');
  await page.waitForTimeout(700);
  const tab = await page.evaluate(() => text());
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(700);
  const arrow = await page.evaluate(() => text());
  // From the checkbox above the carousel.
  await page.locator('input').first().focus();
  await page.keyboard.press('Tab');
  await page.waitForTimeout(700);
  console.log(
    'focused and ' +
      name +
      ': before ' +
      before +
      '; after ' +
      after +
      '; Tab ' +
      tab +
      '; ArrowRight ' +
      arrow +
      '; Tab from before the carousel ' +
      (await page.evaluate(() => text())),
  );
  await page.context().close();
}

// 2. Reduced motion: from the frame of a change on, each box is on its cell.
{
  const page = await open('', { reducedMotion: 'reduce' });
  for (const change of ['width', 'added', 'removed', 'pressed'])
    console.log(
      'reduced motion, ' +
        change +
        ': ' +
        (await page.evaluate(async (how) => {
          const frame = () => new Promise(requestAnimationFrame);
          if (how === 'width') c.parentElement.style.inlineSize = '600px';
          else if (how === 'added')
            c.children[1].before(c.children[0].cloneNode(true));
          else if (how === 'removed') c.children[1].remove();
          let greatest = 0;
          for (let i = 0; i < 40; i++) {
            await frame();
            await frame();
            for (const item of c.children) {
              const a = item.getBoundingClientRect();
              const b = item.shadowRoot
                .querySelector('.host')
                .getBoundingClientRect();
              greatest = Math.max(
                greatest,
                Math.abs(a.left - b.left),
                Math.abs(a.width - b.width),
              );
            }
          }
          return (
            'a box is off its cell by up to ' +
            greatest.toFixed(2) +
            'px over 40 reads'
          );
        }, change)),
    );
  const at = await page.evaluate(() => {
    const b = c.children[0].getBoundingClientRect();
    return { x: b.x + 60, y: b.y + 60 };
  });
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  const widths = await page.evaluate(async () => {
    const out = [];
    for (let i = 0; i < 6; i++) {
      await new Promise(requestAnimationFrame);
      out.push(
        c.children[0].shadowRoot
          .querySelector('.host')
          .getBoundingClientRect()
          .width.toFixed(1),
      );
    }
    return out.join(' ');
  });
  await page.mouse.up();
  console.log(
    'reduced motion, a press, the width in its first frames: ' + widths,
  );
  await page.context().close();
}

// 3. What a frame costs, by Chromium's own counters: the frame of a change, and the
// 20 frames after it, for a scroll of 4px a frame, a motion, and both.
if (engine === 'chromium')
  for (const throttle of [1, 4])
    for (const count of [10, 100])
      for (const what of ['scroll', 'motion', 'motion and scroll']) {
        const page = await open('count:' + count);
        const session = await page.context().newCDPSession(page);
        await session.send('Performance.enable');
        await session.send('Emulation.setCPUThrottlingRate', {
          rate: throttle,
        });
        await page.evaluate(() => (c.style.scrollSnapType = 'none'));
        const read = async () =>
          Object.fromEntries(
            (await session.send('Performance.getMetrics')).metrics.map((m) => [
              m.name,
              m.value * 1000,
            ]),
          );
        const run = (frames, change) =>
          page.evaluate(
            async ([frames, change, isScroll]) => {
              const next = () =>
                new Promise((r) =>
                  requestAnimationFrame(() => setTimeout(r, 0)),
                );
              const start = performance.now();
              if (change) c.parentElement.style.inlineSize = change;
              for (let i = 0; i < frames; i++) {
                if (isScroll) c.scrollLeft += 4;
                await next();
              }
              return performance.now() - start;
            },
            [frames, change, what.includes('scroll')],
          );
        const parts = { start: [], frames: [] };
        for (let i = 0; i < 6; i++) {
          const a = await read();
          await run(1, what.includes('motion') && (i % 2 ? '412px' : '600px'));
          const b = await read();
          const ms = await run(20);
          const d = await read();
          parts.start.push(b.TaskDuration - a.TaskDuration);
          parts.frames.push([
            ...['RecalcStyleDuration', 'LayoutDuration', 'TaskDuration'].map(
              (name) => (d[name] - b[name]) / 20,
            ),
            ms / 20,
          ]);
          await page.waitForTimeout(900);
        }
        const middle = (list) =>
          list.toSorted((a, b) => a - b)[list.length >> 1].toFixed(1);
        const [style, layout, task, apart] = [0, 1, 2, 3].map((k) =>
          middle(parts.frames.map((part) => part[k])),
        );
        console.log(
          `${count} items, processor ${throttle}x slower, ${what}: the first frame ${middle(parts.start)}ms of tasks; each of the next 20: style ${style}ms, layout ${layout}ms, all tasks ${task}ms, ${apart}ms apart`,
        );
        await page.context().close();
      }
await browser.close();
